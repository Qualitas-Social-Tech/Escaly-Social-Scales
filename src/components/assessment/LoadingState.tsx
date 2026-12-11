import { useLanguage } from '../../lib/i18n/LanguageContext';

export function LoadingState() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-500">{t('assessment.loading')}</div>
    </div>
  );
}