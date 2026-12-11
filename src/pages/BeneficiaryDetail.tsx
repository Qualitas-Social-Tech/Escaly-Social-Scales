import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const BeneficiaryDetail: React.FC = () => {
  const { t } = useTranslation();

  // State for tracking selected dimensions for the evolution graph
  const [selectedDimensions, setSelectedDimensions] = useState<string[]>(['qol_index', 'percentile']);

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <h3 className="text-lg font-semibold mb-4">{t('beneficiaries.detail.evolution')}</h3>
      
      {/* Selection Controls */}
      <div className="mb-6">
        {/* QoL Metrics Row */}
        <div className="mb-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={selectedDimensions.includes('qol_index')}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedDimensions(prev => [...prev, 'qol_index']);
                  } else {
                    setSelectedDimensions(prev => prev.filter(d => d !== 'qol_index'));
                  }
                }}
                className="mr-2"
              />
              <div 
                className="w-3 h-3 rounded mr-2" 
                style={{ backgroundColor: lineColors['qol_index'] }}
              ></div>
              <span className="text-sm font-medium">{t('beneficiaries.detail.qol_index')}</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={selectedDimensions.includes('percentile')}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedDimensions(prev => [...prev, 'percentile']);
                  } else {
                    setSelectedDimensions(prev => prev.filter(d => d !== 'percentile'));
                  }
                }}
                className="mr-2"
              />
              <div 
                className="w-3 h-3 rounded mr-2" 
                style={{ backgroundColor: lineColors['percentile'] }}
              ></div>
              <span className="text-sm font-medium">{t('beneficiaries.detail.percentile')}</span>
            </label>
          </div>
        </div>
        
        {/* Dimensions Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {dimensionsList.map((dimension) => (
            <label key={dimension} className="flex items-center">
              <input
                type="checkbox"
                checked={selectedDimensions.includes(dimension)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedDimensions(prev => [...prev, dimension]);
                  } else {
                    setSelectedDimensions(prev => prev.filter(d => d !== dimension));
                  }
                }}
                className="mr-2"
              />
              <div 
                className="w-3 h-3 rounded mr-2" 
                style={{ backgroundColor: lineColors[dimension] }}
              ></div>
              <span className="text-sm">{t(`dimensions.${dimension}`)}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BeneficiaryDetail; 