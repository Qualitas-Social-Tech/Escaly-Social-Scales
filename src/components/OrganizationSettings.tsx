import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getUserOrganizationContext } from '../lib/organization';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { useSubscription, getPlans, createPortalSession, isFreePlan } from '../lib/stripe';
import { PricingModal } from './PricingModal';
import { CreditCard, Settings, Building2, Mail, Phone, MapPin, Globe } from 'lucide-react';
import type { Plan } from '../lib/stripe';

export default function OrganizationSettings() {
  const { t, language } = useLanguage();
  const { subscription, loading: subscriptionLoading } = useSubscription();
  const [orgInfo, setOrgInfo] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isManagingSubscription, setIsManagingSubscription] = useState(false);

  useEffect(() => {
    async function fetchOrg() {
      setLoading(true);
      setError(null);
      setSuccess(false);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('not_logged_in');
        setLoading(false);
        return;
      }
      try {
        const context = await getUserOrganizationContext(user.id);
        if (!context.organization) {
          setError('no_organization');
          setLoading(false);
          return;
        }
        setOrgInfo(context.organization);
        setIsAdmin(context.role === 'ORGANIZATION_ADMIN');
      } catch (e) {
        setError('load_error');
      } finally {
        setLoading(false);
      }
    }
    fetchOrg();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOrgInfo({ ...orgInfo, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const { error } = await supabase
        .from('organizations')
        .update({
          name: orgInfo.name,
          address: orgInfo.address,
          phone: orgInfo.phone,
          email: orgInfo.email,
          website: orgInfo.website,
          // logo: orgInfo.logo, // logo upload not implemented yet
        })
        .eq('id', orgInfo.id);
      if (error) throw error;
      setSuccess(true);
    } catch (e) {
      setError('save_error');
    } finally {
      setSaving(false);
    }
  };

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

  if (loading) return <div>{t('organization.settings.loading')}</div>;
  if (error) return <div className="text-red-600">{t(`organization.settings.${error}`)}</div>;
  if (!orgInfo) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Main Title */}
      <div className="flex items-center gap-3 mb-6">
        <Settings className="h-8 w-8 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">
          {t('organization.settings.title')}
        </h1>
      </div>

      {/* Subscription Management Section */}
      {isAdmin && subscription && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <CreditCard className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              {t('organization.settings.subscription_management')}
            </h2>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-blue-900 mb-1">
                  {t('profile.current_plan')}
                </h3>
                <div className="text-blue-800">
                  {subscription?.plans?.name ? (
                    <span className="font-medium">
                      {t(`${subscription.plans.name.toLowerCase()}`)}
                    </span>
                  ) : (
                    <span className="text-red-600">
                      {t('pricing.plans.noplans.name')}
                    </span>
                  )}
                </div>
                {subscription.current_period_end && (
                  <p className="text-sm text-blue-700 mt-1">
                    {t('profile.plan_valid_until').replace('{date}', new Date(subscription.current_period_end).toLocaleDateString(language === 'ca' ? 'ca-ES' : language === 'es' ? 'es-ES' : 'en-GB'))}
                  </p>
                )}
              </div>
            </div>
          </div>

          {subscription?.plans?.name && subscription.status === 'active' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3 items-start">
                <div className="flex flex-col">
                  <button
                    onClick={() => {
                      if (isFreePlan(subscription.plans)) {
                        setError(t('profile.subscription.no_stripe_for_free'));
                        return;
                      }
                      handleManageSubscription();
                    }}
                    disabled={isManagingSubscription || isFreePlan(subscription.plans)}
                    className={`inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-lg transition-colors ${
                      isFreePlan(subscription.plans) 
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                        : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" />
                    {isManagingSubscription ? (
                      <span className="flex items-center gap-2">
                        <svg
                          className="animate-spin h-4 w-4"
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
                  {!isFreePlan(subscription.plans) && (
                    <p className="text-xs text-gray-500 mt-1">
                      {t('organization.settings.manage_subscription_help')}
                    </p>
                  )}
                </div>
                
                <button
                  onClick={loadPlans}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors self-start"
                >
                  <Settings className="h-4 w-4" />
                  {t('profile.change_plan')}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
        </div>
      )}

      {/* Organization Information Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center gap-3 mb-6">
          <Building2 className="h-6 w-6 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            {t('organization.settings.organization_information')}
          </h2>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Building2 className="h-4 w-4 text-purple-500" />
                {t('organization.settings.name')}
              </label>
              <input
                type="text"
                name="name"
                value={orgInfo.name || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Mail className="h-4 w-4 text-green-500" />
                {t('organization.settings.email')}
              </label>
              <input
                type="email"
                name="email"
                value={orgInfo.email || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
              <MapPin className="h-4 w-4 text-pink-500" />
              {t('organization.settings.address')}
            </label>
            <input
              type="text"
              name="address"
              value={orgInfo.address || ''}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Phone className="h-4 w-4 text-cyan-500" />
                {t('organization.settings.phone')}
              </label>
              <input
                type="text"
                name="phone"
                value={orgInfo.phone || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                <Globe className="h-4 w-4 text-blue-500" />
                {t('organization.settings.website')}
              </label>
              <input
                type="text"
                name="website"
                value={orgInfo.website || ''}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <button
                type="submit"
                className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                    {t('organization.settings.saving')}
                  </>
                ) : (
                  t('organization.settings.save')
                )}
              </button>
              
              {success && (
                <div className="flex items-center text-green-600">
                  <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  {t('organization.settings.saved')}
                </div>
              )}
            </div>
          </div>
        </form>
      </div>

      <PricingModal
        isOpen={showPricingModal}
        onClose={() => setShowPricingModal(false)}
        currentPlan={subscription && { ...subscription.plans, current_period_end: subscription.current_period_end }}
        plans={plans}
      />
    </div>
  );
} 