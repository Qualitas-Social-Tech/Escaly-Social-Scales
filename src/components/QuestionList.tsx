import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Info, X } from 'lucide-react';
import type { ScaleQuestion } from '../lib/supabase';
import { useLanguage } from '../lib/i18n/LanguageContext';

interface QuestionListProps {
  questions: ScaleQuestion[];
  answers: Record<number, number>;
  onAnswerChange: (questionNumber: number, value: number) => void;
  currentDimensionIndex: number;
  totalDimensions: number;
  onNavigateDimension: (direction: 'prev' | 'next') => void;
}

// Dictionary of translation keys for expanded info
const expandedInfoTranslationKeys: Record<string, Record<number, string>> = {
  relationships: {
    15: 'assessment.expanded_info.relationships.15',
    17: 'assessment.expanded_info.relationships.17',
  },
  material: {
    20: 'assessment.expanded_info.material.20',
  },
  development: {
    20: 'assessment.expanded_info.development.20',
    29: 'assessment.expanded_info.development.29',
    31: 'assessment.expanded_info.development.31',
    34: 'assessment.expanded_info.development.34',
  },
  physical: {
    36: 'assessment.expanded_info.physical.36',
    39: 'assessment.expanded_info.physical.39',
    40: 'assessment.expanded_info.physical.40',
    41: 'assessment.expanded_info.physical.41',
  },
  self_determination: {
    43: 'assessment.expanded_info.self_determination.43',
    44: 'assessment.expanded_info.self_determination.44',
    50: 'assessment.expanded_info.self_determination.50',
  },
};

export function QuestionList({
  questions,
  answers,
  onAnswerChange,
  currentDimensionIndex,
  totalDimensions,
  onNavigateDimension,
}: QuestionListProps) {
  const { t } = useLanguage();
  const [activeTooltip, setActiveTooltip] = useState<number | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Handle clicks outside tooltip to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(event.target as Node)
      ) {
        setActiveTooltip(null);
      }
    }

    // Add event listener if tooltip is open
    if (activeTooltip !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Clean up
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeTooltip]);

  const scrollToTop = () => {
    const dimensionTabs = document.querySelector('[aria-label="Dimensions"]');
    if (dimensionTabs) {
      dimensionTabs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigation = (direction: 'prev' | 'next') => {
    onNavigateDimension(direction);
    // Reset expanded info when navigating
    setActiveTooltip(null);
    // Small delay to ensure the new questions are rendered before scrolling
    setTimeout(scrollToTop, 50);
  };

  // Toggle expanded info visibility for a question
  const toggleTooltip = (questionNumber: number) => {
    setActiveTooltip((prev) =>
      prev === questionNumber ? null : questionNumber
    );
  };

  // Check if a question has expanded info
  const hasExpandedInfo = (questionNumber: number): boolean => {
    // Get dimension code based on question numbers that appear in the current list
    // This is more reliable than trying to extract it from IDs or translation keys
    if (
      questions.some(
        (q) => q.question_number === 15 || q.question_number === 17
      )
    ) {
      return questionNumber === 15 || questionNumber === 17;
    } else if (
      questions.some((q) => q.question_number >= 19 && q.question_number <= 26)
    ) {
      // Material dimension (questions 19-26)
      return questionNumber === 20;
    } else if (
      questions.some((q) => q.question_number >= 27 && q.question_number <= 34)
    ) {
      // Development dimension (questions 27-34)
      return (
        questionNumber === 20 ||
        questionNumber === 29 ||
        questionNumber === 31 ||
        questionNumber === 34
      );
    } else if (
      questions.some((q) => q.question_number >= 35 && q.question_number <= 42)
    ) {
      // Physical dimension (questions 35-42)
      return (
        questionNumber === 36 ||
        questionNumber === 39 ||
        questionNumber === 40 ||
        questionNumber === 41
      );
    } else if (
      questions.some((q) => q.question_number >= 43 && q.question_number <= 51)
    ) {
      // Self-determination dimension (questions 43-51)
      return (
        questionNumber === 43 || questionNumber === 44 || questionNumber === 50
      );
    }
    return false;
  };

  // Get dimension key from dimension id
  const getDimensionKeyFromId = (): string => {
    // Determine dimension based on question numbers present
    if (
      questions.some((q) => q.question_number >= 15 && q.question_number <= 18)
    ) {
      return 'relationships';
    } else if (
      questions.some((q) => q.question_number >= 19 && q.question_number <= 26)
    ) {
      return 'material';
    } else if (
      questions.some((q) => q.question_number >= 27 && q.question_number <= 34)
    ) {
      return 'development';
    } else if (
      questions.some((q) => q.question_number >= 35 && q.question_number <= 42)
    ) {
      return 'physical';
    } else if (
      questions.some((q) => q.question_number >= 43 && q.question_number <= 51)
    ) {
      return 'self_determination';
    }
    return '';
  };

  // Get tooltip content for a question
  const getTooltipContent = (questionNumber: number): string => {
    const dimensionKey = getDimensionKeyFromId();
    if (!dimensionKey) return '';

    const translationKey =
      expandedInfoTranslationKeys[dimensionKey][questionNumber];
    return translationKey ? t(translationKey) : '';
  };

  return (
    <div id="questions-container" className="space-y-4">
      {questions.map((question) => (
        <div
          key={question.id}
          className="question-item bg-white p-4 rounded-lg border border-gray-200 hover:border-primary-light transition-colors"
          data-question-number={question.question_number}
        >
          <div className="relative">
            <p className="text-gray-900 text-sm mb-3 flex items-start">
              <span className="font-medium text-primary mr-2">
                {question.question_number}.
              </span>
              <span className="flex-grow inline-flex items-start">
                {t(question.text)}
                {hasExpandedInfo(question.question_number) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent click from affecting parent elements
                      toggleTooltip(question.question_number);
                    }}
                    className={`ml-1.5 p-0.5 rounded-full hover:bg-gray-100 inline-flex ${
                      activeTooltip === question.question_number
                        ? 'text-primary'
                        : 'text-blue-400'
                    }`}
                    aria-label="Toggle information"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
            </p>

            {/* Enhanced tooltip popup */}
            {activeTooltip === question.question_number && (
              <div
                ref={tooltipRef}
                className="absolute z-10 rounded-lg shadow-lg mt-0 overflow-hidden"
                style={{
                  width: 'calc(100% - 1rem)',
                  right: '0.5rem',
                  left: '0.5rem',
                  maxWidth: '400px',
                }}
              >
                <div className="bg-gradient-to-r from-gradient-start to-gradient-end py-2 px-3 flex justify-between items-center">
                  <div className="font-medium text-white text-sm">
                    {t('assessment.expanded_info.item')}{' '}
                    {question.question_number}
                  </div>
                  <button
                    onClick={() => setActiveTooltip(null)}
                    className="text-white hover:bg-white/20 p-1 rounded-full transition-colors"
                    aria-label="Close tooltip"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="bg-white border border-gray-200 px-3 py-3 text-gray-700 text-sm">
                  {getTooltipContent(question.question_number)}
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              [t('assessment.answers.always'), 4],
              [t('assessment.answers.frequently'), 3],
              [t('assessment.answers.sometimes'), 2],
              [t('assessment.answers.never'), 1],
            ].map((item) => {
              const label = item[0] as string;
              const value = item[1] as number;
              const displayValue = question.inverted ? 5 - value : value;
              return (
                <label
                  key={String(value)}
                  className={`
                  flex items-center px-3 py-2 rounded-md cursor-pointer transition-all
                  ${
                    answers[question.question_number] === displayValue
                      ? 'bg-primary-light border-primary ring-2 ring-primary ring-offset-2'
                      : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                  }
                `}
                >
                  <input
                    type="radio"
                    name={`question-${question.question_number}`}
                    value={displayValue}
                    checked={answers[question.question_number] === displayValue}
                    onChange={() =>
                      onAnswerChange(question.question_number, displayValue)
                    }
                    className="h-4 w-4 text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <span className="ml-2 text-sm text-gray-700 whitespace-nowrap">
                    {label}
                    <span className="ml-1 text-primary font-medium">
                      ({displayValue})
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      ))}

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center pt-4">
        {currentDimensionIndex > 0 && (
          <button
            onClick={() => handleNavigation('prev')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('assessment.navigation.previous')}
          </button>
        )}
        {currentDimensionIndex < totalDimensions - 1 && (
          <button
            onClick={() => handleNavigation('next')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ml-auto ${
              currentDimensionIndex === 0 ? 'ml-0' : ''
            } bg-gradient-to-r from-gradient-start to-gradient-end text-white shadow-lg transform hover:-translate-y-0.5`}
          >
            {t('assessment.navigation.next')}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
