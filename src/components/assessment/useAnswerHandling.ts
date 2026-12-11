import { supabase } from '../../lib/supabase';
import type { ScaleQuestion, BaremType } from '../../lib/supabase';
import type { DimensionScores } from '../../lib/types';
import { getUserOrganizationContext, logOrganizationAuditEvent } from '../../lib/organization';
import { useRef } from 'react';

interface UseAnswerHandlingProps {
  assessment: { id: string };
  answers: Record<number, number>;
  setAnswers: (answers: Record<number, number>) => void;
  dimensions: any[];
  questions: ScaleQuestion[];
  selectedDimension: string;
  setDimensionScores: (scores: DimensionScores) => void;
  setError: (error: string | null) => void;
  setIsSaving: (saving: boolean) => void;
  completedDimensions: Set<string>;
  setCompletedDimensions: (dimensions: Set<string>) => void;
  baremType: string;
  beneficiaryId?: string;
  saveTimeoutRef: React.MutableRefObject<number | null>;
}

export function useAnswerHandling({
  assessment,
  answers,
  setAnswers,
  dimensions,
  questions,
  selectedDimension,
  setDimensionScores,
  setError,
  setIsSaving,
  completedDimensions,
  setCompletedDimensions,
  baremType,
  beneficiaryId,
  saveTimeoutRef
}: UseAnswerHandlingProps) {
  // Per-assessment audit log flag
  const auditLoggedRef = useRef<{ [assessmentId: string]: boolean }>({});

  const calculateDirectScore = (
    questions: ScaleQuestion[],
    answers: Record<number, number>
  ): number => {
    return questions.reduce((total, question) => {
      const answer = answers[question.question_number];
      if (answer === undefined) return total;
      return total + answer;
    }, 0);
  };

  const calculateCompleteness = (
    answers: Record<number, number>,
    questions: ScaleQuestion[]
  ) => {
    if (!questions.length) return 0;

    const answeredCount = questions.filter(
      (q) => answers[q.question_number] !== undefined
    ).length;

    return Math.round((answeredCount / questions.length) * 100);
  };

  const calculateScoresForAnswers = async (
    currentAnswers: Record<number, number>,
    overrideBaremType?: BaremType
  ): Promise<DimensionScores> => {
    const newDimensionScores: DimensionScores = {};
    
    // Use the provided barem type or fall back to the current one
    const effectiveBaremType = overrideBaremType || baremType;

    try {
      // Calculate scores for all dimensions with complete answers
      for (const dimension of dimensions) {
        const { data: questions } = await supabase
          .from('scale_questions')
          .select('*')
          .eq('dimension_id', dimension.id)
          .order('order');

        if (!questions) continue;

        const isComplete = questions.every(
          (q) => currentAnswers[q.question_number] !== undefined
        );

        if (isComplete) {
          const directScore = calculateDirectScore(questions, currentAnswers);

          // Use the table name based on the effective barem type
          const tableName = `barem_${effectiveBaremType}`;
          
          const { data: baremScores } = await supabase
            .from(tableName as any)
            .select('standard_score, percentile')
            .eq('dimension', dimension.name)
            .eq('direct_score', directScore)
            .single();
          
          if (isBaremScoreRow(baremScores)) {
            newDimensionScores[dimension.id] = {
              direct_score: directScore,
              standard_score: baremScores.standard_score,
              percentile: baremScores.percentile,
            };
          }
        }
      }

      // Calculate total score if all dimensions are complete
      const allDimensionsComplete = dimensions.every(
        (d) => newDimensionScores[d.id]?.direct_score !== undefined
      );
      
      if (allDimensionsComplete) {
        const standardScore = dimensions.reduce((sum, dimension) => {
          return sum + (newDimensionScores[dimension.id]?.standard_score || 0);
        }, 0);
        
        const { data: totalScores } = await supabase
          .from('quality_of_life_index')
          .select('*')
          .order('total_score');
        
        if (totalScores?.length) {
          let closestScore = totalScores[0];
          let minDiff = Math.abs(standardScore - closestScore.total_score);

          for (const score of totalScores) {
            const diff = Math.abs(standardScore - score.total_score);
            if (diff < minDiff) {
              minDiff = diff;
              closestScore = score;
            }
          }
          
          newDimensionScores.total = {
            direct_score: standardScore,
            qol_index: closestScore.icv_score,
            standard_score: standardScore,
            percentile: closestScore.percentile,
          };
        }
      }

      return newDimensionScores;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error calculating scores:', errorMessage, error);
      return {};
    }
  };

  const handleAnswerChange = async (questionNumber: number, value: number) => {
    // Update the answers state with the new value
    const newAnswers = { ...answers, [questionNumber]: value };
    setAnswers(newAnswers);
    setIsSaving(true);
    
    // Store the current barem type to use in async operations
    const currentBaremType = baremType;

    // Check if this dimension is now complete
    const dimensionQuestions = questions.filter(
      (q) => q.dimension_id === selectedDimension
    );
    const isDimensionComplete = dimensionQuestions.every(
      (q) => newAnswers[q.question_number] !== undefined
    );
    if (isDimensionComplete && !completedDimensions.has(selectedDimension)) {
      setCompletedDimensions(new Set([...completedDimensions, selectedDimension]));
    }

    // Clear any existing timeout
    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    // Set a new timeout to save after a short delay
    saveTimeoutRef.current = window.setTimeout(async () => {
      try {
        if (!assessment.id || !beneficiaryId) {
          console.error('Missing assessment ID or beneficiary ID');
          return;
        }

        // Get all questions for the scale to calculate completeness
        const { data: allQuestions, error: questionsError } = await supabase
          .from('scale_questions')
          .select('*')
          .in(
            'dimension_id',
            dimensions.map((d) => d.id)
            )
            .order('question_number');

        if (questionsError) {
          console.error('Error fetching questions:', questionsError);
          throw questionsError;
        }
        
        // Calculate completeness percentage
        const completenessPercentage = calculateCompleteness(
          newAnswers,
          allQuestions || []
        );

        // Update just the answers in the assessment
        const { error } = await supabase
          .from('assessments')
          .update({
            answers: newAnswers,
            updated_at: new Date().toISOString(),
            completeness_percentage: completenessPercentage,
          })
          .eq('id', assessment.id);

        if (error) throw error;

        // Audit log for organization users (only once per edit session)
        if (!auditLoggedRef.current[assessment.id]) {
          auditLoggedRef.current[assessment.id] = true;
          const user = await supabase.auth.getUser();
          if (user.data.user) {
            const orgContext = await getUserOrganizationContext(user.data.user.id);
            if (orgContext.organization) {
              // Get beneficiary information for more detailed audit logging
              const { data: beneficiaryData } = await supabase
                .from('beneficiaries')
                .select('name')
                .eq('id', beneficiaryId)
                .single();
              
              await logOrganizationAuditEvent(
                orgContext.organization.id,
                user.data.user.id,
                'assessment_updated',
                { 
                  assessmentId: assessment.id,
                  beneficiaryAlias: beneficiaryData?.name || null
                }
              );
            }
          }
        }

        // Only calculate and update scores if needed (e.g., when a dimension is completed)
        if (isDimensionComplete) {
          // Use the stored barem type to ensure consistency
          const newDimensionScores = await calculateScoresForAnswers(newAnswers, currentBaremType as BaremType);
          setDimensionScores(newDimensionScores);

          // Save scores for the completed dimension
          if (newDimensionScores[selectedDimension]) {
            const { error: dimensionScoreError } = await supabase
              .from('assessment_scores')
              .upsert({
                assessment_id: assessment.id,
                dimension: selectedDimension,
                direct_score: newDimensionScores[selectedDimension].direct_score ?? 0,
                standard_score: newDimensionScores[selectedDimension].standard_score ?? 0,
                percentile: newDimensionScores[selectedDimension].percentile ?? 0,
                qol_index: 0 // Only used for total scores
              }, {
                onConflict: 'assessment_id,dimension'
              });

            if (dimensionScoreError) {
              console.error('Error saving dimension scores:', dimensionScoreError);
              setError('Error desant les puntuacions de la dimensió');
              return;
            }
          }

          // Check if all dimensions are complete
          const allDimensionsComplete = dimensions.every(d => {
            const dimensionQuestions = allQuestions.filter(q => q.dimension_id === d.id);
            const isDimensionComplete = dimensionQuestions.every(q => newAnswers[q.question_number] !== undefined);
            return isDimensionComplete;
          });

          // If all dimensions are complete, save the total scores
          if (allDimensionsComplete && newDimensionScores.total) {
            // Mark assessment as completed in database
            const { error: completedError } = await supabase
              .from('assessments')
              .update({ is_completed: true })
              .eq('id', assessment.id);

            if (completedError) {
              console.error('Error marking assessment as completed:', completedError);
            }

            const { error: scoresError } = await supabase
              .from('assessment_scores')
              .upsert({
                assessment_id: assessment.id,
                dimension: 'total',
                direct_score: newDimensionScores.total.direct_score || 0,
                standard_score: newDimensionScores.total.standard_score || 0,
                percentile: newDimensionScores.total.percentile || 0,
                qol_index: newDimensionScores.total.qol_index || 0
              }, {
                onConflict: 'assessment_id,dimension'
              });

            if (scoresError) {
              console.error('Error saving total scores:', scoresError);
              setError('Error desant les puntuacions totals');
            }
          }
        }
      } catch (err) {
        console.error('Error saving answer:', err);
        setError('Error desant la resposta');
      } finally {
        setIsSaving(false);
      }
    }, 500);
  };

  return {
    handleAnswerChange,
    calculateScoresForAnswers,
    calculateDirectScore,
    calculateCompleteness,
  };
}

// Type guard for barem score rows
function isBaremScoreRow(obj: any): obj is { standard_score: number; percentile: number } {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.standard_score === 'number' &&
    typeof obj.percentile === 'number'
  );
}