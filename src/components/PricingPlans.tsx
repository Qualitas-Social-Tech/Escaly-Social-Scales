import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '../lib/i18n/LanguageContext';
import {
  getPlans,
  createCheckoutSession,
  useSubscription,
  createFreeSubscription,
  isUpgradeAllowed,
} from '../lib/stripe';
import { supabase } from '../lib/supabase';
import type { Plan } from '../lib/stripe';
import { Navigate } from 'react-router-dom';

// Helper function to check if a plan is the free plan
const isFreePlanName = (planName: string) => {
  return planName === 'pricing.plans.free.name';
};

export function PricingPlans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, language } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [userLoading, setUserLoading] = useState(true);
  const { subscription, loading: subscriptionLoading } = useSubscription();

  useEffect(() => {
    loadPlans();
    checkUser();
  }, []);

  const checkUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUser(user);
    setUserLoading(false);
  };

  const loadPlans = async () => {
    try {
      const plans = await getPlans();
      if (!plans.length) {
        setError(t('pricing.errors.no_plans'));
        return;
      }
      
      // Sort plans to ensure Free plan comes first, followed by others sorted by price
      const sortedPlans = [...plans].sort((a, b) => {
        if (a.name === 'Free') return -1;
        if (b.name === 'Free') return 1;
        return a.price - b.price;
      });
      
      setPlans(sortedPlans);
    } catch (err: unknown) {
      const error = err as Error;
      console.error('Error loading plans:', {
        error,
        message: error.message,
      });
      setError(t('pricing.errors.loading_error').replace('{{error}}', error.message || t('common.unknown_error')));
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (priceId: string, planName?: string) => {
    try {
      setError(null);
      // Handle Free plan separately
      if (planName && isFreePlanName(planName)) {
        const { data: userData } = await supabase.auth.getUser();
        if (!userData?.user?.id) {
          window.location.href = '/?login=true';
          return;
        }
        await createFreeSubscription(userData.user.id);
        window.location.reload();
        return;
      }
      await createCheckoutSession(priceId, language);
    } catch (err) {
      console.error('Error processing subscription:', err);
      setError(t('pricing.errors.processing_error'));
    }
  };

  // Show spinner while user state is loading
  if (userLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('common.loading')}</div>
      </div>
    );
  }

  // Auth guard: if user is not authenticated, redirect to landing page
  // if (!user) {
  //   return <Navigate to="/" replace />;
  // }

  // Guard: only redirect if subscription is a valid object and active
  const isReturningFromStripe = new URLSearchParams(window.location.search).get('success') === 'true';
  const hasActiveSubscription = subscription &&
    typeof subscription === 'object' &&
    (subscription.status === 'active' || (subscription.status === 'incomplete' && isReturningFromStripe)) &&
    new Date(subscription.current_period_end) > new Date() &&
    (!subscription.cancel_at_period_end || new Date(subscription.current_period_end) > new Date());

  if (hasActiveSubscription) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading || subscriptionLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('pricing.loading_plans')}</div>
      </div>
    );
  }

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {subscription && (
          <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-blue-900 flex items-center gap-2">
                  {t('pricing.current_plan')}:{' '}
                  {plans.find(p => p.stripe_price_id === subscription.plans.stripe_price_id) 
                    ? (() => {
                        const planIndex = plans.findIndex(p => p.stripe_price_id === subscription.plans.stripe_price_id);
                        if (planIndex === 0) return t('pricing.plans.free.name');
                        if (planIndex === 1) return t('pricing.plans.basic.name');
                        if (planIndex === 2) return t('pricing.plans.professional.name');
                        return t('pricing.plans.enterprise.name');
                      })()
                    : t('pricing.current_subscription') // Fallback
                  }
                </h3>
                <p className="mt-1 text-sm text-blue-700">
                  {t('pricing.valid_until')}{' '}
                  {new Date(subscription.current_period_end).toLocaleDateString(
                    'ca-ES'
                  )}
                </p>
              </div>
              <button
                onClick={() => {
                  if (isFreePlanName(subscription.plans.name)) return;
                  handleSubscribe(subscription.plans.stripe_price_id);
                }}
                disabled={isFreePlanName(subscription.plans.name)}
                className={`px-4 py-2 text-sm font-medium text-blue-700 bg-white border border-blue-300 rounded-md ${isFreePlanName(subscription.plans.name) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-50'}`}
              >
                {isFreePlanName(subscription.plans.name)
                  ? t('profile.subscription.no_stripe_for_free')
                  : t('pricing.manage_subscription')}
              </button>
            </div>
          </div>
        )}

        {plans.length === 0 && (
          <div className="text-center text-gray-500">
            {t('pricing.errors.no_plans')}
          </div>
        )}
        <div className="text-center">
          <h2 className="text-base font-semibold uppercase tracking-wider text-primary">
            {t('pricing.title')}
          </h2>
          <p className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl">
            {t('pricing.subtitle')}
          </p>
          <p className="mt-3 text-xl text-gray-600 sm:mt-4">
            {t('pricing.description')}
          </p>
        </div>

        {error && (
          <div className="mt-8 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">{error}</h3>
              </div>
            </div>
          </div>
        )}

        <div className="mt-12 space-y-4 sm:mt-16 sm:grid sm:grid-cols-4 sm:gap-6 sm:space-y-0 lg:mx-auto lg:max-w-4xl xl:mx-0 xl:max-w-none">
          {plans.map((plan, index) => {
            const isCurrentPlan =
              subscription?.plans?.stripe_price_id === plan.stripe_price_id;
            const isFreePlan = isFreePlanName(plan.name);
            const isEnterprisePlan = plan.name === 'Enterprise' || plan.name === 'pricing.plans.enterprise.name';
            
            // Check if upgrade is allowed (only if user has an active subscription)
            const currentPlan = subscription?.plans;
            const upgradeAllowed = !currentPlan || isUpgradeAllowed(currentPlan, plan);

            // Hardcode plan names and descriptions based on index position since we sorted Free to be first
            let planNameKey = 'pricing.plans.enterprise.name';
            let planDescKey = 'pricing.plans.enterprise.description';
            
            if (index === 0) {
              planNameKey = 'pricing.plans.free.name';
              planDescKey = 'pricing.plans.free.description';
            } else if (index === 1) {
              planNameKey = 'pricing.plans.basic.name';
              planDescKey = 'pricing.plans.basic.description';
            } else if (index === 2) {
              planNameKey = 'pricing.plans.professional.name';
              planDescKey = 'pricing.plans.professional.description';
            }

            return (
              <div
                key={plan.id}
                className="divide-y divide-gray-200 rounded-lg border border-gray-200 shadow-lg bg-white hover:scale-105 transition-transform duration-200"
              >
                <div className="p-6">
                  <h2 className="text-lg font-medium leading-6 text-gray-900 capitalize">
                    {t(planNameKey)}
                  </h2>
                  <p className="mt-4 text-sm text-gray-500">
                    {t(planDescKey)}
                  </p>
                  <p className="mt-8">
                    {isEnterprisePlan ? (
                      <span className="text-4xl font-bold text-gray-900">
                        {t('pricing.contact_us')}
                      </span>
                    ) : (
                      <>
                        <span className="text-4xl font-bold text-gray-900">
                          {isFreePlan ? t('pricing.free') : `€${plan.price}`}
                        </span>
                        {!isFreePlan && (
                          <span className="text-base font-medium text-gray-500">
                            {t('pricing.month')}
                          </span>
                        )}
                      </>
                    )}
                  </p>
                  <p>
                    {(planNameKey === 'pricing.plans.basic.name' || planNameKey === 'pricing.plans.professional.name') ? (
                      <span className="text-xs text-gray-500">{t('pricing.vat_not_included')}</span>
                    ) : (
                      <span className="text-xs invisible">placeholder</span>
                    )}
                  </p>
                  {isCurrentPlan ? (
                    <button
                      disabled
                      className="mt-8 block w-full rounded-md px-4 py-2 text-center text-sm font-semibold text-white bg-green-600 cursor-not-allowed"
                    >
                      {t('pricing.current_plan')}
                    </button>
                  ) : plan.status === 'coming_soon' ? (
                    <div className="mt-8 block w-full rounded-md px-4 py-2 text-center text-sm font-semibold text-primary bg-gray-100">
                      {t('pricing.coming_soon')}
                    </div>
                  ) : !upgradeAllowed ? (
                    <button
                      disabled
                      className="mt-8 block w-full rounded-md px-4 py-2 text-center text-sm font-semibold text-gray-500 bg-gray-300 cursor-not-allowed"
                      title={t('pricing.downgrade_not_allowed') || 'Downgrades are not allowed'}
                    >
                      {t('pricing.select')}
                    </button>
                  ) : user ? (
                    <button
                      onClick={() => handleSubscribe(plan.stripe_price_id, plan.name)}
                      className="mt-8 block w-full rounded-md px-4 py-2 text-center text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    >
                      {t('pricing.change_to_plan')}
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        localStorage.setItem('pendingPlanId', plan.stripe_price_id);
                        localStorage.setItem('pendingPlanName', plan.name);
                        window.location.href = '/?login=true';
                      }}
                      className="mt-8 block w-full rounded-md px-4 py-2 text-center text-sm font-semibold text-white bg-gradient-to-r from-gradient-start to-gradient-end opacity-70"
                    >
                      {t('pricing.start_with_plan')}
                    </button>
                  )}
                </div>
                <div className="px-6 pt-6 pb-8">
                  <h3 className="text-sm font-medium text-gray-900">
                    {t('pricing.features.title')}
                  </h3>
                  <ul className="mt-6 space-y-4">
                    <li className="flex space-x-3">
                      {plan.features.max_beneficiaries > 0 ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {plan.features.max_beneficiaries === 999999
                          ? t('pricing.features.unlimited_beneficiaries')
                          : t('pricing.features.beneficiaries').replace(
                              '{{max}}',
                              plan.features.max_beneficiaries.toString()
                            )}
                      </span>
                    </li>
                    <li className="flex space-x-3">
                      {plan.features.max_professionals > 0 ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {plan.features.max_professionals === 999999
                          ? t('pricing.features.unlimited_professionals')
                          : t('pricing.features.professionals').replace(
                              '{{max}}',
                              plan.features.max_professionals.toString()
                            )}
                      </span>
                    </li>
                    <li className="flex space-x-3">
                      {plan.features.max_scales > 0 ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {plan.features.max_scales === 999999
                          ? t('pricing.features.all_scales')
                          : t('pricing.features.one_scale')}
                      </span>
                    </li>
                    <li className="flex space-x-3">
                      {plan.features.tracking_graphics ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {t('pricing.features.tracking')}
                      </span>
                    </li>
                    <li className="flex space-x-3">
                      {plan.features.audit_logs ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {t('pricing.features.audit_logs')}
                      </span>
                    </li>
                    <li className="flex space-x-3">
                      {plan.features.export_pdf ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {t('pricing.features.pdf_export')}
                      </span>
                    </li>
                   <li className="flex space-x-3">
                     {plan.features.export_excel ? (
                       <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                     ) : (
                       <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                     )}
                     <span className="text-sm text-gray-500">
                       {t('pricing.features.excel_export')}
                     </span>
                   </li>
                    <li className="flex space-x-3">
                      {plan.features.api_access ? (
                        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                      )}
                      <span className="text-sm text-gray-500">
                        {t('pricing.features.api_access')}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
