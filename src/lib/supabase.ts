import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';

// Validate environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables');
  throw new Error(
    'Missing required environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'
  );
}

// Create Supabase client with retries and timeouts
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  global: {
    headers: { 'x-client-info': 'supabase-js/2.39.7' },
  },
  db: {
    schema: 'public',
  },
});

// Add error handling for fetch operations
const handleError = (error: any, context: string) => {
  console.error(`❌ Error in ${context}:`, {
    error,
    message: error.message,
    details: error.details,
    hint: error.hint,
    code: error.code,
  });
  throw error;
};

export type Scale = Database['public']['Tables']['scales']['Row'];
export type ScaleDimension =
  Database['public']['Tables']['scale_dimensions']['Row'];
export type ScaleQuestion =
  Database['public']['Tables']['scale_questions']['Row'];
export type ScaleImage = Database['public']['Tables']['scale_images']['Row'];
export type ScaleRecording =
  Database['public']['Tables']['scale_recordings']['Row'];
export type Assessment = Database['public']['Tables']['assessments']['Row'];
export type Beneficiary = Database['public']['Tables']['beneficiaries']['Row'];
export type AssessmentScore =
  Database['public']['Tables']['assessment_scores']['Row'];
export type QualityOfLifeIndex =
  Database['public']['Tables']['quality_of_life_index']['Row'];
export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
export type Organization = Database['public']['Tables']['organizations']['Row'];
export type OrganizationMember = Database['public']['Tables']['organization_members']['Row'];
export type OrganizationAuditLog = Database['public']['Tables']['organization_audit_logs']['Row'];

// Helper function to check if all dimensions are complete
export const areAllDimensionsComplete = (
  dimensions: ScaleDimension[],
  answers: Record<number, number>,
  questions: ScaleQuestion[]
): boolean => {
  if (!dimensions.length || !questions.length) return false;

  // Group questions by dimension
  const questionsByDimension = questions.reduce((acc, q) => {
    if (!acc[q.dimension_id]) acc[q.dimension_id] = [];
    acc[q.dimension_id].push(q);
    return acc;
  }, {} as Record<string, ScaleQuestion[]>);

  // Check if each dimension has all its questions answered
  return dimensions.every((dimension) => {
    const dimensionQuestions = questionsByDimension[dimension.id] || [];
    return (
      dimensionQuestions.length > 0 &&
      dimensionQuestions.every((q) => answers[q.question_number] !== undefined)
    );
  });
};

export type BaremType =
  | 'general'
  | 'gent_gran'
  | 'discapacitat_intellectual'
  | 'altres_collectius';

export interface BaremScore {
  standard_score: number;
  percentile: number;
}

export async function getScales(): Promise<Scale[]> {
  const { data, error } = await supabase
    .from('scales')
    .select('id, code, name, description, created_at')
    .order('created_at');

  if (error) {
    handleError(error, 'getScales');
  }

  return data ?? [];
}

export async function getScaleDimensions(
  scaleId: string
): Promise<ScaleDimension[]> {
  const { data, error } = await supabase
    .from('scale_dimensions')
    .select('*')
    .eq('scale_id', scaleId)
    .order('order');

  if (error) {
    handleError(error, 'getScaleDimensions');
  }

  return data ?? [];
}

export async function getScaleQuestions(
  dimensionId: string
): Promise<ScaleQuestion[]> {
  const { data, error } = await supabase
    .from('scale_questions')
    .select('*')
    .eq('dimension_id', dimensionId)
    .order('order');

  if (error) {
    handleError(error, 'getScaleQuestions');
  }

  return data ?? [];
}

// Type guard for barem score rows
function isBaremScoreRow(obj: any): obj is { direct_score: number; standard_score: number; percentile: number } {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.direct_score === 'number' &&
    typeof obj.standard_score === 'number' &&
    typeof obj.percentile === 'number'
  );
}

export async function getBaremScores(
  baremType: BaremType,
  dimension: string,
  directScore: number
): Promise<BaremScore | null> {
  try {
    if (!baremType || !dimension || typeof directScore !== 'number') {
      console.error('❌ Invalid parameters for getBaremScores:', {
        baremType,
        dimension,
        directScore,
      });
      return null;
    }

    // Map the barem type to the correct table name
    const tableName = `barem_${baremType}`;

    if (dimension === 'total') {

      const { data: scores, error: scoresError } = await supabase
        .from('quality_of_life_index')
        .select('total_score, icv_score, percentile')
        .order('total_score');

      if (scoresError) {
        console.error('❌ Error fetching total scores:', scoresError);
        return null;
      }

      if (!scores || scores.length === 0) {
        console.warn('⚠️ No scores found in quality_of_life_index');
        return null;
      }
      
      // Find the closest score by minimizing the absolute difference
      let closestScore = scores[0];
      let minDiff = Math.abs(directScore - closestScore.total_score);

      for (const score of scores) {
        const diff = Math.abs(directScore - score.total_score);
        if (diff < minDiff) {
          minDiff = diff;
          closestScore = score;
        }
      }

      return {
        standard_score: closestScore.icv_score,
        percentile: closestScore.percentile,
      };
    }
    
    const { data, error } = await supabase
      .from(tableName as any)
      .select('standard_score, percentile')
      .eq('dimension', dimension)
      .eq('direct_score', directScore)
      .maybeSingle();

    if (error) {
      console.error('❌ Error fetching barem scores:', {
        error,
        tableName,
        dimension,
        directScore,
      });
      return null;
    }

    if (!data) {
      const { data: allScores, error: allScoresError } = await supabase
        .from(tableName as any)
        .select('direct_score, standard_score, percentile')
        .eq('dimension', dimension)
        .order('direct_score');

      if (allScoresError) {
        console.error('❌ Error fetching all scores:', {
          error: allScoresError,
          tableName,
          dimension,
        });
        return null;
      }

      if (!allScores || !Array.isArray(allScores) || allScores.length === 0) {
        console.warn('⚠️ No scores found:', {
          dimension,
          tableName,
          directScore,
        });
        return null;
      }

      const validScores = (Array.isArray(allScores) ? allScores.filter(isBaremScoreRow) : []) as unknown as { direct_score: number; standard_score: number; percentile: number }[];
      if (validScores.length === 0) return null;
      let closestScore = validScores[0];
      let minDiff = Math.abs(directScore - closestScore.direct_score);

      for (const score of validScores) {
        const diff = Math.abs(directScore - score.direct_score);
        if (diff < minDiff) {
          minDiff = diff;
          closestScore = score;
        }
      }

      if (!isBaremScoreRow(closestScore)) {
        return null;
      }

      return {
        standard_score: closestScore.standard_score,
        percentile: closestScore.percentile,
      };
    }

    if (!isBaremScoreRow(data)) {
      return null;
    }

    return {
      standard_score: data.standard_score,
      percentile: data.percentile,
    };
  } catch (error) {
    console.error('Unexpected error in getBaremScores:', {
      error,
      baremType,
      dimension,
      directScore,
    });
    return null;
  }
}

// Calculate scores for answers
export async function calculateScoresForAnswers(
  answers: Record<number, number>,
  baremType: BaremType = 'general'
): Promise<DimensionScores> {
  const newDimensionScores: DimensionScores = {};
  
  try {
    // Get dimensions for the answers
    const { data: dimensions, error: dimensionsError } = await supabase
      .from('scale_dimensions')
      .select('*')
      .order('order');

    if (dimensionsError) throw dimensionsError;
    if (!dimensions) return {};

    // Calculate scores for all dimensions with complete answers
    for (const dimension of dimensions) {
      const { data: questions } = await supabase
        .from('scale_questions')
        .select('*')
        .eq('dimension_id', dimension.id)
        .order('order');

      if (!questions) continue;
      
      const isComplete = questions.every(
        (q) => answers[q.question_number] !== undefined
      );

      if (isComplete) {
        // Calculate direct score
        const directScore = questions.reduce((total, question) => {
          const answer = answers[question.question_number];
          if (answer === undefined) return total;
          return total + answer;
        }, 0);
        
        const baremScores = await getBaremScores(
          baremType,
          dimension.name,
          directScore
        );
        
        if (baremScores) {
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
    console.error('Error calculating scores:', error);
    return {};
  }
}

// Add fallback type for DimensionScores if not defined
type DimensionScores = Record<string, any>;