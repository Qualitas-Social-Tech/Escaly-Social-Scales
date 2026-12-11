import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import escaly_hand from '../assets/escaly_hand.png';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { useEffect } from 'react';

export function CookiePolicy() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white">
      {/* Header */}
      <header className="relative bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="inline-flex items-center text-primary hover:text-primary-dark transition-colors"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                <span className="font-medium">{t('common.back')}</span>
              </button>
            </div>
            <div className="flex items-center">
              <img
                src={escaly_hand}
                alt="Escaly Social Scales"
                className="h-16 w-16"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          POLÍTICA DE COOKIES
        </h1>

        <section className="mb-8">
          <div className="space-y-4 text-gray-600">
            <p>
              A través d'aquest lloc web no es recapten dades de caràcter
              personal dels usuaris sense el seu coneixement, ni se cedeixen a
              tercers.
            </p>
            <p>
              Amb la finalitat d'oferir-li el millor servei i a fi de facilitar
              l'ús, aquest tipus de cookies (de caràcter tècnic) permeten a
              l'usuari la navegació a través d'una pàgina web i la utilització
              de les diferents opcions o serveis que en ella existeixin,
              incloent aquelles que l'editor (propietari de la web) utilitza per
              a permetre la gestió i operativa de la pàgina web i habilitar les
              seves funcions i serveis, com, per exemple, controlar el trànsit o
              identificar la sessió.
            </p>
            <p>
              El propietari de la web no utilitza cookies per a recollir
              informació dels usuaris, ni registra les adreces IP d'accés.
            </p>
            <p>
              La present web pot contenir enllaços a llocs web de tercers, les
              polítiques de privacitat dels quals són alienes al propietari
              d'aquesta web. En accedir a tals llocs web vostè pot decidir si
              accepta les seves polítiques de privacitat i de cookies.
            </p>
            <p>
              En accedir a la nostra web mitjançant un buscador o navegador és
              possible que el propi buscador/navegador instal·li cookies en el
              seu dispositiu, cas en el qual haurà de consultar la política de
              cookies del propietari del buscador/navegador.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            Actualitzacions de la política de cookies
          </h2>
          <p className="text-gray-600">
            Aquesta pàgina web pot modificar aquesta Política de Cookies, amb la
            finalitat d'informar-lo sobre l'ús que a cada moment fem de les
            cookies, li recomanem revisar-la regularment.
          </p>
        </section>

        <footer className="mt-12 pt-6 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500"></p>
        </footer>
      </div>
    </div>
  );
}
