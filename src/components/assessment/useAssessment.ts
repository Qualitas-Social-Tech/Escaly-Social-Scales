import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import type { Scale, ScaleDimension, ScaleQuestion } from '../../lib/supabase';
import type { BaremType } from '../../lib/supabase';
import type { DimensionScores } from '../../lib/types';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../lib/i18n/LanguageContext';
import { getUserOrganizationContext, logOrganizationAuditEvent } from '../../lib/organization';

// Storage key for the current assessment being created
const NEW_ASSESSMENT_KEY = 'current_new_assessment';
const BENEFICIARY_KEY = 'current_beneficiary';

export function useAssessment(beneficiaryId?: string, assessmentId?: string) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [beneficiary, setBeneficiary] = useState<{
    name: string;
    birthdate?: string | null;
    city?: string | null;
    gender?: string | null;
    collective?: string | null;
    service?: string | null;
    language_spoken_at_home?: string | null;
    notes?: string | null;
    custom_language?: string | null;
  } | null>(null);
  const [scales, setScales] = useState<Scale[]>([]);
  const [selectedScale, setSelectedScale] = useState<string>('');
  const [dimensions, setDimensions] = useState<ScaleDimension[]>([]);
  const [selectedDimension, setSelectedDimension] = useState<string>('');
  const [questions, setQuestions] = useState<ScaleQuestion[]>([]);
  const [allQuestions, setAllQuestions] = useState<ScaleQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [baremType, setBaremType] = useState<BaremType>('general');
  const [dimensionScores, setDimensionScores] = useState<DimensionScores>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedDimensions, setCompletedDimensions] = useState(() => new Set<string>());
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<number | null>(null);
  const [assessmentDate, setAssessmentDate] = useState<string>(() => {
    // Default to today's date for new assessments
    return new Date().toISOString().split('T')[0];
  });
  const [assessment, setAssessment] = useState<{
    id: string;
    isCompleted?: boolean;
  }>({
    id: assessmentId || '',
    isCompleted: false,
  });
  const hasCreatedAssessment = useRef(false);

  // On initial load, check for storage data
  useEffect(() => {
    // If we have an assessmentId in the URL, use that
    if (assessmentId) {
      loadAssessment();
      // Clear any stored in-progress assessment data since we're loading an existing one
      sessionStorage.removeItem(NEW_ASSESSMENT_KEY);
      sessionStorage.removeItem(BENEFICIARY_KEY);
    } 
    // If we're creating a new assessment
    else if (beneficiaryId && !assessmentId) {
      const storedData = sessionStorage.getItem(NEW_ASSESSMENT_KEY);
      const storedBeneficiary = sessionStorage.getItem(BENEFICIARY_KEY);
      
      // Check if we have stored data for the current beneficiary
      if (storedData && storedBeneficiary === beneficiaryId) {
        try {
          const assessmentData = JSON.parse(storedData);
          if (assessmentData.id) {
            // Navigate to the stored assessment
            navigate(`/beneficiaries/${beneficiaryId}/assessments/${assessmentData.id}`, { replace: true });
            return;
          }
        } catch (e) {
          console.error('Error parsing stored assessment data:', e);
          // Clear invalid data
          sessionStorage.removeItem(NEW_ASSESSMENT_KEY);
          sessionStorage.removeItem(BENEFICIARY_KEY);
        }
      }
    }
    
    loadInitialData();
  }, [assessmentId, beneficiaryId]);

  // Load dimensions when scale changes
  useEffect(() => {
    if (selectedScale && beneficiaryId && !assessmentId && !hasCreatedAssessment.current) {
      hasCreatedAssessment.current = true;
      createEmptyAssessment(selectedScale);
    } else if (selectedScale) {
      loadDimensions(selectedScale);
      // Also load all questions for the scale
      loadAllQuestionsForScale(selectedScale);
    }
  }, [selectedScale, beneficiaryId, assessmentId]);

  // Load questions when dimension changes
  useEffect(() => {
    if (selectedDimension) {
      loadQuestions(selectedDimension);
      checkDimensionCompletion();
    }
  }, [selectedDimension]);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);

      // Load beneficiary info
      if (beneficiaryId) {
        const { data: beneficiaryData, error: beneficiaryError } = await supabase
          .from('beneficiaries')
          .select('name, birth_date, city, gender, collective, service, language_spoken_at_home, notes, custom_language')
          .eq('id', beneficiaryId)
          .single();

        if (beneficiaryError) throw beneficiaryError;
        if (
          beneficiaryData &&
          typeof beneficiaryData === 'object' &&
          'birth_date' in beneficiaryData
        ) {
          const b: any = beneficiaryData;
          setBeneficiary({
            name: b.name,
            birthdate: b.birth_date,
            city: b.city ?? null,
            gender: b.gender ?? null,
            collective: b.collective ?? null,
            service: b.service ?? null,
            language_spoken_at_home: b.language_spoken_at_home ?? null,
            notes: b.notes ?? null,
            custom_language: b.custom_language ?? null,
          });
        } else {
          setBeneficiary(null);
        }
      }

      const { data: scales, error: scalesError } = await supabase
        .from('scales')
        .select('*')
        .order('name');

      if (scalesError) throw scalesError;
      setScales(scales || []);

      if (scales && scales.length > 0) {
        setSelectedScale(scales[0].id);
      }
    } catch (err) {
      console.error('Error loading initial data:', err);
      setError(t('assessment.errors.loading_initial_data'));
    } finally {
      setIsLoading(false);
    }
  };

  const loadDimensions = async (scaleId: string) => {
    try {
      const { data: dimensions, error } = await supabase
        .from('scale_dimensions')
        .select('*')
        .eq('scale_id', scaleId)
        .order('order');

      if (error) throw error;

      setDimensions(dimensions || []);
      if (dimensions && dimensions.length > 0) {
        setSelectedDimension(dimensions[0].id);
      }
    } catch (error) {
      console.error('Error loading dimensions:', error);
      setError(t('assessment.errors.loading_dimensions'));
    }
  };

  const loadQuestions = async (dimensionId: string) => {
    try {
      const { data: questions, error } = await supabase
        .from('scale_questions')
        .select('*')
        .eq('dimension_id', dimensionId)
        .order('order');

      if (error) throw error;
      setQuestions(questions || []);
    } catch (error) {
      console.error('Error loading questions:', error);
      setError(t('assessment.errors.loading_questions'));
    }
  };

  const checkDimensionCompletion = async () => {
    const { data: dimensionQuestions } = await supabase
      .from('scale_questions')
      .select('*')
      .eq('dimension_id', selectedDimension)
      .order('order');

    if (dimensionQuestions) {
      const isDimensionComplete = dimensionQuestions.every(
        (q) => answers[q.question_number] !== undefined
      );
      if (isDimensionComplete) {
        setCompletedDimensions((prev) => new Set([...prev, selectedDimension]));
      }
    }
  };

  const handleAssessmentDateChange = async (date: string) => {
    setAssessmentDate(date);
    
    // If we have an existing assessment, save the date immediately
    if (assessment.id) {
      try {
        setIsSaving(true);
        const { error } = await supabase
          .from('assessments')
          .update({ 
            assessment_date: date,
            updated_at: new Date().toISOString()
          })
          .eq('id', assessment.id);

        if (error) throw error;
      } catch (error) {
        console.error('Error saving assessment date:', error);
        setError(t('assessment.errors.saving_date'));
      } finally {
        setIsSaving(false);
      }
    }
  };

  const createEmptyAssessment = async (scaleId: string) => {
    try {
      // Return early if beneficiaryId is undefined
      if (!beneficiaryId) {
        console.error('Cannot create assessment: beneficiaryId is undefined');
        setError(t('assessment.errors.creating_assessment_beneficiary_id'));
        return;
      }

      const user = await supabase.auth.getUser();
      if (!user.data.user) throw new Error('No user authenticated');

      // Get organization context
      const orgContext = await getUserOrganizationContext(user.data.user.id);

      const { data, error: insertError } = await supabase
        .from('assessments')
        .insert({
          beneficiary_id: beneficiaryId,
          barem_type: baremType,
          answers: {},
          user_id: user.data.user.id,
          scale_id: scaleId,
          completeness_percentage: 0,
          organization_id: orgContext.organization?.id || null,
          assessment_date: assessmentDate,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      
      if (data) {
        // Store the new assessment ID in sessionStorage
        sessionStorage.setItem(NEW_ASSESSMENT_KEY, JSON.stringify({ id: data.id }));
        sessionStorage.setItem(BENEFICIARY_KEY, beneficiaryId);
        
        // Audit log for organization users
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
            'assessment_created',
            { 
              assessmentId: data.id, 
              beneficiaryId, 
              scaleId, 
              baremType,
              beneficiaryAlias: beneficiaryData?.name || null
            }
          );
        }
        
        // Update local state
        setAssessment((prev) => ({
          ...prev,
          id: data.id,
        }));
        
        // Navigate to the specific assessment URL to ensure refreshes don't create duplicates
        navigate(`/beneficiaries/${beneficiaryId}/assessments/${data.id}`, { replace: true });
        
        // Load dimensions and questions for the new assessment
        loadDimensions(scaleId);
      }
    } catch (error) {
      console.error('Error creating assessment:', error);
      setError(t('assessment.errors.creating_assessment'));
    }
  };

  const loadAssessment = async () => {
    try {
      if (!assessmentId) {
        console.error('Cannot load assessment: assessmentId is undefined');
        return;
      }

      const { data: assessmentData, error: assessmentError } = await supabase
        .from('assessments')
        .select(`
          id, 
          barem_type,
          answers,
          scale_id,
          assessment_date,
          is_completed,
          assessment_scores (
            dimension,
            direct_score,
            standard_score,
            percentile,
            qol_index
          )
        `)
        .eq('id', assessmentId)
        .single();

      if (assessmentError) {
        console.error('Error loading assessment:', assessmentError);
        throw assessmentError;
      }

      if (assessmentData) {
        setAssessment({
          id: assessmentData.id,
          isCompleted: assessmentData.is_completed || false,
        });

        // Set assessment date
        if (assessmentData.assessment_date) {
          setAssessmentDate(assessmentData.assessment_date);
        }

        // Set barem type and ensure it's a valid value
        const validBaremType = ['general', 'gent_gran', 'discapacitat_intellectual', 'altres_collectius'].includes(assessmentData.barem_type) 
          ? assessmentData.barem_type as BaremType 
          : 'general';
        setBaremType(validBaremType);
        
        if (assessmentData.answers) {
          // Ensure we're setting a proper Record<number, number> for answers
          const typedAnswers: Record<number, number> = {};
          
          // Convert the answers object to the correct type
          if (typeof assessmentData.answers === 'object' && assessmentData.answers !== null) {
            Object.entries(assessmentData.answers).forEach(([key, value]) => {
              const questionNumber = parseInt(key, 10);
              if (!isNaN(questionNumber) && typeof value === 'number') {
                typedAnswers[questionNumber] = value;
              }
            });
          }
          
          setAnswers(typedAnswers);
          await updateCompletedDimensions(assessmentData);
        }

        // Process assessment scores from the nested query
        const scores: DimensionScores = {};
        const scoresArray = (assessmentData as any).assessment_scores || [];
        
        scoresArray.forEach((score: any) => {
          scores[score.dimension] = {
            direct_score: score.direct_score,
            standard_score: score.standard_score,
            percentile: score.percentile,
            qol_index: score.qol_index,
          };
        });
        
        setDimensionScores(scores);
      }
    } catch (error) {
      console.error('Error loading assessment:', error);
      setError(t('assessment.errors.loading_assessment'));
    }
  };

  const updateCompletedDimensions = async (assessmentData: any) => {
    const { data: scaleDimensions } = await supabase
      .from('scale_dimensions')
      .select('id, code')
      .eq('scale_id', assessmentData.scale_id);

    if (scaleDimensions) {
      const { data: allQuestions } = await supabase
        .from('scale_questions')
        .select('*')
        .in(
          'dimension_id',
          scaleDimensions.map(d => d.id)
        );
      
      if (allQuestions) {
        const completed = new Set<string>();
        
        const questionsByDimension = allQuestions.reduce((acc, q) => {
          if (!acc[q.dimension_id]) {
            acc[q.dimension_id] = [];
          }
          acc[q.dimension_id].push(q);
          return acc;
        }, {} as Record<string, typeof allQuestions>);
        
        Object.entries(questionsByDimension).forEach(([dimensionId, questions]) => {
          const isDimensionComplete = questions.every(
            q => assessmentData.answers[q.question_number] !== undefined
          );
          if (isDimensionComplete) {
            completed.add(dimensionId);
          }
        });
        
        setCompletedDimensions(completed);
        return completed;
      }
    }
    return new Set<string>();
  };

  const loadAllQuestionsForScale = async (scaleId: string) => {
    try {
      const { data: allDimensions, error: dimensionsError } = await supabase
        .from('scale_dimensions')
        .select('id, code')
        .eq('scale_id', scaleId);
      
      if (dimensionsError) throw dimensionsError;
      
      if (allDimensions && allDimensions.length > 0) {
        const dimensionIds = allDimensions.map(d => d.id);
        
        // Now get all questions for these dimensions
        const { data: allQuestionsData, error: questionsError } = await supabase
          .from('scale_questions')
          .select('*')
          .in('dimension_id', dimensionIds)
          .order('order');
        
        if (questionsError) throw questionsError;
        
        setAllQuestions(allQuestionsData || []);
      }
    } catch (error) {
      console.error('Error loading all questions:', error);
      setError(t('assessment.errors.loading_all_questions'));
    }
  };

  return {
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
  };
}