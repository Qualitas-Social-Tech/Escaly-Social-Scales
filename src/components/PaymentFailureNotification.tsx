import { AlertTriangle, CreditCard } from 'lucide-react';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { createPortalSession } from '../lib/stripe';

interface PaymentFailureNotificationProps {
  subscription: any;
}

export function PaymentFailureNotification({ subscription }: PaymentFailureNotificationProps) {
  const { t, language } = useLanguage();
  
  // Only show for past_due subscriptions
  if (!subscription || subscription.status !== 'past_due') {
    return null;
  }

  const handleManagePayment = async () => {
    try {
      await createPortalSession(language);
    } catch (error) {
      console.error('Error opening customer portal:', error);
    }
  };

  // Calculate days since payment failure
  const pastDueSince = subscription.past_due_since ? new Date(subscription.past_due_since) : null;
  const daysSinceFailed = pastDueSince ? 
    Math.floor((new Date().getTime() - pastDueSince.getTime()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-red-400" />
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-red-800">
            {t('payment.failure.title')}
          </h3>
          <div className="mt-2 text-sm text-red-700">
            <p>
              {t('payment.failure.message')}
              {daysSinceFailed > 0 && ` ${t('payment.failure.days_since').replace('{days}', daysSinceFailed.toString()).replace('day(s)', daysSinceFailed > 1 ? 'days' : 'day')}`}
              {' '}{t('payment.failure.grace_period_notice')}
            </p>
          </div>
          <div className="mt-4">
            <button
              onClick={handleManagePayment}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              {t('payment.failure.update_payment_method')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 