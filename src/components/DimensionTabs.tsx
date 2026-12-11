import { CheckCircle2, Clock } from 'lucide-react';
import type { ScaleDimension } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';

interface DimensionTabsProps {
  dimensions: ScaleDimension[];
  selectedDimension: string;
  onSelectDimension: (dimensionId: string) => void;
  completedDimensions: Set<string>;
}

export function DimensionTabs({ 
  dimensions, 
  selectedDimension, 
  onSelectDimension,
  completedDimensions
}: DimensionTabsProps) {
  const { t } = useLanguage();

  return (
    <div className="mb-6 border-b border-gray-200">
      <nav className="flex flex-wrap gap-x-1 gap-y-0" aria-label="Dimensions">
          {dimensions.map((dimension) => {
            const isComplete = completedDimensions.has(dimension.id);
            return (
              <button
                key={dimension.id}
                onClick={() => onSelectDimension(dimension.id)}
                className={`
                  py-2 px-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-1
                  ${selectedDimension === dimension.id
                    ? 'border-blue-500 text-blue-700 bg-blue-50 relative after:absolute after:bottom-[-2px] after:left-0 after:right-0 after:h-[2px] after:bg-blue-500'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className="truncate">{t(dimension.name)}</span>
                <div className="flex-shrink-0">
                  {isComplete ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-500" />
                  )}
                </div>
              </button>
            );
          })}
      </nav>
    </div>
  );
}