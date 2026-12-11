import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, X } from 'lucide-react';
import { getPlans, createCheckoutSession, createFreeSubscription, isFreePlan, getCurrentSubscription, isUpgradeAllowed } from '../lib/stripe';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import type { Plan } from '../lib/stripe';

interface PlanWithStripeIds {
  stripe_price_id?: string;
  name?: string;
  current_period_end?: number;
}

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: PlanWithStripeIds | null;
  plans?: Plan[];
}

export function PricingModal({
  isOpen,
  onClose,
  currentPlan,
  plans: initialPlans,
}: PricingModalProps) {
  const [plans, setPlans] = useState<Plan[]>(initialPlans || []);
  const [loading, setLoading] = useState(!initialPlans?.length);
  const [error, setError] = useState<string | null>(null);
  const { t, language } = useLanguage();
  const [isPolling, setIsPolling] = useState(false);
  const [pollingMessage, setPollingMessage] = useState<string | null>(null);

  useEffect(() => {
    // Update plans if initialPlans are provided
    if (initialPlans?.length) {
      setPlans(initialPlans);
      setLoading(false);
    }
  }, [initialPlans]);

  useEffect(() => {
    if (isOpen && !plans.length) {
      loadPlans();
      checkUser();
    }
  }, [isOpen]);

  const checkUser = async () => {
    await supabase.auth.getUser();
  };

  const loadPlans = async () => {
    try {
      setLoading(true);
      const plansData = await getPlans();

      if (!plansData.length) {
        setError(t('pricing.errors.no_plans'));
        return;
      }
      setPlans(plansData);
    } catch (err: unknown) {
      const error = err as Error;
      console.error('Error loading plans:', {
        error,
        message: error.message,
      });
      setError(t('pricing.errors.loading_error').replace('{{error}}', error.message || t('common.error')));
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (priceId: string) => {
    try {
      setError(null);
      // Find the plan
      const plan = plans.find((p) => p.stripe_price_id === priceId);
      if (!plan) {
        throw new Error('Plan not found');
      }
      // Check if the plan is available
      if (plan.status === 'coming_soon') {
        setError(t('pricing.errors.plan_not_available'));
        return;
      }
      
      // Check if upgrade is allowed (prevent downgrades)
      const upgradeAllowed = !currentPlan || isUpgradeAllowed(
        currentPlan.stripe_price_id ? { 
          name: currentPlan.name || '', 
          stripe_price_id: currentPlan.stripe_price_id 
        } as any : null, 
        plan
      );
      
      if (!upgradeAllowed) {
        setError(t('pricing.downgrade_not_allowed') || 'Plan downgrades are not allowed');
        return;
      }
      
      // Handle Free plan using the new helper
      if (isFreePlan(plan)) {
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
      console.error('Error creating subscription:', err);
      setError(t('pricing.errors.processing_error'));
    }
  };

  if (isPolling) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
          <div className="text-gray-500 text-lg font-medium">{pollingMessage || t('pricing.updating_subscription') || 'Actualizando suscripción...'}</div>
        </div>
      </div>
    );
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
      <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-7xl sm:p-6">
          {/* Blue info banner for current plan */}
          {currentPlan && currentPlan.name && (
            <div className="mb-4 p-4 rounded-lg bg-blue-50 border border-blue-200 flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-blue-500" />
                <span className="text-blue-900 font-medium">
                  {t('pricing.current_plan')}: {t(currentPlan.name)}
                </span>
              </div>
              {currentPlan.current_period_end && (
                <span className="text-blue-700 text-sm">
                  {t('pricing.valid_until')} {new Date(currentPlan.current_period_end).toLocaleDateString('ca-ES')}
                </span>
              )}
            </div>
          )}
          <div className="absolute right-0 top-0 pr-4 pt-4">
            <button
              type="button"
              className="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              onClick={onClose}
            >
              <span className="sr-only">Tancar</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="sm:flex sm:items-start">
            <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
              <h2 className="text-base font-semibold uppercase tracking-wider text-primary">
                {t('pricing.title')}
              </h2>
              <div className="mt-2">
                <p className="text-sm text-gray-500">
                  {t('pricing.description')}
                </p>
              </div>

              {error && (
                <div className="mt-4 rounded-md bg-red-50 p-4">
                  <div className="flex">
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">
                        {error}
                      </h3>
                    </div>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="text-gray-500">{t('pricing.loading')}</div>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {plans.map((plan) => {
                    const isCurrentPlan =
                      currentPlan?.stripe_price_id === plan.stripe_price_id;
                    const isEnterprisePlan = plan.name === 'Enterprise' || plan.name === 'pricing.plans.enterprise.name';
                    const isPlanComingSoon = plan.status === 'coming_soon';
                    
                    // Check if upgrade is allowed (only if user has an active subscription)
                    const upgradeAllowed = !currentPlan || isUpgradeAllowed(
                      currentPlan.stripe_price_id ? { 
                        name: currentPlan.name || '', 
                        stripe_price_id: currentPlan.stripe_price_id 
                      } as any : null, 
                      plan
                    );

                    return (
                      <div
                        key={plan.id}
                        className="divide-y divide-gray-200 rounded-lg border border-gray-200 shadow-sm bg-white"
                      >
                        <div className="p-6">
                          <h2 className="text-lg font-medium leading-6 text-gray-900 capitalize">
                            {t(plan.name)}
                          </h2>
                          <p className="mt-4 text-sm text-gray-500">
                            {t(plan.description || '')}
                          </p>
                          <p className="mt-8">
                            {isEnterprisePlan ? (
                              <span className="text-4xl font-bold text-gray-900">
                                {t('pricing.contact_us')}
                              </span>
                            ) : (
                              <>
                                <span className="text-4xl font-bold text-gray-900">
                                  €{plan.price}
                                </span>
                                <span className="text-base font-medium text-gray-500">
                                  /mes
                                </span>
                              </>
                            )}
                          </p>
                          <p>
                            {(plan.name === 'pricing.plans.basic.name' || plan.name === 'pricing.plans.professional.name') ? (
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
                          ) : isPlanComingSoon ? (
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
                          ) : (
                            <button
                              onClick={() =>
                                handleSubscribe(plan.stripe_price_id)
                              }
                              className="mt-8 block w-full rounded-md px-4 py-2 text-center text-sm font-semibold text-white bg-gradient-to-r from-gradient-start to-gradient-end"
                            >
                              {isCurrentPlan
                                ? t('pricing.current_plan')
                                : t('pricing.select')}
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
                                  ? t(
                                      'pricing.features.unlimited_beneficiaries'
                                    )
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
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}