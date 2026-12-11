import { forwardRef, useState, useEffect } from 'react';
import { useLanguage } from '../lib/i18n/LanguageContext';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { DimensionScores } from '../lib/types';
import type { ScaleDimension } from '../lib/supabase';
import type { BaremType } from '../lib/supabase';
import { supabase } from '../lib/supabase';

interface ResultsPanelProps {
  dimensions: ScaleDimension[];
  dimensionScores: DimensionScores;
  baremType: BaremType;
  onBaremTypeChange: (type: BaremType) => void;
  error: string | null;
  assessmentId?: string;
  onSavingStateChange?: (isSaving: boolean) => void;
  isSaving?: boolean;
}

export const ResultsPanel = forwardRef<HTMLDivElement, ResultsPanelProps>(({
  dimensions,
  dimensionScores,
  baremType,
  onBaremTypeChange,
  error,
  assessmentId,
  onSavingStateChange,
  isSaving = false,
}, ref) => {
  const { t } = useLanguage();
  const [highlightedAreas, setHighlightedAreas] = useState<string[]>([]);
  const [improvementAreas, setImprovementAreas] = useState<string[]>([]);

  // Update parent component's saving state whenever local isSaving changes
  useEffect(() => {
    if (onSavingStateChange) {
      onSavingStateChange(isSaving);
    }
  }, [isSaving, onSavingStateChange]);

  const baremOptions = [
    { value: 'general', label: t('assessment.results.barem.general') },
    { value: 'gent_gran', label: t('assessment.results.barem.elderly') },
    { value: 'discapacitat_intellectual', label: t('assessment.results.barem.intellectual') },
    { value: 'altres_collectius', label: t('assessment.results.barem.others') },
  ] as const;

  const getDimensionOrder = (code: string): number => {
    const orderMap: Record<string, number> = {
      'be': 0,  // Benestar emocional
      'ri': 1,  // Relacions interpersonals
      'bm': 2,  // Benestar material
      'dp': 3,  // Desenvolupament personal
      'bf': 4,  // Benestar físic
      'au': 5,  // Autodeterminació
      'is': 6,  // Inclusió social
      'dr': 7,  // Drets
    };
    return orderMap[code] !== undefined ? orderMap[code] : 999; // Put unknown codes at the end
  };

  // Load the assessment data when component mounts or assessmentId changes
  useEffect(() => {
    if (assessmentId) {
      loadAssessmentData();
    }
  }, [assessmentId]);

  const loadAssessmentData = async () => {
    if (!assessmentId) return;
    
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('highlighted_areas, improvement_areas')
        .eq('id', assessmentId)
        .single();
      
      if (error) throw error;
      
      if (data) {
        // Convert the JSON data to string arrays
        setHighlightedAreas(Array.isArray(data.highlighted_areas) ? data.highlighted_areas as string[] : []);
        setImprovementAreas(Array.isArray(data.improvement_areas) ? data.improvement_areas as string[] : []);
      }
    } catch (error) {
      console.error('Error loading assessment areas:', error);
    }
  };

  const saveAssessmentAreas = async (
    highlightedAreas: string[], 
    improvementAreas: string[]
  ) => {
    if (!assessmentId) return;
    
    try {
      const { error } = await supabase
        .from('assessments')
        .update({
          highlighted_areas: highlightedAreas,
          improvement_areas: improvementAreas,
          updated_at: new Date().toISOString()
        })
        .eq('id', assessmentId);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error saving assessment areas:', error);
    }
  };

  const handleHighlightedAreaChange = (dimensionCode: string) => {
    const updatedAreas = highlightedAreas.includes(dimensionCode)
      ? highlightedAreas.filter(code => code !== dimensionCode)
      : [...highlightedAreas, dimensionCode];
    
    setHighlightedAreas(updatedAreas);
    saveAssessmentAreas(updatedAreas, improvementAreas);
  };

  const handleImprovementAreaChange = (dimensionCode: string) => {
    const updatedAreas = improvementAreas.includes(dimensionCode)
      ? improvementAreas.filter(code => code !== dimensionCode)
      : [...improvementAreas, dimensionCode];
    
    setImprovementAreas(updatedAreas);
    saveAssessmentAreas(highlightedAreas, updatedAreas);
  };

  return (
    <section className="mt-6 pt-6 border-t">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">{t('assessment.results.title')}</h2>

      <div className="mb-4 flex items-center gap-4 bg-gray-50 p-3 rounded-lg">
        <select
          id="baremType"
          value={baremType}
          onChange={(e) => {
            const newBaremType = e.target.value as BaremType;
            onBaremTypeChange(newBaremType);
          }}
          className="flex-1"
          disabled={isSaving}
        >
          {baremOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {isSaving ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <span className="text-blue-600 font-medium">{t('assessment.results.loading')}</span>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-200">
              {/* Dimensions Header - visible only on larger screens */}
              <div className="hidden sm:grid sm:grid-cols-4 px-4 py-3 bg-gray-50">
                <div className="text-sm font-medium text-gray-500">{t('assessment.results.dimension')}</div>
                <div className="text-sm font-medium text-gray-500 text-center">{t('assessment.results.direct')}</div>
                <div className="text-sm font-medium text-gray-500 text-center">{t('assessment.results.standard')}</div>
                <div className="text-sm font-medium text-gray-500 text-center">{t('assessment.results.percentile')}</div>
              </div>
              
              {dimensions.map((dimension) => (
                <div key={dimension.id} className="px-4 py-4 sm:grid sm:grid-cols-4 sm:gap-4 sm:items-center">
                  <div className="mb-2 sm:mb-0">
                    <h4 className="text-sm font-medium text-gray-900">
                      {t(`dimensions.${dimension.code}`)}
                    </h4>
                  </div>
                  <div className="flex justify-between sm:block text-center">
                    <p className="text-xs text-gray-500 sm:hidden">{t('assessment.results.direct')}</p>
                    <p className="text-sm font-medium text-gray-900">
                      {dimensionScores[dimension.id]?.direct_score || '-'}
                    </p>
                  </div>
                  <div className="flex justify-between sm:block text-center">
                    <p className="text-xs text-gray-500 sm:hidden">{t('assessment.results.standard')}</p>
                    <p className="text-sm font-medium text-gray-900">
                      {dimensionScores[dimension.id]?.standard_score || '-'}
                    </p>
                  </div>
                  <div className="flex justify-between sm:block text-center">
                    <p className="text-xs text-gray-500 sm:hidden">{t('assessment.results.percentile')}</p>
                    <p className="text-sm font-medium text-gray-900">
                      {dimensionScores[dimension.id]?.percentile === 0 ? '<1' : dimensionScores[dimension.id]?.percentile || '-'}
                    </p>
                  </div>
                </div>
              ))}

              {/* Total Scores */}
              <div className="px-4 py-4 bg-gray-50 sm:grid sm:grid-cols-4 sm:gap-4 sm:items-center">
                <div className="mb-2 sm:mb-0">
                  <h4 className="text-sm font-medium text-gray-900">
                    {t('assessment.results.total_score')}
                  </h4>
                </div>
                <div className="col-span-3">
                  <div className="flex justify-between sm:justify-start sm:gap-12">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('assessment.results.standard')}</p>
                      <p className="text-sm font-medium text-gray-900">
                        {dimensionScores['total']?.standard_score || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quality of Life Index */}
              <div className="px-4 py-4 bg-gray-50 sm:grid sm:grid-cols-4 sm:gap-4 sm:items-center">
                <div className="mb-2 sm:mb-0">
                  <h4 className="text-sm font-medium text-gray-900">
                    {t('assessment.results.qol_index')}
                  </h4>
                </div>
                <div className="col-span-3">
                  <div className="flex justify-between sm:justify-start sm:gap-12">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('assessment.results.qol_index')}</p>
                      <p className="text-sm font-medium text-gray-900">
                        {dimensionScores['total']?.qol_index || '-'}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('assessment.results.percentile')}</p>
                      <p className="text-sm font-medium text-gray-900">
                        {dimensionScores['total']?.percentile === 0 ? '<1' : dimensionScores['total']?.percentile || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Radar Chart */}
          {dimensions.length > 0 && Object.keys(dimensionScores).length > 0 && (
            <div className="mt-8 bg-white p-6 rounded-lg shadow-sm" ref={ref}>
              <h3 className="font-semibold text-gray-800 mb-4">
                {t('assessment.results.qol_profile')}
              </h3>
              <div className="h-[500px] w-full" style={{ minHeight: "500px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    id="radar-chart-svg"
                    data={dimensions
                      .map((dimension) => ({
                        dimension: t(`dimensions.${dimension.code}`),
                        code: dimension.code,
                        score: dimensionScores[dimension.id]?.standard_score || 0,
                        order: getDimensionOrder(dimension.code)
                      }))
                      .sort((a, b) => a.order - b.order)
                    }
                    style={{ backgroundColor: 'white' }}
                  >
                    <PolarGrid strokeWidth={1.5} />
                    <PolarAngleAxis 
                      dataKey="dimension"
                      tick={{ fontSize: 12, fill: '#334155', fontWeight: 'bold' }}
                      stroke="#64748b"
                      strokeWidth={1.5}
                    />
                    <PolarRadiusAxis 
                      angle={90} 
                      domain={[0, 20]} 
                      stroke="#64748b"
                      strokeWidth={1.5}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`${value}`, t('assessment.results.standard')]}
                      labelFormatter={(label) => label}
                      contentStyle={{ backgroundColor: 'white', borderColor: '#e2e8f0', borderRadius: '4px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)' }}
                    />
                    <Radar
                      name="Puntuació Estàndard"
                      dataKey="score"
                      stroke="#2563eb"
                      fill="#3b82f6"
                      fillOpacity={0.7}
                      strokeWidth={2.5}
                      dot={{ strokeWidth: 2, r: 4, fill: "#fff" }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-sm text-gray-500 mt-4 text-center">
                {t('assessment.results.qol_profile_desc')}
              </p>
            </div>
          )}

          {/* Highlighted Areas Card */}
          {assessmentId && dimensions.length > 0 && (
            <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">
                {t('assessment.highlighted_areas')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {dimensions
                  .sort((a, b) => getDimensionOrder(a.code) - getDimensionOrder(b.code))
                  .map((dimension) => (
                    <div 
                      key={`highlight-${dimension.id}`} 
                      className="flex items-center space-x-2"
                    >
                      <input 
                        type="checkbox" 
                        id={`highlight-${dimension.code}`}
                        checked={highlightedAreas.includes(dimension.code)}
                        onChange={() => handleHighlightedAreaChange(dimension.code)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label 
                        htmlFor={`highlight-${dimension.code}`}
                        className="text-sm text-gray-700"
                      >
                        {t(`dimensions.${dimension.code}`)}
                      </label>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Areas of Improvement Card */}
          {assessmentId && dimensions.length > 0 && (
            <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">
                {t('assessment.areas_of_improvement')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {dimensions
                  .sort((a, b) => getDimensionOrder(a.code) - getDimensionOrder(b.code))
                  .map((dimension) => (
                    <div 
                      key={`improvement-${dimension.id}`} 
                      className="flex items-center space-x-2"
                    >
                      <input 
                        type="checkbox" 
                        id={`improvement-${dimension.code}`}
                        checked={improvementAreas.includes(dimension.code)}
                        onChange={() => handleImprovementAreaChange(dimension.code)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label 
                        htmlFor={`improvement-${dimension.code}`}
                        className="text-sm text-gray-700"
                      >
                        {t(`dimensions.${dimension.code}`)}
                      </label>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
});