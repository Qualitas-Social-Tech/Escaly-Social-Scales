import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../lib/i18n/LanguageContext';
import type { Language } from '../../lib/i18n/types';
import type { ScaleDimension } from '../../lib/supabase';

interface ExportPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (options: ExportPdfOptions) => void;
  dimensions: ScaleDimension[];
}

export interface ExportPdfOptions {
  language: Language;
  includeDimensions: string[];
  includeProfile: boolean;
  includeResults: boolean;
  includeSpiderGraph: boolean;
  includeInformant?: boolean;
  dimensionCodeMap?: Record<string, string>;
}

export function ExportPdfModal({ isOpen, onClose, onExport, dimensions }: ExportPdfModalProps) {
  const { t, language } = useLanguage();
  
  const [options, setOptions] = useState<ExportPdfOptions>({
    language: language,
    includeDimensions: dimensions.map(d => String(d.id)),
    includeProfile: true,
    includeResults: true,
    includeSpiderGraph: true,
    includeInformant: true,
  });

  if (!isOpen) return null;

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setOptions(prev => ({ ...prev, language: e.target.value as Language }));
  };

  const handleToggleDimension = (dimensionId: string) => {
    setOptions(prev => {
      const dimensionIdStr = String(dimensionId);
      const includeDimensions = prev.includeDimensions.includes(dimensionIdStr)
        ? prev.includeDimensions.filter(id => id !== dimensionIdStr)
        : [...prev.includeDimensions, dimensionIdStr];
      return { ...prev, includeDimensions };
    });
  };

  const selectAllDimensions = () => {
    setOptions(prev => ({
      ...prev,
      includeDimensions: dimensions.map(d => String(d.id))
    }));
  };

  const deselectAllDimensions = () => {
    setOptions(prev => ({
      ...prev,
      includeDimensions: []
    }));
  };

  const handleToggleOption = (option: keyof Omit<ExportPdfOptions, 'language' | 'includeDimensions' | 'dimensionCodeMap'>) => {
    setOptions(prev => ({ ...prev, [option]: !prev[option] }));
  };

  const handleExport = () => {
    onExport(options);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
        
        <h2 className="text-xl font-semibold mb-4">
          {t('pdf.export_options')}
        </h2>

        <div className="space-y-6">
          {/* Language selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('pdf.select_language')}
            </label>
            <select
              value={options.language}
              onChange={handleLanguageChange}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary"
            >
              <option value="ca">Català</option>
              <option value="es">Castellano</option>
              <option value="en">English</option>
            </select>
          </div>

          {/* Dimensions selection */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                {t('pdf.select_dimensions')}
              </label>
              <div className="space-x-2">
                <button 
                  type="button"
                  onClick={selectAllDimensions}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  {t('pdf.select_all')}
                </button>
                <button 
                  type="button"
                  onClick={deselectAllDimensions}
                  className="text-xs text-gray-600 hover:text-gray-800"
                >
                  {t('pdf.deselect_all')}
                </button>
              </div>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto p-2 border rounded-md">
              {dimensions.map(dimension => (
                <div key={dimension.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`dimension-${dimension.id}`}
                    checked={options.includeDimensions.includes(String(dimension.id))}
                    onChange={() => handleToggleDimension(String(dimension.id))}
                    className="mr-2 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  <label htmlFor={`dimension-${dimension.id}`} className="text-sm text-gray-700">
                    {t(`dimensions.${dimension.code}`)}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Other options */}
          <div className="space-y-2">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="include-profile"
                checked={options.includeProfile}
                onChange={() => handleToggleOption('includeProfile')}
                className="mr-2 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="include-profile" className="text-sm text-gray-700">
                {t('pdf.include_profile')}
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="include-informant"
                checked={options.includeInformant}
                onChange={() => handleToggleOption('includeInformant')}
                className="mr-2 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="include-informant" className="text-sm text-gray-700">
                {t('pdf.include_informant')}
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="include-results"
                checked={options.includeResults}
                onChange={() => handleToggleOption('includeResults')}
                className="mr-2 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="include-results" className="text-sm text-gray-700">
                {t('pdf.include_results')}
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="include-graph"
                checked={options.includeSpiderGraph}
                onChange={() => handleToggleOption('includeSpiderGraph')}
                className="mr-2 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label htmlFor="include-graph" className="text-sm text-gray-700">
                {t('pdf.include_spider_graph')}
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={handleExport}
              className="px-4 py-2 text-sm text-white bg-primary rounded-md hover:bg-primary-dark"
            >
              {t('pdf.export')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 