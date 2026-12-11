import { useLanguage } from '../../lib/i18n/LanguageContext';

interface SavingIndicatorProps {
  isSaving: boolean;
}

export function SavingIndicator({ isSaving }: SavingIndicatorProps) {
  const { t } = useLanguage();

  if (!isSaving) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-white shadow-lg rounded-lg px-4 py-3 flex items-center space-x-3 border border-gray-200 z-50 animate-fade-in">
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
      <p className="text-sm text-gray-600">{t('assessment.saving')}</p>
    </div>
  );
}