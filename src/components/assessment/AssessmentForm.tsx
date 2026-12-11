import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import type { BaremType } from '../../lib/supabase';
import { useAssessment } from './useAssessment';
import { useAnswerHandling } from './useAnswerHandling';
import { AssessmentHeader } from './AssessmentHeader';
import { LoadingState } from './LoadingState';
import { SavingIndicator } from './SavingIndicator';
import { ScaleSelector } from '../ScaleSelector';
import { DimensionTabs } from '../DimensionTabs';
import { QuestionList } from '../QuestionList';
import { ResultsPanel } from '../ResultsPanel';
import { PdfExportButton } from '../pdf/PdfExportButton';
import { useLanguage } from '../../lib/i18n/LanguageContext';
import { getUserOrganizationContext, logOrganizationAuditEvent } from '../../lib/organization';


export function AssessmentForm() {
  const { id: beneficiaryId, assessmentId } = useParams();
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const initialScrollDoneRef = useRef(false);
  const [, setUserSelectedDimension] = useState(false);
  const [showCongratsModal, setShowCongratsModal] = useState(false);

  const {
    beneficiary,
    scales,
    selectedScale,
    setSelectedScale,
    dimensions,
    selectedDimension,
    setSelectedDimension,
    questions,
    allQuestions,
    answers,
    setAnswers,
    baremType,
    setBaremType,
    dimensionScores,
    setDimensionScores,
    isLoading,
    error,
    setError,
    completedDimensions,
    setCompletedDimensions,
    isSaving,
    setIsSaving,
    saveTimeoutRef,
    assessment,
    assessmentDate,
    handleAssessmentDateChange,
  } = useAssessment(beneficiaryId, assessmentId);

  const {
    handleAnswerChange,
    calculateScoresForAnswers,
  } = useAnswerHandling({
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
  });

  const chartRef = useRef<HTMLDivElement>(null);
  const resultsPanelRef = useRef<HTMLDivElement>(null);
  const questionsContainerRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  // Load user email on component mount
  useEffect(() => {
    const fetchUserEmail = async () => {
      const { data } = await supabase.auth.getUser();
      setCurrentUserEmail(data?.user?.email || '');
    };
    
    fetchUserEmail();
  }, []);

  // Handle initial page scroll based on assessment completion
  // This will only run once when the component is first loaded
  useLayoutEffect(() => {
    // Only run when data is ready and scroll hasn't happened yet
    if (
      isLoading ||
      !dimensions.length ||
      !allQuestions.length ||
      initialScrollDoneRef.current
    ) return;

    setTimeout(() => {
      const isAssessmentComplete = dimensions.length > 0 && dimensions.every((d) => completedDimensions.has(d.id));

      if (isAssessmentComplete && resultsPanelRef.current) {
        resultsPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (!isAssessmentComplete) {
        let firstIncompleteIndex = -1;
        const questionsByDimension = allQuestions.reduce((acc, q) => {
          if (!acc[q.dimension_id]) {
            acc[q.dimension_id] = [];
          }
          acc[q.dimension_id].push(q);
          return acc;
        }, {} as Record<string, typeof allQuestions>);
        for (let i = 0; i < dimensions.length; i++) {
          const dimension = dimensions[i];
          if (completedDimensions.has(dimension.id)) continue;
          const dimensionQuestions = questionsByDimension[dimension.id] || [];
          const firstUnanswered = dimensionQuestions.find(q => answers[q.question_number] === undefined);
          if (firstUnanswered) {
            firstIncompleteIndex = i;
            break;
          }
        }
        if (firstIncompleteIndex !== -1 && firstIncompleteIndex !== dimensions.findIndex(d => d.id === selectedDimension)) {
          setSelectedDimension(dimensions[firstIncompleteIndex].id);
          setTimeout(() => {
            if (questionsContainerRef.current) {
              scrollToFirstUnansweredQuestion();
            }
          }, 150);
        } else if (questionsContainerRef.current) {
          scrollToFirstUnansweredQuestion();
        }
      }
      initialScrollDoneRef.current = true;
    }, 300);
    // Only run when data is ready
  }, [isLoading, dimensions.length, allQuestions.length]);

  // Helper function to scroll to the first unanswered question
  const scrollToFirstUnansweredQuestion = () => {
    if (!questionsContainerRef.current) return;
    
    const questionsContainer = questionsContainerRef.current;
    
    // Find the first unanswered question in the current dimension
    const questionElements = questionsContainer.querySelectorAll('.question-item');
    let foundUnanswered = false;
    
    for (let i = 0; i < questionElements.length; i++) {
      const questionElement = questionElements[i] as HTMLElement;
      const questionNumberAttr = questionElement.getAttribute('data-question-number');
      
      if (questionNumberAttr) {
        const questionNumber = parseInt(questionNumberAttr, 10);
        
        if (answers[questionNumber] === undefined) {
          // Found first unanswered question, scroll to it
          questionElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          foundUnanswered = true;
          break;
        }
      }
    }
    
    // If no unanswered questions found in current dimension, just scroll to the questions container
    if (!foundUnanswered) {
      questionsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBaremTypeChange = async (type: BaremType) => {
    if (isSaving) return; // Prevent overlapping changes
    setIsSaving(true);
    setError(null);
    
    // Store the selected type to use in async operations
    const selectedType = type;

    try {
      if (!assessmentId) return;

      // First update the assessment record with the new barem type
      const { error: updateError } = await supabase
        .from('assessments')
        .update({
          barem_type: selectedType,
          updated_at: new Date().toISOString()
        })
        .eq('id', assessmentId);

      if (updateError) throw updateError;
      
      // Only update the local state after successful database update
      setBaremType(selectedType);

      
      // Explicitly pass the selected barem type to ensure we use the new value
      const newScores = await calculateScoresForAnswers(answers, selectedType);
      
      // Update local state with new scores
      setDimensionScores(newScores);

      if (newScores.total) {
        const { error: scoresError } = await supabase
          .from('assessment_scores')
          .upsert({
            assessment_id: assessmentId,
            dimension: 'total',
            direct_score: newScores.total?.direct_score || 0,
            standard_score: newScores.total?.standard_score || 0,
            percentile: newScores.total?.percentile || 0,
            qol_index: newScores.total?.qol_index || 0
          }, {
            onConflict: 'assessment_id,dimension'
          });

        if (scoresError) throw scoresError;
        
        // Update all dimension scores in the database
        for (const dimension of dimensions) {
          if (newScores[dimension.id]) {
            const { error: dimensionScoreError } = await supabase
              .from('assessment_scores')
              .upsert({
                assessment_id: assessmentId,
                dimension: dimension.id,
                direct_score: newScores[dimension.id].direct_score || 0,
                standard_score: newScores[dimension.id].standard_score || 0,
                percentile: newScores[dimension.id].percentile || 0,
                qol_index: 0 // Only used for total scores
              }, {
                onConflict: 'assessment_id,dimension'
              });
            
            if (dimensionScoreError) {
              console.error('Error updating dimension score:', dimensionScoreError);
            }
          }
        }
      }

      // Audit log for organization users
      const user = await supabase.auth.getUser();
      if (user.data.user) {
        const orgContext = await getUserOrganizationContext(user.data.user.id);
        if (orgContext.organization) {
          // Get beneficiary information for more detailed audit logging
          let beneficiaryAlias = null;
          if (beneficiaryId) {
            const { data: beneficiaryData } = await supabase
              .from('beneficiaries')
              .select('name')
              .eq('id', beneficiaryId)
              .single();
            beneficiaryAlias = beneficiaryData?.name || null;
          }
          
          await logOrganizationAuditEvent(
            orgContext.organization.id,
            user.data.user.id,
            'assessment_updated',
            { 
              assessmentId, 
              updated: { barem_type: selectedType },
              beneficiaryAlias
            }
          );
        }
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconegut';
      console.error('Error saving barem type:', errorMessage);
      setError(`Error desant el tipus de barem: ${errorMessage}. Si us plau, torna-ho a provar.`);
      
      // Revert to previous barem type on error
      setBaremType(baremType);
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to determine if results are ready
  const resultsReady =
    dimensions.length > 0 &&
    Object.keys(answers).length > 0 &&
    baremType &&
    Object.keys(dimensionScores).length > 0 &&
    dimensions.every(d => dimensionScores[d.id]);

  const isAssessmentComplete = dimensions.length > 0 && dimensions.every((d) => completedDimensions.has(d.id));

  // Track if assessment was complete when loaded
  const [wasCompleteOnLoad, setWasCompleteOnLoad] = useState(false);

  // Set wasCompleteOnLoad when assessment data loads
  useEffect(() => {
    if (assessment.isCompleted !== undefined) {
      setWasCompleteOnLoad(assessment.isCompleted);
    }
  }, [assessment.isCompleted]);

  // Check if congrats modal should be shown (only when assessment becomes complete, not when already complete)
  useEffect(() => {
    if (!isAssessmentComplete || !assessmentId) return;
    
    // Only show modal if:
    // 1. Assessment is now complete
    // 2. Assessment was NOT complete when loaded (meaning user just completed it)
    // 3. Modal hasn't been shown for this assessment yet
    const congratsKey = `assessment_congrats_shown_${assessmentId}`;
    const alreadyShown = localStorage.getItem(congratsKey);
    
    if (!wasCompleteOnLoad && !alreadyShown) {
      setShowCongratsModal(true);
      localStorage.setItem(congratsKey, '1');
    }
  }, [isAssessmentComplete, assessmentId, wasCompleteOnLoad]);

  // Handler for dismissing the modal
  const handleDismissCongrats = () => {
    setShowCongratsModal(false);
    // Scroll to results
    setTimeout(() => {
      resultsPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  };

  if (isLoading) {
    return <LoadingState />;
  }

  const handleDimensionSelect = (dimensionId: string) => {
    setUserSelectedDimension(true);
    setSelectedDimension(dimensionId);
  };

  return (
    <div className="space-y-8">
      <AssessmentHeader 
        beneficiary={beneficiary} 
        beneficiaryId={beneficiaryId!} 
      />

      <div className="flex justify-between items-center">
        <ScaleSelector
          scales={scales}
          selectedScale={selectedScale}
          onSelectScale={setSelectedScale}
          assessmentId={assessment.id}
          isNewScale={!assessmentId}
          assessmentDate={assessmentDate}
          onAssessmentDateChange={handleAssessmentDateChange}
        />
        
        {/* Add PDF Export Button */}
        {assessment.id && resultsReady && (
          <div className="flex justify-end mt-4">
            <PdfExportButton
              beneficiary={beneficiary}
              userEmail={currentUserEmail}
              dimensions={dimensions}
              questions={allQuestions || questions}
              answers={answers}
              dimensionScores={dimensionScores}
              baremType={baremType}
              chartRef={chartRef}
              isComplete={dimensions.every(d => completedDimensions.has(d.id))}
              isSaving={isSaving}
            />
          </div>
        )}
      </div>

      <div ref={questionsContainerRef}>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('assessment.questions.title')}</h2>

        <DimensionTabs
          dimensions={dimensions}
          selectedDimension={selectedDimension}
          onSelectDimension={handleDimensionSelect}
          completedDimensions={completedDimensions}
        />

        <QuestionList
          questions={questions}
          answers={answers}
          onAnswerChange={handleAnswerChange}
          currentDimensionIndex={dimensions.findIndex(
            (d) => d.id === selectedDimension
          )}
          totalDimensions={dimensions.length}
          onNavigateDimension={(direction) => {
            const currentIndex = dimensions.findIndex(
              (d) => d.id === selectedDimension
            );
            const newIndex =
              direction === 'prev' ? currentIndex - 1 : currentIndex + 1;
            if (newIndex >= 0 && newIndex < dimensions.length) {
              setUserSelectedDimension(true);
              setSelectedDimension(dimensions[newIndex].id);
            }
          }}
        />
      </div>

      {/* Results Section: Only render if assessment is complete, to avoid empty gap */}
      {isAssessmentComplete && (
        <div ref={resultsPanelRef} style={{ minHeight: '400px' }}>
          {resultsReady ? (
            <ResultsPanel
              dimensions={dimensions}
              dimensionScores={dimensionScores}
              baremType={baremType}
              onBaremTypeChange={handleBaremTypeChange}
              error={error}
              assessmentId={assessment.id}
              onSavingStateChange={(saving) => setIsSaving(saving)}
              ref={chartRef}
              isSaving={isSaving}
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <span className="text-blue-600 font-medium">{t('assessment.results.loading')}</span>
            </div>
          )}
        </div>
      )}

      <SavingIndicator isSaving={isSaving} />

      {/* Congratulatory Modal */}
      {showCongratsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-8 relative flex flex-col items-center">
            {/* Animated Checkmark SVG */}
            <svg width="72" height="72" viewBox="0 0 72 72" className="mb-4">
              <circle cx="36" cy="36" r="34" stroke="#4CAF50" strokeWidth="4" fill="none" />
              <path
                d="M20 38 L32 50 L52 28"
                stroke="#4CAF50"
                strokeWidth="4"
                fill="none"
                strokeDasharray="40"
                strokeDashoffset="0"
              >
                <animate attributeName="stroke-dashoffset" from="40" to="0" dur="0.5s" fill="freeze" />
              </path>
            </svg>
            <h2 className="text-2xl font-semibold text-center mb-2">{t('assessment.congratulationsTitle')}</h2>
            <p className="text-center text-gray-700 mb-6">{t('assessment.congratulationsMessage')}</p>
            <button
              onClick={handleDismissCongrats}
              className="px-6 py-2 bg-primary text-white rounded-md font-medium hover:bg-primary-dark transition"
            >
              {t('assessment.congratulationsDismiss')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}