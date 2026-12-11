import { Outlet, Link, useLocation } from 'react-router-dom';
import { Users, LayoutDashboard, FileText, Settings } from 'lucide-react';
import { UserProfile } from './UserProfile';
import { useLanguage } from '../lib/i18n/LanguageContext';
import escaly_hand from '../assets/escaly_hand.png';
import { useSubscription } from '../lib/stripe';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { getUserOrganizationContext } from '../lib/organization';

const EscalyLogo = () => (
  <img src={escaly_hand} alt="Escaly Social Scales" className="h-10 w-10" />
);

export function Layout() {
  const location = useLocation();
  const { t } = useLanguage();
  const { subscription, loading } = useSubscription();
  const [orgInfo, setOrgInfo] = useState<any>(null);
  const [orgRole, setOrgRole] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrg() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
          const context = await getUserOrganizationContext(user.id);
          setOrgInfo(context.organization);
          setOrgRole(context.role);
        } catch (e) {
          setOrgInfo(null);
          setOrgRole(null);
        }
      } else {
        setOrgInfo(null);
        setOrgRole(null);
      }
    }
    fetchOrg();
  }, []);

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Check if user has an active subscription or past_due with grace period access
  const hasGracePeriodAccess = subscription && 
    subscription.status === 'past_due' && 
    new Date(subscription.current_period_end) > new Date();
    
  const hasActiveSubscription = subscription && 
    (subscription.status === 'active' || hasGracePeriodAccess);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      <header className="bg-white shadow-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <EscalyLogo />
              <span className="text-xl font-bold bg-gradient-to-r from-gradient-start to-gradient-end bg-clip-text text-transparent">
                Escaly Social Scales
              </span>
            </div>
            <div className="flex items-center gap-4">
              <UserProfile />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!loading && hasActiveSubscription && (
          <nav className="mb-8">
            <ul className="flex gap-4">
              <li>
                <Link
                  to="/"
                  className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive('/')
                      ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5'
                      : 'bg-white text-gray-600 hover:text-primary hover:shadow'
                  }`}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {t('dashboard.title')}
                </Link>
              </li>
              <li>
                <Link
                  to="/beneficiaries"
                  className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive('/beneficiaries')
                      ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5'
                      : 'bg-white text-gray-600 hover:text-primary hover:shadow'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  {t('beneficiaries.title')}
                </Link>
              </li>
              {/* Only show to ORGANIZATION_ADMIN */}
              {orgRole === 'ORGANIZATION_ADMIN' && (
                <>
                  <li>
                    <Link
                      to="/professionals"
                      className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive('/professionals')
                          ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5'
                          : 'bg-white text-gray-600 hover:text-primary hover:shadow'
                      }`}
                    >
                      <Users className="h-4 w-4" />
                      {t('professionals.title')}
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/audit-logs"
                      className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive('/audit-logs')
                          ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5'
                          : 'bg-white text-gray-600 hover:text-primary hover:shadow'
                      }`}
                    >
                      <FileText className="h-4 w-4" />
                      {t('audit_logs.title')}
                    </Link>
                  </li>
                  {orgInfo && (
                    <li>
                      <Link
                        to="/organization/settings"
                        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                          isActive('/organization/settings')
                            ? 'bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5'
                            : 'bg-white text-gray-600 hover:text-primary hover:shadow'
                        }`}
                      >
                        <Settings className="h-4 w-4" />
                        {t('organization.settings.title')}
                      </Link>
                    </li>
                  )}
                </>
              )}
            </ul>
          </nav>
        )}

        <main className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
          <Outlet />
        </main>
      </div>

      <footer className="bg-transparent mt-8">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            <span className="mx-2">•</span>
            <Link to="/avis-legal" className="text-primary hover:underline">
              {t('footer.legal')}
            </Link>
            <span className="mx-2">•</span>
            <Link
              to="/politica-privacitat"
              className="text-primary hover:underline"
            >
              {t('footer.privacy')}
            </Link>
            <span className="mx-2">•</span>
            <Link
              to="/politica-cookies"
              className="text-primary hover:underline"
            >
              {t('footer.cookies')}
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
