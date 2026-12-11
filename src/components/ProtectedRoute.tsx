import { useState, useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSubscription } from '../lib/stripe';
import { useLanguage } from '../lib/i18n/LanguageContext';

export function ProtectedRoute() {
  const { subscription, loading } = useSubscription();
  const { t } = useLanguage();
  const location = useLocation();
  const [isGracePeriod, setIsGracePeriod] = useState(false);
  const [processingTimeout, setProcessingTimeout] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const graceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Check for Stripe return params
  useEffect(() => {
    const isSuccessUrl = location.search.includes('success=true') || 
                         location.search.includes('session_id');
    if (isSuccessUrl) {
      setIsGracePeriod(true);
      setProcessingTimeout(false);
      // Set a 60s grace period
      if (graceTimerRef.current) clearTimeout(graceTimerRef.current);
      graceTimerRef.current = setTimeout(() => {
        setProcessingTimeout(true);
        setIsGracePeriod(false);
      }, 60000);
      return () => {
        if (graceTimerRef.current) clearTimeout(graceTimerRef.current);
      };
    }
  }, [location.search, retryCount]);

  // Handler for retry button
  const handleRetry = () => {
    setRetryCount((c) => c + 1);
    setIsGracePeriod(true);
    setProcessingTimeout(false);
    if (graceTimerRef.current) clearTimeout(graceTimerRef.current);
    graceTimerRef.current = setTimeout(() => {
      setProcessingTimeout(true);
      setIsGracePeriod(false);
    }, 60000);
  };

  // If we're in grace period, show a processing spinner and message
  if (isGracePeriod) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
        <div className="text-gray-500 text-lg font-medium mb-2">
          {t('pricing.processing_subscription') || 'Procesando tu suscripción...'}
        </div>
        <div className="text-gray-400 text-sm text-center max-w-md">
          {t('pricing.processing_subscription_desc') || 'Esto puede tardar unos segundos mientras confirmamos tu pago. No cierres esta ventana.'}
        </div>
      </div>
    );
  }

  // If grace period timed out and subscription is still not active, show retry UI
  if (processingTimeout && (!subscription || subscription.status !== 'active')) {
    return (
      <div className="flex flex-col justify-center items-center h-64">
        <div className="text-red-500 text-lg font-medium mb-2">
          {t('pricing.processing_subscription_timeout') || 'Tu suscripción aún no está activa.'}
        </div>
        <div className="text-gray-400 text-sm text-center max-w-md mb-4">
          {t('pricing.processing_subscription_timeout_desc') || 'Si ya has realizado el pago, espera unos segundos y pulsa "Reintentar". Si el problema persiste, contacta con soporte.'}
        </div>
        <button
          onClick={handleRetry}
          className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark mb-2"
        >
          {t('common.retry') || 'Reintentar'}
        </button>
        <a
          href="mailto:support@example.com"
          className="text-primary underline text-sm"
        >
          {t('common.contact_support') || 'Contactar soporte'}
        </a>
      </div>
    );
  }
  
  // If still loading (not in grace period), show a loading indicator
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">{t('common.loading')}</div>
      </div>
    );
  }
  
  // After loading completes, check subscription
  const hasActiveSubscription = subscription && 
    subscription.status === 'active' && 
    new Date(subscription.current_period_end) > new Date() &&
    (!subscription.cancel_at_period_end || new Date(subscription.current_period_end) > new Date());
  
  // Check for grace period access (past_due subscriptions within their current period)
  const hasGracePeriodAccess = subscription &&
    subscription.status === 'past_due' &&
    new Date(subscription.current_period_end) > new Date();
  
  // Check for inherited subscription from organization membership
  const hasInheritedSubscription = subscription && 
    subscription.inherited === true &&
    subscription.status === 'active' &&
    new Date(subscription.current_period_end) > new Date();
  
  // Allow access if subscription is active and not expired, or if in grace period, or if inherited from organization
  if (hasActiveSubscription || hasGracePeriodAccess || hasInheritedSubscription) {
    return <Outlet />;
  }
  
  // If on pricing page already, allow access
  if (location.pathname.includes('pricing')) {
    return <Outlet />;
  }
  
  // Otherwise redirect to pricing
  return <Navigate to="/pricing" replace />;
} 