import { useState, useEffect } from 'react';
import {
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { getCurrentUser } from './lib/auth';
import { Dashboard } from './components/Dashboard';
import { BeneficiaryList } from './components/BeneficiaryList';
import { BeneficiaryDetail } from './components/BeneficiaryDetail';
import { BeneficiaryForm } from './components/BeneficiaryForm';
import { AssessmentForm } from './components/assessment/AssessmentForm';
import { Layout } from './components/Layout';
import { LandingPage } from './components/LandingPage';
import { LegalNotice } from './components/LegalNotice';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { CookiePolicy } from './components/CookiePolicy';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PricingPage } from './components/PricingPage';
import { LanguageProvider, useLanguage } from './lib/i18n/LanguageContext';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import { createCheckoutSession, createFreeSubscription } from './lib/stripe';
import { supabase } from './lib/supabase';
import ProfessionalsPage from './components/ProfessionalsPage';
import JoinOrganizationPage from './components/JoinOrganizationPage';
import AuditLogsPage from './components/AuditLogsPage';
import OrganizationSettings from './components/OrganizationSettings';

// Helper function to check if a plan is the free plan
const isFreePlanName = (planName: string) => {
  return planName === 'pricing.plans.free.name';
};

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isProcessingPendingPlan, setIsProcessingPendingPlan] = useState(false);
  const [hasInitialAuthCheck, setHasInitialAuthCheck] = useState(false);
  const { t, language } = useLanguage();

  useEffect(() => {
    checkAuth();
  }, []);

  // Check for pending plans after authentication
  useEffect(() => {
    if (isAuthenticated && !isCheckingAuth) {
      checkPendingPlan();
      checkPendingInvitation();
    }
  }, [isAuthenticated, isCheckingAuth]);

  // Update last_login ONLY on genuine login (not on page reload/session restoration)
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user && hasInitialAuthCheck) {
        // Only update if this is after the initial auth check (genuine login)
        setTimeout(async () => {
          try {
            const { error } = await supabase
              .from('user_profiles')
              .update({ last_login: new Date().toISOString() })
              .eq('user_id', session.user.id);
            
            if (error) {
              console.error('Could not update last_login:', error.message);
            }
          } catch (err) {
            console.error('Error updating last_login:', err);
          }
        }, 1000);
      }
    });
    
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [hasInitialAuthCheck]);

  const checkPendingPlan = async () => {
    const pendingPlanId = localStorage.getItem('pendingPlanId');
    const pendingPlanName = localStorage.getItem('pendingPlanName');
    
    if (pendingPlanId) {
      setIsProcessingPendingPlan(true);
      
      try {
        // Clear the pending plan from localStorage
        localStorage.removeItem('pendingPlanId');
        localStorage.removeItem('pendingPlanName');
        
        // Handle Free plan separately
        if (pendingPlanName && isFreePlanName(pendingPlanName)) {
          const { data: userData } = await supabase.auth.getUser();
          if (userData?.user?.id) {
            await createFreeSubscription(userData.user.id);
            window.location.reload();
            return;
          }
        } else {
          // For paid plans, create checkout session
          await createCheckoutSession(pendingPlanId, language);
        }
      } catch (error) {
        console.error('Error processing pending plan:', error);
        // If there's an error, redirect to pricing page
        window.location.href = '/#/pricing';
      } finally {
        setIsProcessingPendingPlan(false);
      }
    }
  };

  const checkAuth = async () => {
    try {
      const user = await getCurrentUser();

      if (user) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error('Error checking auth:', err);
      setIsAuthenticated(false);
    } finally {
      setIsCheckingAuth(false);
      setHasInitialAuthCheck(true);
    }
  };

  const checkPendingInvitation = async () => {
    const pendingToken = localStorage.getItem('pendingInvitationToken');
    const pendingEmail = localStorage.getItem('pendingInvitationEmail');
    const pendingLanguage = localStorage.getItem('pendingInvitationLanguage');
    
    if (pendingToken || pendingEmail) {
      // Construct the invitation URL with the stored parameters
      const params = new URLSearchParams();
      if (pendingToken) params.set('token', pendingToken);
      if (pendingEmail) params.set('email', pendingEmail);
      if (pendingLanguage) params.set('lang', pendingLanguage);
      
      // Redirect to join-organization page to complete the invitation
      window.location.href = `/#/join-organization?${params.toString()}`;
    }
  };

  if (isCheckingAuth || isProcessingPendingPlan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">
          {isProcessingPendingPlan ? t('pricing.processing_plan_selection') : t('common.loading')}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Router>
        <Routes>
          <Route
            path="/"
            element={<LandingPage onLogin={() => setIsAuthenticated(true)} />}
          />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="avis-legal" element={<LegalNotice />} />
          <Route path="politica-privacitat" element={<PrivacyPolicy />} />
          <Route path="politica-cookies" element={<CookiePolicy />} />
          <Route path="join-organization" element={<JoinOrganizationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public routes that don't require subscription */}
          <Route path="pricing" element={<PricingPage />} />
          <Route path="avis-legal" element={<LegalNotice />} />
          <Route path="politica-privacitat" element={<PrivacyPolicy />} />
          <Route path="politica-cookies" element={<CookiePolicy />} />

          {/* Protected routes that require subscription */}
          <Route element={<ProtectedRoute />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="beneficiaries" element={<BeneficiaryList />} />
            <Route path="beneficiaries/new" element={<BeneficiaryForm />} />
            <Route path="beneficiaries/:id" element={<BeneficiaryDetail />} />
            <Route
              path="beneficiaries/:id/edit"
              element={<BeneficiaryForm />}
            />
            <Route
              path="beneficiaries/:id/assessments/new"
              element={<AssessmentForm />}
            />
            <Route
              path="beneficiaries/:id/assessments/:assessmentId"
              element={<AssessmentForm />}
            />
            <Route path="professionals" element={<ProfessionalsPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="organization/settings" element={<OrganizationSettings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        {/* Independent routes that don't need Layout */}
        <Route path="join-organization" element={<JoinOrganizationPage />} />
      </Routes>
    </Router>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}