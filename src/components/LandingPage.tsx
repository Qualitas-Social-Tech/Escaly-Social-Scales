import { useState, useEffect } from 'react';
import { Scale, Brain, Activity } from 'lucide-react';
import { LoginForm } from './LoginForm';
import { PricingPlans } from './PricingPlans';
import escaly_logo_horizontal from '../assets/escaly_logo_horizontal.png';
import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { Language } from '../lib/i18n/types';

const LanguageSelector = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <select
      id="language-select"
      value={language}
      onChange={(e) => setLanguage(e.target.value as 'ca' | 'es' | 'en')}
      className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary focus:ring-primary w-auto min-w-[100px]"
    >
      <option value="ca">Català</option>
      <option value="es">Castellano</option>
      <option value="en">English</option>
    </select>
  );
};

const EscalyLogo = () => (
  <img
    src={escaly_logo_horizontal}
    alt="Escaly Social Scales"
    className="h-32"
  />
);

interface LandingPageProps {
  onLogin: () => void;
}

export function LandingPage({ onLogin }: LandingPageProps) {
  const { t, setLanguage } = useLanguage();

  // Set language from URL parameter if present
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const langParam = urlParams.get('lang') as Language;
    if (langParam && ['en', 'es', 'ca'].includes(langParam)) {
      setLanguage(langParam);
    }
  }, [setLanguage]);

  const [showLogin, setShowLogin] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('login') === 'true' || urlParams.get('signup') === 'true' || false;
  });
  
  const [initialMode, setInitialMode] = useState<'login' | 'signup'>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('signup') === 'true' ? 'signup' : 'login';
  });

  // We need to keep setShowPlans even though it's not directly used
  // because it's part of the state that's initialized from URL params
  // and used in the useEffect below
  const [showPlans, setShowPlans] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('plans') === 'true' || false;
  });

  useEffect(() => {
    if (showPlans) {
      const plansSection = document.getElementById('pricing-plans');
      if (plansSection) {
        plansSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [showPlans]);

  const scrollToPlans = () => {
    setShowPlans(true);
    const plansSection = document.getElementById('pricing-plans');
    if (plansSection) {
      plansSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (showPlans) {
      scrollToPlans();
    }
  }, [showPlans]);

  const features = [
    {
      title: 'Escala GENCAT',
      status: 'available',
      code: 'gencat',
      image:
        'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2369&q=80',
      icon: Scale,
    },
    {
      title: 'Escala INICO-FEAPS',
      status: 'coming_soon',
      code: 'inico',
      image:
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2370&q=80',
      icon: Brain,
    },
    {
      title: 'Escala KidsLife',
      status: 'coming_soon',
      code: 'kidslife',
      image:
        'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2369&q=80',
      icon: Activity,
    },
  ];

  if (showLogin) {
    return <LoginForm onLogin={onLogin} initialMode={initialMode} />;
  }

  return (
    <div className="bg-white">
      {/* Header */}
      <header className="relative bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-6">
              <a
                href="https://example.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-700 hover:text-primary font-medium"
              >
                {t('landing.about_us')}
              </a>
              <button
                onClick={() => {
                  const scalesSection =
                    document.getElementById('scales-section');
                  scalesSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-gray-700 hover:text-primary font-medium"
              >
                {t('landing.scales.nav')}
              </button>
              <button
                onClick={() => {
                  const productSection =
                    document.getElementById('product-section');
                  productSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-gray-700 hover:text-primary font-medium"
              >
                {t('landing.product.nav')}
              </button>
              <button
                onClick={() => {
                  const pricingSection =
                    document.getElementById('pricing-plans');
                  pricingSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-gray-700 hover:text-primary font-medium"
              >
                {t('landing.pricing.nav')}
              </button>
              <button
                onClick={() => {
                  const contactSection =
                    document.getElementById('contact-section');
                  contactSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-gray-700 hover:text-primary font-medium"
              >
                {t('landing.contact.nav')}
              </button>
            </div>
            <div className="flex items-center justify-end md:flex-1 lg:w-0">
              <LanguageSelector />
              <button
                onClick={() => setShowLogin(true)}
                className="ml-8 whitespace-nowrap inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-gradient-start to-gradient-end rounded-lg text-base font-medium text-white hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
              >
                {t('landing.access')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <main>
        <div className="relative">
          <div className="bg-gradient-to-br from-gray-50 to-white">
            <div className="max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
              <div className="relative z-10">
                <div className="flex justify-center mb-8">
                  <EscalyLogo />
                </div>
                <h1 className="mt-10 text-center text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
                  <span className="text-gray-900">
                    {t('landing.hero.title_1')}{' '}
                  </span>
                  <span className="text-primary">
                    {t('landing.hero.title_2')}{' '}
                  </span>
                  <span className="text-gray-900">
                    {t('landing.hero.title_3')}
                  </span>
                </h1>
                <p className="mt-6 max-w-lg mx-auto text-center text-xl text-gray-600 sm:max-w-3xl">
                  {t('landing.hero.subtitle')}
                </p>
                <div className="mt-12 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center">
                  <div className="space-y-4 sm:space-y-0 sm:mx-auto sm:inline-grid sm:grid-cols-1 sm:gap-5">
                    <button
                      onClick={scrollToPlans}
                      className="flex items-center justify-center px-8 py-4 text-lg font-medium rounded-xl text-white bg-gradient-to-r from-gradient-start to-gradient-end hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
                    >
                      {t('landing.hero.cta')}
                    </button>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2574&q=80')] opacity-5"></div>
            </div>
          </div>
        </div>

        {/* Feature section */}
        <div
          id="scales-section"
          className="relative bg-white pt-16 sm:pt-24 lg:pt-32"
        >
          <div className="mx-auto max-w-md px-4 text-center sm:max-w-3xl sm:px-6 lg:max-w-7xl lg:px-8">
            <h2 className="text-base font-semibold uppercase tracking-wider text-primary">
              {t('landing.scales.title')}
            </h2>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              {t('landing.scales.subtitle')}
            </p>
            <p className="mx-auto mt-5 max-w-prose text-xl text-gray-500">
              {t('landing.scales.description')}
            </p>
            <div className="mt-12">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {features.map((feature) => (
                  <div key={feature.title} className="relative">
                    <div className="relative h-[420px] rounded-2xl shadow-xl overflow-hidden flex flex-col">
                      <div className="absolute inset-0 bg-gradient-to-t from-primary to-secondary mix-blend-multiply"></div>
                      <div className="absolute inset-0 opacity-50 filter saturate-0 mix-blend-multiply">
                        <img
                          src={feature.image}
                          alt={feature.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40"></div>
                      <div className="relative px-8 pt-12 flex flex-col h-full">
                        <div>
                          <feature.icon
                            className="h-8 w-8 text-white"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="mt-12 flex-grow flex flex-col">
                          <h3 className="text-lg font-medium text-white">
                            {t(`landing.scales.${feature.code}.title`)}
                          </h3>
                          <div className="mt-2">
                            {feature.status === 'coming_soon' && (
                              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-light text-primary">
                                {t('landing.scales.coming_soon')}
                              </span>
                            )}
                          </div>
                          <div className="mt-auto pb-8">
                            <p className="text-sm text-primary-light">
                              {t(`landing.scales.${feature.code}.description`)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Product Features Section */}
        <div id="product-section" className="relative bg-white py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-base font-semibold uppercase tracking-wider text-primary">
                {t('landing.product.title')}
              </h2>
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                {t('landing.product.subtitle')}
              </p>
              <p className="mx-auto mt-5 max-w-prose text-xl text-gray-500">
                {t('landing.product.description')}
              </p>
            </div>

            <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                'user_management',
                'mobility',
                'dashboard',
                'tracking',
                'interface',
                'analysis',
              ].map((feature) => (
                <div
                  key={feature}
                  className="rounded-xl bg-white p-8 shadow-lg ring-1 ring-black ring-opacity-5"
                >
                  <h3 className="text-2xl font-extrabold text-gray-900">
                    {t(`landing.product.${feature}.title`)}
                  </h3>
                  <p className="mt-3 text-lg text-gray-500">
                    {t(`landing.product.${feature}.description`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div id="pricing-plans">
          <PricingPlans />
        </div>

        {/* Contact section */}
        <div id="contact-section" className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                {t('landing.contact.title')}
              </p>
            </div>
            <div className="mt-12 bg-white shadow-lg rounded-lg overflow-hidden">
              <div className="px-6 py-8">
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-gray-900">
                    Your Organization
                  </h3>
                  <div className="mt-4 space-y-2 text-gray-600">
                    <p>Street address</p>
                    <p>Postal code, City, Country</p>
                    <a
                      href="mailto:contact@example.com"
                      className="text-primary hover:text-primary-dark transition-colors"
                    >
                      contact@example.com
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-gray-50" aria-labelledby="footer-heading">
          <h2 id="footer-heading" className="sr-only">
            Footer
          </h2>
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8">
            <div className="mt-12 border-t border-gray-200 pt-8">
              <p className="text-base text-gray-400 xl:text-center">
                <Link to="/avis-legal" className="text-primary hover:underline">
                  {t('footer.legal')}
                </Link>
                <span className="mx-2">•</span>
                <Link
                  to="/politica-privacitat"
                  className="text-primary hover:underline"
                >
                  {t('footer.privacy')}
                </Link>
                <span className="mx-2">•</span>
                <Link
                  to="/politica-cookies"
                  className="text-primary hover:underline"
                >
                  {t('footer.cookies')}
                </Link>
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}