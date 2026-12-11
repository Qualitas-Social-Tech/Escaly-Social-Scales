import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Users,
  Scale,
  BarChart2,
  LayoutDashboard,
  Heart,
  Calendar,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Percent,
  Notebook,
  NotebookPen,
  Minus,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSubscription } from '../lib/stripe';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { getUserOrganizationContext } from '../lib/organization';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { SubscriptionBanner } from './SubscriptionBanner';
import { PaymentFailureNotification } from './PaymentFailureNotification';

interface DashboardStats {
  totalBeneficiaries: number;
  totalAssessments: number;
  avgAge: number;
  avgQualityOfLife: number;
  avgPercentile: number;
  qualityOfLifeTrend: 'up' | 'down' | 'stable';
  dimensionAverages: {
    dimension: string;
    average: number;
  }[];
  assessmentsByMonth: {
    month: string;
    count: number;
  }[];
  recentAssessments: {
    id: string;
    beneficiary_id: string;
    assessment_date: string;
    beneficiary_name: string;
    total_score?: number;
    scale_name?: string;
    completeness_percentage?: number;
  }[];
}

function Dashboard() {
  const [showProcessingScreen, setShowProcessingScreen] = useState(false);
  const [processingState, setProcessingState] = useState<'processing' | 'success' | 'error'>('processing');
  
  // Check for Stripe success IMMEDIATELY before useSubscription hook runs
  const [isReturningFromStripe] = useState(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const hasSuccess = queryParams.get('success') === 'true';
    
    if (hasSuccess) {
      return true;
    }
    return false;
  });

  const { subscription, isPollingAfterStripe, subscriptionStatus } = useSubscription();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const [stats, setStats] = useState<DashboardStats>({
    totalBeneficiaries: 0,
    totalAssessments: 0,
    avgAge: 0,
    avgQualityOfLife: 0,
    avgPercentile: 0,
    qualityOfLifeTrend: 'stable',
    dimensionAverages: [],
    assessmentsByMonth: [],
    recentAssessments: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  // Set processing screen when returning from Stripe
  useEffect(() => {
    if (isReturningFromStripe) {
      setShowProcessingScreen(true);
      setProcessingState('processing');
      setIsLoading(false); // Don't show loading screen when processing screen should be shown
    }
  }, [isReturningFromStripe]);

  useEffect(() => {
    // Handle subscription status changes when processing screen is active
    if (showProcessingScreen && subscription) {
      if (subscription.status === 'active') {
        setTimeout(() => {
          setProcessingState('success');
        }, 500);
      } else if (subscription.status === 'incomplete') {
        setProcessingState('processing');
      } else {
        setProcessingState('processing');
      }
    }
  }, [showProcessingScreen, subscription]);

  useEffect(() => {
    // Add timeout for processing state - if it takes too long, show error
    if (showProcessingScreen && processingState === 'processing') {
      const timeout = setTimeout(() => {
        setProcessingState('error');
      }, 90000); // 90 seconds timeout

      return () => clearTimeout(timeout);
    }
  }, [showProcessingScreen, processingState]);

  useEffect(() => {
    // Load dashboard data if user has an active subscription OR past_due subscription with grace period access
    const isReturningFromStripe = new URLSearchParams(window.location.search).get('success') === 'true';
    const hasGracePeriodAccess = subscription && 
      subscription.status === 'past_due' && 
      new Date(subscription.current_period_end) > new Date();
    
    if (subscription && (
      subscription.status === 'active' || 
      (subscription.status === 'incomplete' && isReturningFromStripe) ||
      hasGracePeriodAccess
    )) {
      loadDashboardStats();
    } else if (subscription && subscription.status === 'past_due' && !hasGracePeriodAccess) {
      // Past due without grace period - stop loading but don't load data
      setIsLoading(false);
    } else if (subscription && !['active', 'incomplete', 'past_due'].includes(subscription.status)) {
      // Other inactive statuses - stop loading
      setIsLoading(false);
    }
  }, [subscription]);

  // Add a new effect that reloads dashboard stats when language changes
  useEffect(() => {
    const isReturningFromStripe = new URLSearchParams(window.location.search).get('success') === 'true';
    const hasGracePeriodAccess = subscription && 
      subscription.status === 'past_due' && 
      new Date(subscription.current_period_end) > new Date();
    
    if (subscription && (
      subscription.status === 'active' || 
      (subscription.status === 'incomplete' && isReturningFromStripe) ||
      hasGracePeriodAccess
    )) {
      loadDashboardStats();
    }
  }, [language]);

  const loadDashboardStats = async () => {
    setIsLoading(true);
    try {
      const user = await supabase.auth.getUser();
      if (!user.data.user) return;

      // Get organization context first
      const orgContext = await getUserOrganizationContext(user.data.user.id);
      
      // Get dimensions from database
      const { data: dimensions } = await supabase
        .from('scale_dimensions')
        .select('id, name, code')
        .order('order');

      // Build queries based on organization context
      let beneficiariesQuery = supabase
        .from('beneficiaries')
        .select('*', { count: 'exact', head: true });
      
      let assessmentsQuery = supabase
        .from('assessments')
        .select('*', { count: 'exact', head: true });

      let beneficiariesDataQuery = supabase
        .from('beneficiaries')
        .select('birth_date');

      // If user is part of an organization, filter by organization_id
      // If user is not part of an organization, filter by user_id (for individual users)
      if (orgContext.organization) {
        beneficiariesQuery = beneficiariesQuery.eq('organization_id', orgContext.organization.id);
        assessmentsQuery = assessmentsQuery.eq('organization_id', orgContext.organization.id);
        beneficiariesDataQuery = beneficiariesDataQuery.eq('organization_id', orgContext.organization.id);
      } else {
        beneficiariesQuery = beneficiariesQuery.eq('user_id', user.data.user.id);
        assessmentsQuery = assessmentsQuery.eq('user_id', user.data.user.id);
        beneficiariesDataQuery = beneficiariesDataQuery.eq('user_id', user.data.user.id);
      }

      // Get total beneficiaries
      const { count: beneficiaryCount } = await beneficiariesQuery;

      // Get total assessments
      const { count: assessmentCount } = await assessmentsQuery;

      // Get average age
      const { data: beneficiaries } = await beneficiariesDataQuery;

      // Calculate average age with more precise rounding
      let avgAge = 0;
      if (beneficiaries && beneficiaries.length > 0) {
        const totalAge = beneficiaries.reduce((sum, b) => {
          if (!b.birth_date) return sum;
          // Calculate exact age in years with decimal precision
          let age =
            (new Date().getTime() - new Date(b.birth_date).getTime()) /
            (365.25 * 24 * 60 * 60 * 1000);

          
          return sum + age;
        }, 0);
        
        // Calculate average without rounding yet
        const exactAverage = totalAge / beneficiaries.length;
        
        // Use Math.floor instead of Math.round to match the behavior in BeneficiaryList
        avgAge = Math.floor(exactAverage);
      }

      // Get dimension averages - only from complete assessments
      let scoresQuery = supabase
        .from('assessment_scores')
        .select(
          'dimension, standard_score, created_at, assessments!inner(completeness_percentage, beneficiary_id, assessment_date, organization_id, user_id), qol_index, percentile'
        )
        .eq('assessments.completeness_percentage', 100);

      // Filter scores by organization or user
      if (orgContext.organization) {
        scoresQuery = scoresQuery.eq('assessments.organization_id', orgContext.organization.id);
      } else {
        scoresQuery = scoresQuery.eq('assessments.user_id', user.data.user.id);
      }

      const { data: scores } = await scoresQuery;

      if (!Array.isArray(scores)) {
        // console.error('Error fetching scores:', scores);
        setIsLoading(false);
        return;
      }

      const dimensionAverages = scores?.reduce((acc, score) => {
        // Skip total dimension
        if (score.dimension === 'total') return acc;

        // Find the dimension in our dimensions list
        const dimension = dimensions?.find((d) => d.id === score.dimension);
        if (!dimension) return acc;

        if (!acc[dimension.name]) {
          acc[dimension.name] = {
            sum: 0,
            count: 0,
            name: dimension.name,
          };
        }
        acc[dimension.name].sum += score.standard_score;
        acc[dimension.name].count++;
        return acc;
      }, {} as Record<string, { sum: number; count: number; name: string }>);

      // Calculate quality of life trend
      const trendScores = Array.isArray(scores)
        ? scores
            .filter(
              (s) =>
                s.dimension === 'total' &&
                s.assessments &&
                typeof s.assessments === 'object' &&
                'assessment_date' in s.assessments
            )
            .sort(
              (a, b) =>
                new Date((b.assessments as any).assessment_date).getTime() -
                new Date((a.assessments as any).assessment_date).getTime()
            )
            .slice(0, 2)
            .map((s) => s.qol_index)
        : [];

      // Calculate average quality of life index from total scores
      const avgQolIndex = Array.isArray(scores)
        ? scores
            .filter(
              (s) =>
                s.dimension === 'total' &&
                s.qol_index &&
                s.assessments &&
                typeof s.assessments === 'object' &&
                'assessment_date' in s.assessments
            )
            .sort(
              (a, b) =>
                new Date((b.assessments as any).assessment_date).getTime() -
                new Date((a.assessments as any).assessment_date).getTime() ||
                new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
            )
        : [];

      // Group by beneficiary_id and take only the most recent assessment for each
      const beneficiaryLatestScores: Record<string, {score: number, beneficiaryId: string}> = {};

      avgQolIndex?.forEach(score => {
        if (!score.assessments || typeof score.assessments !== 'object' || !('beneficiary_id' in score.assessments)) {
          return;
        }
        const beneficiaryId = (score.assessments as any).beneficiary_id;
        if (!beneficiaryLatestScores.hasOwnProperty(beneficiaryId)) {
          beneficiaryLatestScores[beneficiaryId] = {
            score: score.qol_index || 0,
            beneficiaryId
          };
        }
      });

      // Calculate average percentile from total scores
      const percentileScores = Array.isArray(scores)
        ? scores
            .filter(
              (s) =>
                s.dimension === 'total' &&
                s.percentile !== undefined &&
                s.assessments &&
                typeof s.assessments === 'object' &&
                'assessment_date' in s.assessments
            )
            .sort(
              (a, b) =>
                new Date((b.assessments as any).assessment_date).getTime() -
                new Date((a.assessments as any).assessment_date).getTime() ||
                new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
            )
        : [];

      const beneficiaryLatestPercentiles: Record<string, {percentile: number, beneficiaryId: string}> = {};

      percentileScores?.forEach(score => {
        if (!score.assessments || typeof score.assessments !== 'object' || !('beneficiary_id' in score.assessments)) {
          return;
        }
        const beneficiaryId = (score.assessments as any).beneficiary_id;
        if (!beneficiaryLatestPercentiles.hasOwnProperty(beneficiaryId)) {
          beneficiaryLatestPercentiles[beneficiaryId] = {
            percentile: score.percentile || 0,
            beneficiaryId
          };
        }
      });

      // Get assessments by month (only completed ones)
      let monthlyAssessmentsQuery = supabase
        .from('assessments')
        .select('assessment_date')
        .eq('completeness_percentage', 100)
        .order('assessment_date', { ascending: true });

      // Filter monthly assessments by organization or user
      if (orgContext.organization) {
        monthlyAssessmentsQuery = monthlyAssessmentsQuery.eq('organization_id', orgContext.organization.id);
      } else {
        monthlyAssessmentsQuery = monthlyAssessmentsQuery.eq('user_id', user.data.user.id);
      }

      const { data: monthlyAssessments } = await monthlyAssessmentsQuery;

      if (!Array.isArray(monthlyAssessments)) {
        // console.error('Error fetching monthly assessments:', monthlyAssessments);
        setIsLoading(false);
        return;
      }

      const assessmentsByMonth = Array.isArray(monthlyAssessments)
        ? monthlyAssessments.reduce(
            (acc, assessment) => {
              if (!assessment || typeof assessment !== 'object' || !('assessment_date' in assessment)) return acc;
              const month = new Date((assessment as any).assessment_date).toLocaleString(
                language || 'ca-ES',
                { month: 'long', year: 'numeric' }
              );
              acc[month] = (acc[month] || 0) + 1;
              return acc;
            },
            {} as Record<string, number>
          )
        : {};

      // Get recent assessments
      let recentAssessmentsQuery = supabase
        .from('assessments')
        .select(
         `id, assessment_date, beneficiary_id, scale_id, completeness_percentage, created_at, organization_id, user_id,
          beneficiaries!inner(name), scales!inner(name), 
          assessment_scores(dimension, qol_index, percentile, standard_score)`
        )
        .order('created_at', { ascending: false })
        .limit(5);

      // Filter recent assessments by organization or user
      if (orgContext.organization) {
        recentAssessmentsQuery = recentAssessmentsQuery.eq('organization_id', orgContext.organization.id);
      } else {
        recentAssessmentsQuery = recentAssessmentsQuery.eq('user_id', user.data.user.id);
      }

      const { data: recentAssessments } = await recentAssessmentsQuery;

      if (!Array.isArray(recentAssessments)) {
        // console.error('Error fetching recent assessments:', recentAssessments);
        setIsLoading(false);
        return;
      }

      const processedAssessments = Array.isArray(recentAssessments)
        ? recentAssessments.map((assessment) => {
            if (!assessment || typeof assessment !== 'object' || !('assessment_scores' in assessment) || !Array.isArray((assessment as any).assessment_scores)) return null;
            const totalScore = ((assessment as any).assessment_scores as any[]).find((s: any) => s.dimension === 'total');
            if (!('id' in assessment) || !('beneficiary_id' in assessment) || !('assessment_date' in assessment)) return null;
            return {
              id: (assessment as any).id,
              beneficiary_id: (assessment as any).beneficiary_id,
              assessment_date: (assessment as any).assessment_date,
              beneficiary_name: (assessment as any).beneficiaries?.name || '',
              total_score: totalScore?.qol_index || 0,
              scale_name: (assessment as any).scales?.name || 'Escala desconeguda',
              completeness_percentage: (assessment as any).completeness_percentage,
            };
          }).filter((a): a is {
            id: string;
            beneficiary_id: string;
            assessment_date: string;
            beneficiary_name: string;
            total_score: number;
            scale_name: string;
            completeness_percentage: number;
          } => a !== null)
        : [];

      // Calculate the average from the most recent scores
      const scoreValues = Object.values(beneficiaryLatestScores).map(item => item.score);
      let sum = 0;
      scoreValues.forEach(score => {
        sum += score;
      });
      const finalAvgQolIndex = scoreValues.length > 0 
        ? Math.round(sum / scoreValues.length)
        : 0;

      // Calculate the average from the most recent percentiles
      const percentileValues = Object.values(beneficiaryLatestPercentiles).map(item => item.percentile);
      let percentileSum = 0;
      percentileValues.forEach(percentile => {
        percentileSum += percentile;
      });
      const finalAvgPercentile = percentileValues.length > 0
        ? Math.round(percentileSum / percentileValues.length)
        : 0;

      const trend =
        trendScores?.length && trendScores.length >= 2
          ? trendScores[0]! > trendScores[1]!
            ? 'up'
            : trendScores[0]! < trendScores[1]!
            ? 'down'
            : 'stable'
          : 'stable';

      setStats({
        totalBeneficiaries: beneficiaryCount || 0,
        totalAssessments: assessmentCount || 0,
        avgAge: Math.round(avgAge || 0),
        avgQualityOfLife: finalAvgQolIndex || 0,
        avgPercentile: finalAvgPercentile || 0,
        qualityOfLifeTrend: trend,
        dimensionAverages: Object.entries(dimensionAverages || {})
          .map(([dimension, { sum, count, name }]) => ({
            dimension: name, // This is the display name
            name: dimension, // This is for the chart
            average: Math.round(sum / count),
          }))
          .sort((a, b) => b.average - a.average),
        assessmentsByMonth: Object.entries(assessmentsByMonth || {}).map(
          ([month, count]) => ({
            month,
            count,
          })
        ),
        recentAssessments: processedAssessments || [],
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessingScreenClose = () => {
    setShowProcessingScreen(false);
    // Clean up URL parameters
    const url = new URL(window.location.href);
    url.searchParams.delete('success');
    url.searchParams.delete('session_id');
    window.history.replaceState({}, document.title, url.pathname + url.search);
    
    // Force a page reload to refresh all subscription state across components
    // This ensures UserProfile, navigation, and all other components get the updated subscription data
    window.location.reload();
  };

  // Show processing notification when subscription is incomplete after Stripe
  const showProcessingNotification = () => {
    const queryParams = new URLSearchParams(window.location.search);
    const isReturningFromStripe = queryParams.get('success') === 'true';
    return isReturningFromStripe && subscription && subscription.status === 'incomplete';
  };

  if (isLoading && !showProcessingScreen) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('dashboard.loading')}</div>
      </div>
    );
  }


  // Show processing screen when returning from Stripe
  if (showProcessingScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-75">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
          {processingState === 'processing' && (
            <>
              <div className="flex justify-center mb-4">
                <svg className="animate-spin h-12 w-12 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {t('subscription.processing_title') || 'Processing Subscription'}
              </h2>
              <p className="text-gray-600">
                {t('subscription.processing_message') || 'Processing your subscription... Please wait.'}
              </p>
            </>
          )}
          
          {processingState === 'success' && (
            <>
              <div className="flex justify-center mb-4">
                <svg className="h-12 w-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {t('subscription.success_title') || 'Subscription Created Successfully'}
              </h2>
              <div className="text-gray-600 mb-6 space-y-2">
                <p>
                  {t('subscription.success_message') || 'Your subscription has been activated successfully!'}
                </p>
                {subscription && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
                    <div className="text-sm">
                      <p className="font-medium text-blue-800">
                        {t('subscription.plan_name') || 'Plan'}: {subscription.plans?.name ? t(subscription.plans.name) : subscription.plan_name ? t(subscription.plan_name) : 'Basic'}
                      </p>
                      {subscription.current_period_end && (
                        <p className="text-blue-700 mt-1">
                          {t('subscription.valid_until') || 'Valid until'}: {new Date(subscription.current_period_end).toLocaleDateString(language || 'ca-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={handleProcessingScreenClose}
                className="w-full bg-primary text-white py-2 px-4 rounded-lg hover:bg-primary-dark transition-colors"
              >
                {t('subscription.success_button') || 'Continue to Dashboard'}
              </button>
            </>
          )}
          
          {processingState === 'error' && (
            <>
              <div className="flex justify-center mb-4">
                <svg className="h-12 w-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {t('subscription.error_title') || 'Subscription Processing Error'}
              </h2>
              <p className="text-gray-600 mb-6">
                {t('subscription.error_message') || 'There was an error processing your subscription. Please try again.'}
              </p>
              <button
                onClick={handleProcessingScreenClose}
                className="w-full bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
              >
                {t('subscription.error_button') || 'Try Again'}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <SubscriptionBanner />
      <PaymentFailureNotification subscription={subscription} />
      {isPollingAfterStripe && subscriptionStatus === 'incomplete' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="animate-spin h-5 w-5 text-yellow-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-800">
                {t('subscription.processing') || 'Processing your payment... This may take a few moments.'}
              </p>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-6">
        {/* Processing notification banner */}
        {showProcessingNotification() && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="animate-spin h-5 w-5 text-yellow-600 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <div>
                <h3 className="text-sm font-medium text-yellow-800">
                  {t('subscription.processing_title') || 'Processing Subscription'}
                </h3>
                <p className="text-sm text-yellow-700 mt-1">
                  {t('subscription.processing_message') || 'Processing your subscription... Please wait.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutDashboard className="h-8 w-8 text-primary" />
            {t('dashboard.title')}
          </h1>
        </div>

        {/* General Stats Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            {t('dashboard.stats.title')}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Total Beneficiaris */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {t('dashboard.stats.total_beneficiaries')}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.totalBeneficiaries}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Avaluacions */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <NotebookPen className="h-6 w-6 text-primary" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {t('dashboard.stats.total_assessments')}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.totalAssessments}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Edat Mitjana */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {t('dashboard.stats.avg_age')}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.avgAge} <span className="text-sm text-gray-500">{t('dashboard.stats.years')}</span>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* GENCAT Stats Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            {t('dashboard.stats.gencat')}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Qualitat de Vida Mitjana */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Heart className="h-6 w-6 text-primary" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {t('dashboard.stats.qol_avg')}
                      </dt>
                      <dd className="flex items-center gap-2">
                        <span className="text-lg font-medium text-gray-900">
                          {stats.totalAssessments > 0
                            ? stats.avgQualityOfLife || '-'
                            : '-'}
                        </span>
                        {stats.totalAssessments > 0 && (
                          <>
                            {stats.qualityOfLifeTrend === 'up' && (
                              <ArrowUp className="h-4 w-4 text-green-500" />
                            )}
                            {stats.qualityOfLifeTrend === 'down' && (
                              <ArrowDown className="h-4 w-4 text-red-500" />
                            )}
                            {stats.qualityOfLifeTrend === 'stable' && (
                              <Minus className="h-4 w-4 text-gray-500" />
                            )}
                          </>
                        )}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Average Percentile */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Percent className="h-6 w-6 text-primary" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {t('dashboard.stats.percentile_avg')}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.totalAssessments > 0
                          ? `${stats.avgPercentile || 0}%`
                          : '-'}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Dimension Averages */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BarChart2 className="h-6 w-6 text-primary" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {t('dashboard.charts.dimension_averages')}
                    </dt>
                  </dl>
                </div>
              </div>
            </div>
            <div className="h-[420px]">
              {stats.dimensionAverages.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.dimensionAverages.map(d => ({ ...d, name: t(`${d.dimension}`) }))}
                    margin={{ top: 15, right: 30, left: 20, bottom: 75 }}
                    maxBarSize={50}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={75}
                      interval={0}
                      tick={{
                        fontSize: 12,
                        width: 150,
                      }}
                    />
                    <YAxis domain={[0, 12]} ticks={[0, 2, 4, 6, 8, 10, 12]} />
                    <Tooltip formatter={(value: any) => [`${value} (${t('dashboard.charts.average')})`, '']} />
                    <Bar dataKey="average" fill="#00D1B2" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">
                    {t('dashboard.stats.no_data')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Monthly Assessments */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {t('dashboard.charts.monthly_assessments')}
                    </dt>
                  </dl>
                </div>
              </div>
            </div>
            <div className="h-[420px]">
              {stats.assessmentsByMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={stats.assessmentsByMonth}
                    margin={{ top: 15, right: 30, left: 20, bottom: 75 }}
                    key={language}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      angle={-45}
                      textAnchor="end"
                      height={75}
                      interval={0}
                      tick={{
                        fontSize: 12,
                        width: 150,
                      }}
                    />
                    <YAxis allowDecimals={false} domain={[0, 'auto']} />
                    <Tooltip formatter={(value: any) => [`${value} ${t('dashboard.charts.count')}`, '']} />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#00D1B2"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">
                    {t('dashboard.stats.no_data')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Assessments */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center gap-2">
              <Notebook className="h-5 w-5 text-primary" />
              {t('dashboard.recent.title')}
            </h3>
          </div>
          <div className="border-t border-gray-200 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {t('dashboard.recent.beneficiary')}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {t('dashboard.recent.date')}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {t('dashboard.recent.scale')}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {t('dashboard.recent.completeness')}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {t('dashboard.recent.qol')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.recentAssessments.map((assessment) => (
                  <tr
                    key={assessment.id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() =>
                      navigate(
                        `/beneficiaries/${assessment.beneficiary_id}/assessments/${assessment.id}`
                      )
                    }
                  >
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-primary">
                      {assessment.beneficiary_name}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(assessment.assessment_date).toLocaleDateString(
                        'ca-ES'
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {assessment.scale_name && (
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-primary bg-opacity-10 text-primary">
                          {assessment.scale_name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-1">
                        <div
                          className={`h-2.5 rounded-full ${assessment.completeness_percentage === 100 ? 'bg-green-500' : 'bg-amber-500'}`}
                          style={{ width: `${assessment.completeness_percentage || 0}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500">
                        {assessment.completeness_percentage || 0}%
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {assessment.completeness_percentage === 100 &&
                      assessment.total_score ? (
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-primary bg-opacity-10 text-primary">
                          {assessment.total_score}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-500">
                          {assessment.completeness_percentage === 100
                            ? t('dashboard.recent.not_available')
                            : t('dashboard.recent.pending')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {stats.recentAssessments.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-5 text-center text-gray-500"
                    >
                      {t('dashboard.recent.no_assessments')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export { Dashboard };