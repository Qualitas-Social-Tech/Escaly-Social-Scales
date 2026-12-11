import React from 'react';
import { PricingPlans } from './PricingPlans';
import { useLanguage } from '../lib/i18n/LanguageContext';

export function PricingPage() {
  useLanguage();
  
  return (
    <React.Fragment>
          <PricingPlans />
    </React.Fragment>
  );
} 