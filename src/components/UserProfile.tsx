import React, { useState, useEffect, useRef } from 'react';
import { User, ChevronDown, LogOut, CreditCard } from 'lucide-react';
import { useSubscription, getPlans, createPortalSession, isFreePlan } from '../lib/stripe';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { PricingModal } from './PricingModal';
import { signOut } from '../lib/auth';
import { useNavigate, Link } from 'react-router-dom';
import type { Plan } from '../lib/stripe';
import { PersonalInfoModal } from './PersonalInfoModal';
import { getUserOrganizationContext } from '../lib/organization';

interface SubscriptionFeature {
  feature: string;
  limit: number;
}

export function UserProfile() {
  const navigate = useNavigate();
  const { subscription, loading } = useSubscription();
  const { language, setLanguage, t } = useLanguage();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [currentBeneficiaries, setCurrentBeneficiaries] = useState<number>(0);
  const [isOpen, setIsOpen] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isManagingSubscription, setIsManagingSubscription] = useState(false);
  const [showPersonalInfoModal, setShowPersonalInfoModal] = useState(false);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        isOpen &&
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const loadPlans = async () => {
    try {
      setError(null);
      const availablePlans = await getPlans();

      if (!availablePlans || availablePlans.length === 0) {
        console.error('No plans returned from getPlans()');
        setError(
          t('profile.errors.no_plans_available')
        );
        return;
      }

      setPlans(availablePlans);
      setShowPricingModal(true);
    } catch (err) {
      console.error('Error loading plans:', err);
      setError(t('profile.errors.loading_plans'));
    }
  };

  const handleManageSubscription = async () => {
    try {
      setIsManagingSubscription(true);
      setError(null);

      await createPortalSession(language);
    } catch (err: unknown) {
      console.error('Error creating portal session:', err);
      const error = err as Error;
      setError(error.message || t('profile.subscription.error'));
      setIsManagingSubscription(false);
    }
  };

  React.useEffect(() => {
    const fetchUserData = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        setUserEmail(user.email || null);

        try {
          // Get organization context first
          const orgContext = await getUserOrganizationContext(user.id);
          
          let query = supabase
            .from('beneficiaries')
            .select('*', { count: 'exact', head: true });

          // If user is part of an organization, count organization beneficiaries
          // If user is not part of an organization, count user's own beneficiaries
          if (orgContext.organization) {
            query = query.eq('organization_id', orgContext.organization.id);
          } else {
            query = query.eq('user_id', user.id);
          }

          const { count } = await query;

          setCurrentBeneficiaries(count || 0);
        } catch (err) {
          console.error('Error loading beneficiaries count:', err);
        }
      } catch (err) {
        console.error('Error loading user:', err);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/');
      window.location.reload();
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  const getFeatureLimit = (featureName: string): number => {
    if (!subscription?.features) return 0;
    const feature = subscription.features.find(
      (f: SubscriptionFeature) => f.feature === featureName
    );
    return feature ? feature.limit : 0;
  };

  if (loading) return null;

  return (
    <>
      <div className="relative z-50">
        <button
          ref={buttonRef}
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100"
        >
          <div className="relative h-8 w-8 bg-gradient-to-r from-gradient-start to-gradient-end rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-white" />
          </div>
          <ChevronDown
            className={`h-4 w-4 text-gray-600 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isOpen && (
          <div
            ref={dropdownRef}
            className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 z-50"
          >
            <div className="p-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {t('profile.title')}
              </h3>
              <div className="mt-2 space-y-3">
                <div>
                  <div className="text-xs text-gray-500">
                    {t('profile.email')}
                  </div>
                  <div className="text-sm text-gray-900">{userEmail}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">
                    {t('profile.current_plan')}
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      {subscription?.plans?.name ? (
                        <>
                          <span className="text-sm font-medium text-gray-900 capitalize">
                            {t(`${subscription.plans.name.toLowerCase()}`)}
                          </span>
                          {subscription.inherited && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                              {t('profile.subscription.inherited')}
                            </span>
                          )}
                          {subscription.current_period_end && (
                            <span className="text-xs text-gray-500">
                              {t('profile.plan_valid_until').replace('{date}', new Date(subscription.current_period_end).toLocaleDateString(language === 'ca' ? 'ca-ES' : language === 'es' ? 'es-ES' : 'en-GB'))}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-sm font-medium text-red-600">
                            {t('pricing.plans.noplans.name')}
                          </span>
                          <Link
                            to="/pricing"
                            className="text-xs px-2 py-1 bg-primary text-white rounded-md hover:bg-primary-dark"
                          >
                            {t('profile.select_plan')}
                          </Link>
                        </>
                      )}
                    </div>
                    {subscription?.plans?.name && (
                      <div className="flex items-center gap-2 mt-1">
                        {subscription.status === 'active' ? (
                          <>
                            {subscription.inherited ? (
                              <span className="text-xs text-gray-500">
                                {t('profile.subscription.managed_by_admin')}
                              </span>
                            ) : (
                              <>
                                <button
                                  onClick={() => {
                                    if (isFreePlan(subscription.plans)) {
                                      setError(t('profile.subscription.no_stripe_for_free'));
                                      return;
                                    }
                                    handleManageSubscription();
                                  }}
                                  disabled={isManagingSubscription || isFreePlan(subscription.plans)}
                                  className={`text-xs text-primary hover:text-primary-dark flex items-center gap-1 ${isFreePlan(subscription.plans) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                  <CreditCard className="h-3 w-3" />
                                  {isManagingSubscription ? (
                                    <span className="flex items-center gap-1">
                                      <svg
                                        className="animate-spin h-3 w-3 text-primary"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                      >
                                        <circle
                                          className="opacity-25"
                                          cx="12"
                                          cy="12"
                                          r="10"
                                          stroke="currentColor"
                                          strokeWidth="4"
                                        ></circle>
                                        <path
                                          className="opacity-75"
                                          fill="currentColor"
                                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        ></path>
                                      </svg>
                                      {t('profile.subscription.managing')}
                                    </span>
                                  ) : (
                                    isFreePlan(subscription.plans)
                                      ? t('profile.subscription.no_stripe_for_free')
                                      : t('profile.subscription.manage')
                                  )}
                                </button>
                                <span className="text-gray-300">|</span>
                                <button
                                  onClick={loadPlans}
                                  className="text-xs text-primary hover:text-primary-dark"
                                >
                                  {t('profile.change_plan')}
                                </button>
                              </>
                            )}
                          </>
                        ) : (
                          <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full">
                            {t('profile.subscription.inactive')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {subscription && subscription.status === 'active' && (
                  <>
                    <div>
                      <div className="text-xs text-gray-500">
                        {t('profile.available_beneficiaries')}
                      </div>
                      <div className="text-sm text-gray-900">
                        {currentBeneficiaries} {t('profile.of')}{' '}
                        {getFeatureLimit('max_beneficiaries') || 20}{' '}
                        {t('profile.used')}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">
                        {t('profile.available_scales')}
                      </div>
                      <div className="text-sm text-gray-900">
                        {getFeatureLimit('max_scales') === 999999
                          ? t('profile.all_scales')
                          : `${getFeatureLimit('max_scales') || 1} ${t(
                              'profile.scales'
                            )}`}
                      </div>
                    </div>
                  </>
                )}
                <div>
                  <div className="text-xs text-gray-500">
                    {t('profile.language')}
                  </div>
                  <div className="mt-1">
                    <select
                      value={language}
                      onChange={(e) =>
                        setLanguage(e.target.value as 'ca' | 'es' | 'en')
                      }
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                    >
                      <option value="ca">Català</option>
                      <option value="es">Castellano</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowPersonalInfoModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full mt-2 px-4 py-2 text-sm text-primary border border-primary rounded-md hover:bg-primary hover:text-white transition"
                >
                  {t('profile.edit_personal_info_button')}
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="p-2">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
              >
                <LogOut className="h-4 w-4" />
                {t('auth.logout')}
              </button>
            </div>
          </div>
        )}

        <PricingModal
          isOpen={showPricingModal}
          onClose={() => setShowPricingModal(false)}
          currentPlan={subscription && { ...subscription.plans, current_period_end: subscription.current_period_end }}
          plans={plans}
        />

        <PersonalInfoModal
          isOpen={showPersonalInfoModal}
          onClose={() => setShowPersonalInfoModal(false)}
        />
      </div>
    </>
  );
}
