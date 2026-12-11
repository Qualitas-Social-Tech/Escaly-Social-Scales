import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../lib/i18n/LanguageContext';

interface AssessmentHeaderProps {
  beneficiary: {
    name: string;
  } | null;
  beneficiaryId: string;
}

export function AssessmentHeader({ beneficiary, beneficiaryId }: AssessmentHeaderProps) {
  const { t } = useLanguage();

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <Link
          to={`/beneficiaries/${beneficiaryId}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5 mr-1" />
          {t('assessment.back')}
        </Link>
        <div className="flex-grow text-center">
          {beneficiary && (
            <h2 className="text-xl font-semibold text-gray-900">
              {beneficiary.name}
            </h2>
          )}
        </div>
        <div className="w-[72px]"></div>
      </div>
    </div>
  );
}