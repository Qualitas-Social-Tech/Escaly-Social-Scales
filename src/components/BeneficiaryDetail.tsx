import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n/LanguageContext';
import {
  PlusCircle,
  FileText,
  Trash2,
  NotebookPen,
  Pencil,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getUserOrganizationContext, logOrganizationAuditEvent } from '../lib/organization';

interface Beneficiary {
  id: string;
  name: string;
  birth_date?: string;
  gender?: string;
  city?: string | null;
  notes?: string;
  collective?: string;
  created_at: string;
  additional_information?: string;
}

interface Assessment {
  id: string;
  assessment_date: string;
  barem_type: string;
  notes: string;
  completeness_percentage: number;
  scale_name?: string;
  created_at: string;
  scores: {
    dimension: string;
    direct_score: number;
    standard_score: number;
    percentile: number;
    qol_index?: number;
  }[];
}

export function BeneficiaryDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [beneficiary, setBeneficiary] = useState<Beneficiary | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [scales, setScales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState<string>('');
  const [selectedDimensions, setSelectedDimensions] = useState<Set<string>>(new Set(['qol_index', 'percentile']));
  const [assessmentToDelete, setAssessmentToDelete] = useState<string | null>(
    null
  );
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [dimensionMapping, setDimensionMapping] = useState<Record<string, string>>({});

  useEffect(() => {
    if (id) {
      loadBeneficiaryData(id);
      loadScales();
      loadDimensionMapping();
    }
  }, [id]);

  useEffect(() => {
    if (id && scales.length > 0) {
      loadBeneficiaryData(id);
    }
  }, [scales, id]);

  const loadScales = async () => {
    try {
      const { data, error } = await supabase
        .from('scales')
        .select('id, name')
        .order('name');

      if (error) throw error;
      setScales(data || []);
    } catch (error) {
      console.error('Error loading scales:', error);
    }
  };

  const loadDimensionMapping = async () => {
    try {
      const { data, error } = await supabase
        .from('scale_dimensions')
        .select('id, code, name');

      if (error) throw error;
      const mapping = data?.reduce((map: Record<string, string>, item) => {
        map[item.id] = item.code; // Map UUID to dimension code
        return map;
      }, {}) || {};
      setDimensionMapping(mapping);
    } catch (error) {
      console.error('Error loading dimension mapping:', error);
    }
  };

  const loadBeneficiaryData = async (beneficiaryId: string) => {
    try {
      const { data: beneficiaryData, error: beneficiaryError } = await supabase
        .from('beneficiaries')
        .select('*')
        .eq('id', beneficiaryId)
        .single();

      if (beneficiaryError) throw beneficiaryError;
      setBeneficiary({
        ...beneficiaryData,
        birth_date: beneficiaryData.birth_date === null ? undefined : beneficiaryData.birth_date,
        gender: beneficiaryData.gender === null ? undefined : beneficiaryData.gender,
        notes: beneficiaryData.notes === null ? undefined : beneficiaryData.notes,
        collective: beneficiaryData.collective === null ? undefined : beneficiaryData.collective,
        created_at: beneficiaryData.created_at === null ? '' : beneficiaryData.created_at,
        additional_information: (beneficiaryData as any).additional_information === null ? undefined : (beneficiaryData as any).additional_information,
      });

      const { data: assessmentData, error: assessmentError } = await supabase
        .from('assessments')
        .select(
          `
          id,
          assessment_date,
          barem_type,
          notes,
          scale_id,
          completeness_percentage,
          created_at,
          assessment_scores (
            dimension,
            direct_score,
            standard_score,
            percentile,
            qol_index
          )
        `
        )
        .eq('beneficiary_id', beneficiaryId)
        .order('created_at', { ascending: false });

      if (assessmentError) throw assessmentError;

      const scaleMap = scales.reduce((map: Record<string, string>, scale) => {
        map[scale.id] = scale.name;
        return map;
      }, {});

      const formattedAssessments = assessmentData.map((assessment: any) => ({
        ...assessment,
        scale_name: scaleMap[assessment.scale_id] || 'Escala desconeguda',
        scores: assessment.assessment_scores,
      }));

      setAssessments(formattedAssessments);
    } catch (error) {
      console.error('Error loading beneficiary data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAssessment = async (assessmentId: string) => {
    try {
      setDeleteError(null);

      const { error: scoresError } = await supabase
        .from('assessment_scores')
        .delete()
        .eq('assessment_id', assessmentId);

      if (scoresError) throw scoresError;

      const { data: { user } } = await supabase.auth.getUser();
      const { error: assessmentError } = await supabase
        .from('assessments')
        .delete()
        .eq('id', assessmentId);

      if (assessmentError) throw assessmentError;

      // Audit log for organization users
      if (user) {
        const orgContext = await getUserOrganizationContext(user.id);
        if (orgContext.organization) {
          await logOrganizationAuditEvent(
            orgContext.organization.id,
            user.id,
            'assessment_removed',
            { 
              assessmentId,
              beneficiaryAlias: beneficiary?.name || null
            }
          );
        }
      }

      setAssessments(assessments.filter((a) => a.id !== assessmentId));
      setAssessmentToDelete(null);
    } catch (error) {
      console.error('Error deleting assessment:', error);
      setDeleteError("Error eliminant l'avaluació");
    }
  };

  const handleSaveNotes = async () => {
    try {
      const { error } = await supabase
        .from('beneficiaries')
        .update({ notes: notes } as any)
        .eq('id', id as string);

      if (error) throw error;

      // Audit log for organization users
      const user = await supabase.auth.getUser();
      if (user.data.user) {
        const orgContext = await getUserOrganizationContext(user.data.user.id);
        if (orgContext.organization) {
          await logOrganizationAuditEvent(
            orgContext.organization.id,
            user.data.user.id,
            'beneficiary_updated',
            { beneficiaryId: id, updated: { notes } }
          );
        }
      }

      setBeneficiary((prev) =>
        prev ? { ...prev, notes: notes } : null
      );
      setShowNotesModal(false);
    } catch (err) {
      console.error('Error updating notes:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('beneficiaries.detail.loading')}</div>
      </div>
    );
  }

  if (!beneficiary) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">
          {t('beneficiaries.detail.not_found')}
        </h3>
        <div className="mt-2">
          <Link
            to="/beneficiaries"
            className="text-blue-600 hover:text-blue-700"
          >
            {t('beneficiaries.detail.back_to_list')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {beneficiary.name}
          </h1>
          <div className="mt-2 text-sm text-gray-500">
            <span>
              {t('beneficiaries.age')}: {Math.floor(
                (new Date().getTime() -
                  new Date(beneficiary.birth_date || new Date()).getTime()) /
                  (365.25 * 24 * 60 * 60 * 1000)
              )} {t('beneficiaries.years')}
            </span>
            <span className="mx-2">•</span>
            <span className="capitalize">
              {t('beneficiaries.form.gender')}: {beneficiary.gender === 'male' && t('beneficiaries.form.gender.man')}
              {beneficiary.gender === 'female' && t('beneficiaries.form.gender.woman')}
              {beneficiary.gender === 'other' && t('beneficiaries.form.gender.other')}
              {beneficiary.gender === 'not_specified' && t('beneficiaries.form.gender.not_specified')}
            </span>
            {beneficiary.city && (
              <>
                <span className="mx-2">•</span>
                <span>
                  {t('beneficiaries.form.city')}: {beneficiary.city}
                </span>
              </>
            )}
           {beneficiary.collective && (
             <>
               <span className="mx-2">•</span>
               <span>
                 {t('beneficiaries.collective')}: {t(`assessment.results.barem.${beneficiary.collective === 'general' ? 'general' : 
                   beneficiary.collective === 'gent_gran' ? 'elderly' :
                   beneficiary.collective === 'discapacitat_intellectual' ? 'intellectual' :
                   beneficiary.collective === 'altres_collectius' ? 'others' : 'general'}`)}
               </span>
             </>
           )}
          </div>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to={`/beneficiaries/${id}/assessments/new`}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5 relative z-10`}
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            {t('beneficiaries.detail.new_assessment')}
          </Link>
        </div>
      </div>

      {assessments.length > 0 && (
        <div className="space-y-8">
          {/* Combined Evolution Graph */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-0">
                {t('beneficiaries.detail.evolution')}
              </h2>
              <div className="text-sm text-gray-500">
                {t('beneficiaries.detail.combined_scores_note')}
              </div>
            </div>
            
            {/* Dimension and Metric Selection Checkboxes */}
            <div className="mb-6">
              {/* QoL Metrics Row - Most Important */}
              <div className="mb-4">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'qol_index', color: '#000000', type: 'metric' },
                    { key: 'percentile', color: '#6b7280', type: 'metric' }
                  ].map(({ key, color, type }) => (
                    <label key={key} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedDimensions.has(key)}
                        onChange={(e) => {
                          const newSelected = new Set(selectedDimensions);
                          if (e.target.checked) {
                            newSelected.add(key);
                          } else {
                            newSelected.delete(key);
                          }
                          setSelectedDimensions(newSelected);
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div 
                        className="w-3 h-3 rounded-full border border-gray-300"
                        style={{ backgroundColor: color }}
                      ></div>
                      <span className="text-sm font-medium text-gray-700">
                        {key === 'qol_index' ? t('beneficiaries.detail.qol_index') : t('beneficiaries.detail.qol_percentile')}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Separator */}
              <div className="border-t border-gray-200 mb-4"></div>
              
              {/* Individual Dimensions Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { key: 'dimensions.emotional', color: '#ef4444', type: 'dimension' },
                  { key: 'dimensions.relationships', color: '#f97316', type: 'dimension' },
                  { key: 'dimensions.material', color: '#eab308', type: 'dimension' },
                  { key: 'dimensions.development', color: '#22c55e', type: 'dimension' },
                  { key: 'dimensions.physical', color: '#06b6d4', type: 'dimension' },
                  { key: 'dimensions.self_determination', color: '#3b82f6', type: 'dimension' },
                  { key: 'dimensions.social', color: '#8b5cf6', type: 'dimension' },
                  { key: 'dimensions.rights', color: '#ec4899', type: 'dimension' }
                ].map(({ key, color, type }) => (
                  <label key={key} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedDimensions.has(key)}
                      onChange={(e) => {
                        const newSelected = new Set(selectedDimensions);
                        if (e.target.checked) {
                          newSelected.add(key);
                        } else {
                          newSelected.delete(key);
                        }
                        setSelectedDimensions(newSelected);
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div 
                      className="w-3 h-3 rounded-full border border-gray-300"
                      style={{ backgroundColor: color }}
                    ></div>
                    <span className="text-sm text-gray-700">
                      {t(key)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Combined Chart */}
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={(() => {
                    const chartData = [...assessments]
                      .filter(
                        (assessment) => assessment.completeness_percentage === 100
                      )
                      .sort(
                        (a, b) => {
                          // First sort by assessment_date
                          const dateComparison = new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime();
                          // If dates are the same, sort by created_at timestamp
                          if (dateComparison === 0) {
                            return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
                          }
                          return dateComparison;
                        }
                      )
                      .map((assessment) => {
                        const dataPoint: any = {
                          date: assessment.assessment_date,
                          scale: assessment.scale_name,
                        };
                        
                        // Add total scores (QoL Index and Percentile)
                        const totalScores = assessment.scores.find(
                          (s) => s.dimension === 'total'
                        );
                        if (totalScores) {
                          dataPoint.qol_index = totalScores.qol_index || 0;
                          dataPoint.percentile = totalScores.percentile || 0;
                        }
                        
                        // Add scores for each dimension, mapping dimension names to expected keys
                        assessment.scores
                          .filter(s => s.dimension !== 'total')
                          .forEach(score => {
                            // Map the database dimension UUID to the dimension code
                            const dimensionCode = dimensionMapping[score.dimension];
                            if (dimensionCode) {
                              // Map dimension code to translation key
                              const translationKey = `dimensions.${dimensionCode}`;
                              dataPoint[translationKey] = score.standard_score;
                            }
                          });
                        
                        return dataPoint;
                      });
                    
                    return chartData;
                  })()}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) =>
                      new Date(date).toLocaleDateString('ca-ES')
                    }
                  />
                  <YAxis 
                    domain={[0, 'dataMax']}
                    tickCount={8}
                  />
                  <Tooltip
                    labelFormatter={(date) => {
                      const assessment = assessments.find(
                        (a) => a.assessment_date === date
                      );
                      return `${new Date(date).toLocaleDateString('ca-ES')} - ${
                        assessment?.scale_name || ''
                      }`;
                    }}
                    formatter={(value: any, name: string) => {
                      if (name === 'qol_index') {
                        return [`${value}`, t('beneficiaries.detail.qol_index')];
                      } else if (name === 'percentile') {
                        return [`${value}`, t('beneficiaries.detail.qol_percentile')];
                      } else {
                        return [`${value} (${t('beneficiaries.detail.standard_score')})`, t(name)];
                      }
                    }}
                  />
                  <Legend />
                  {/* Render lines for individual dimensions */}
                  {[
                    { key: 'dimensions.emotional', color: '#ef4444' },
                    { key: 'dimensions.relationships', color: '#f97316' },
                    { key: 'dimensions.material', color: '#eab308' },
                    { key: 'dimensions.development', color: '#22c55e' },
                    { key: 'dimensions.physical', color: '#06b6d4' },
                    { key: 'dimensions.self_determination', color: '#3b82f6' },
                    { key: 'dimensions.social', color: '#8b5cf6' },
                    { key: 'dimensions.rights', color: '#ec4899' }
                  ]
                    .filter(({ key }) => selectedDimensions.has(key))
                    .map(({ key, color }) => (
                      <Line
                        key={key}
                        type="monotone"
                        dataKey={key}
                        name={t(key)}
                        stroke={color}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        connectNulls={false}
                      />
                    ))
                  }
                  {/* Render lines for QoL metrics */}
                  {selectedDimensions.has('qol_index') && (
                    <Line
                      type="monotone"
                      dataKey="qol_index"
                      name={t('beneficiaries.detail.qol_index')}
                      stroke="#000000"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  )}
                  {selectedDimensions.has('percentile') && (
                    <Line
                      type="monotone"
                      dataKey="percentile"
                      name={t('beneficiaries.detail.qol_percentile')}
                      stroke="#6b7280"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Change Indicators Card */}
          {assessments.length >= 2 && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {t('beneficiaries.detail.indicators')}
              </h2>
              
              {(() => {
                // Get completed assessments
                const completedAssessments = [...assessments]
                  .filter(assessment => assessment.completeness_percentage === 100)
                  .sort((a, b) => {
                    // First sort by assessment_date
                    const dateComparison = new Date(a.assessment_date).getTime() - new Date(b.assessment_date).getTime();
                    // If dates are the same, sort by created_at timestamp
                    if (dateComparison === 0) {
                      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
                    }
                    return dateComparison;
                  });
                
                if (completedAssessments.length < 2) {
                  return (
                    <div className="text-sm text-gray-500 italic">
                      {t('beneficiaries.detail.no_assessments')}
                    </div>
                  );
                }
                
                // Get first and last assessment
                const firstAssessment = completedAssessments[0];
                const lastAssessment = completedAssessments[completedAssessments.length - 1];
                
                // Get total scores for first and last assessments
                const firstTotalScores = firstAssessment.scores.find(s => s.dimension === 'total');
                const lastTotalScores = lastAssessment.scores.find(s => s.dimension === 'total');
                
                if (!firstTotalScores || !lastTotalScores) {
                  return (
                    <div className="text-sm text-gray-500 italic">
                      {t('dashboard.stats.no_data')}
                    </div>
                  );
                }
                
                // Calculate changes
                const directScoreChange = lastTotalScores.direct_score - firstTotalScores.direct_score;
                const percentileChange = lastTotalScores.percentile - firstTotalScores.percentile;
                
                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">{t('beneficiaries.detail.initial_direct_score')}</p>
                        <p className="mt-1 text-2xl font-semibold text-gray-900">{firstTotalScores.direct_score}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-500">{t('beneficiaries.detail.final_direct_score')}</p>
                        <p className="mt-1 text-2xl font-semibold text-gray-900">{lastTotalScores.direct_score}</p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-500">{t('beneficiaries.detail.direct_score_change')}</p>
                        <p className={`mt-1 text-2xl font-semibold ${directScoreChange > 0 ? 'text-green-600' : directScoreChange < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                          {directScoreChange > 0 ? '+' : ''}{directScoreChange}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">{t('beneficiaries.detail.initial_percentile')}</p>
                        <p className="mt-1 text-2xl font-semibold text-gray-900">
                          {firstTotalScores.percentile === 0 ? '<1' : firstTotalScores.percentile}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-500">{t('beneficiaries.detail.final_percentile')}</p>
                        <p className="mt-1 text-2xl font-semibold text-gray-900">
                          {lastTotalScores.percentile === 0 ? '<1' : lastTotalScores.percentile}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium text-gray-500">{t('beneficiaries.detail.percentile_change')}</p>
                        <p className={`mt-1 text-2xl font-semibold ${percentileChange > 0 ? 'text-green-600' : percentileChange < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                          {percentileChange > 0 ? '+' : ''}{percentileChange}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {t('beneficiaries.detail.assessment_results')}
              </h2>
              {deleteError && (
                <div className="mt-2 text-sm text-red-600">{deleteError}</div>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 sm:px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('beneficiaries.detail.date_and_scale')}
                    </th>
                    <th className="px-4 sm:px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('beneficiaries.detail.barem')}
                    </th>
                    <th className="px-4 sm:px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                      {t('beneficiaries.detail.completeness')}
                    </th>
                    <th className="px-4 sm:px-6 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                      {t('beneficiaries.detail.qol_index_short')}
                    </th>
                    <th className="px-4 sm:px-6 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                      {t('beneficiaries.detail.percentile')}
                    </th>
                    <th className="px-4 sm:px-6 py-3 bg-gray-50 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t('beneficiaries.detail.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {assessments.map((assessment) => {
                    const totalScores = assessment.scores.find(
                      (s) => s.dimension === 'total'
                    );
                    const completenessPercentage =
                      assessment.completeness_percentage;
                    return (
                      <tr key={assessment.id} className="hover:bg-gray-50">
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <Link
                            to={`/beneficiaries/${id}/assessments/${assessment.id}`}
                            className="flex items-center text-sm text-primary hover:text-primary-dark"
                          >
                            <NotebookPen className="h-4 w-4 mr-2" />
                            <div>
                              <div>
                                {new Date(
                                  assessment.assessment_date
                                ).toLocaleDateString('ca-ES')}
                              </div>
                              <div className="text-xs text-gray-500">
                                {assessment.scale_name ||
                                  'Escala no especificada'}
                              </div>
                            </div>
                          </Link>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#00D1B2] text-white">
                            {t(`assessment.results.barem.${assessment.barem_type === 'general' ? 'general' : 
                              assessment.barem_type === 'gent_gran' ? 'elderly_short' :
                              assessment.barem_type === 'discapacitat_intellectual' ? 'intellectual_short' :
                              assessment.barem_type === 'altres_collectius' ? 'others_short' : 'general'}`)}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                              <div
                                className={`h-2.5 rounded-full ${completenessPercentage === 100 ? 'bg-green-500' : 'bg-amber-500'}`}
                                style={{ width: `${completenessPercentage}%` }}
                              ></div>
                            </div>
                            <span className="text-xs text-gray-500">
                              {completenessPercentage}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 hidden md:table-cell">
                          {totalScores?.qol_index || '-'}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 hidden md:table-cell">
                          {totalScores?.percentile === 0 ? '<1' : totalScores?.percentile || '-'}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="sm:hidden text-xs text-gray-500 mb-2 text-left">
                            <div>{t('beneficiaries.detail.completeness')}: {completenessPercentage}%</div>
                            <div>{t('beneficiaries.detail.qol_index_short')}: {totalScores?.qol_index || '-'}</div>
                            <div>
                              {t('beneficiaries.detail.percentile')}: {totalScores?.percentile === 0 ? '<1' : totalScores?.percentile || '-'}
                            </div>
                          </div>

                          {assessmentToDelete === assessment.id ? (
                            <div className="flex items-center justify-end gap-2 sm:gap-4">
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleDeleteAssessment(assessment.id);
                                }}
                                className="text-red-600 hover:text-red-900 text-xs sm:text-sm"
                              >
                                {t('common.confirm')}
                              </button>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  setAssessmentToDelete(null);
                                }}
                                className="text-gray-500 hover:text-gray-700 text-xs sm:text-sm"
                              >
                                {t('common.cancel')}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                setAssessmentToDelete(assessment.id);
                              }}
                              className="text-gray-400 hover:text-red-600"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {assessments.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 sm:px-6 py-8 text-center text-gray-500"
                      >
                        {t('beneficiaries.detail.no_assessments')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showNotesModal && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto"
          aria-labelledby="modal-title"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              aria-hidden="true"
              onClick={() => setShowNotesModal(false)}
            ></div>

            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>

            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-0 sm:text-left">
                  <h3
                    className="text-lg leading-6 font-medium text-gray-900"
                    id="modal-title"
                  >
                    {t('beneficiaries.detail.edit_notes')}
                  </h3>
                  <div className="mt-4">
                    <textarea
                      rows={4}
                      className="shadow-sm block w-full focus:ring-blue-500 focus:border-blue-500 sm:text-sm border border-gray-300 rounded-md"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleSaveNotes}
                >
                  {t('common.save')}
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
                  onClick={() => setShowNotesModal(false)}
                >
                  {t('common.cancel')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {beneficiary.notes && (
        <div className="mt-8 bg-yellow-50 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0 mt-1">
              <FileText className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3 flex-grow">
              <h3 className="text-sm font-medium text-yellow-800">{t('beneficiaries.detail.notes')}</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>{beneficiary.notes}</p>
              </div>
            </div>
            <div className="flex-shrink-0">
              <button
                onClick={() => {
                  setIsEditingNotes(true);
                  setShowNotesModal(true);
                }}
                className="p-1 text-yellow-600 hover:text-yellow-800 rounded-full hover:bg-yellow-100"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}