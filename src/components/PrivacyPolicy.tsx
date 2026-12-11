import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import escaly_hand from '../assets/escaly_hand.png';
import { useLanguage } from '../lib/i18n/LanguageContext';
import { useEffect } from 'react';

export function PrivacyPolicy() {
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
          POLÍTICA DE PRIVACITAT
        </h1>

        <section className="mb-8">
          <div className="space-y-4 text-gray-600">
            <p>
              El nostre objectiu, és ser el més transparents possible amb els
              nostres usuaris i clients, sobre les dades personals que
              recopilem. La seva privacitat és important per a nosaltres.
            </p>
            <p>
              Mitjançant la lectura de la present Política de privacitat,
              l'usuari queda informat sobre la forma en què [NOM DE L'ORGANITZACIÓ]
              recapta, tracta i protegeix les dades de caràcter personal que li
              són facilitats a través del lloc web{' '}
              <a
                href="https://example.com"
                className="text-primary hover:underline"
              >
                https://example.com
              </a>{' '}
              (d'ara endavant, el lloc web) i aquelles altres dades que pugui
              facilitar en un futur a [NOM DE L'ORGANITZACIÓ] per altres mitjans.
            </p>
            <p>
              L'usuari ha de llegir amb atenció aquesta Política de privacitat,
              que ha estat redactada de forma clara i senzilla, per facilitar la
              seva comprensió, i determinar lliure i voluntàriament si desitja
              facilitar les seves dades personals a [NOM DE L'ORGANITZACIÓ].
            </p>
            <p>
              En emplenar qualsevol formulari i fer clic en la casella "He
              llegit la política de privacitat" o similar, l'usuari manifesta
              expressament que ha llegit la present política de privacitat on
              s'indiquen els tractaments de dades que es realitzen i les
              finalitats, entre d'altres informacions, donant-se així compliment
              al deure d'informar que imposa la normativa de Protecció de Dades.
            </p>
            <p>
              En aquells casos en que en la plana web corporativa es sol·liciti
              el consentiment per a una finalitat concreta, en clicar la casella
              "Accepto" o similar, o marcar la casella de selecció (check box),
              l'usuari dona el consentiment inequívoc i exprés per al tractament
              en qüestió.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            Qui és el responsable del tractament de les seves dades?
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-gray-600">
            <li>
              <strong>Identitat:</strong> [NOM DE L'ORGANITZACIÓ]
            </li>
            <li>
              <strong>CIF:</strong> [CIF]
            </li>
            <li>
              <strong>Adreça:</strong> [ADREÇA POSTAL]
            </li>
            <li>
              <strong>Correu electrònic:</strong>{' '}
              <a
                href="mailto:contact@example.com"
                className="text-primary hover:underline"
              >
                contact@example.com
              </a>
            </li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            Tractament de l'ÚS de la IMATGE
          </h2>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Amb quina finalitat tractem les seves dades personals?
          </h3>
          <p className="text-gray-600 mb-4">
            A [NOM DE L'ORGANITZACIÓ], tractem les dades obtingudes (imatge i, en el
            seu cas, veu), amb la finalitat de publicar dites imatges en webs o
            xarxes socials, així com en altres suports de difusió, com revistes,
            publicacions, etc., per realitzar accions de publicitat o difusió de
            les nostres activitats.
          </p>
          <p className="text-gray-600 mb-4">
            No es prendran decisions automatitzades en base a les dades
            proporcionades.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Per a quant temps conservarem les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Les dades es conservaran des que l'usuari presta el seu consentiment
            fins que retira aquest consentiment.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Quina és la legitimació per al tractament de les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Consentiment de l'interessat: Ús de fotografies i, en el seu cas,
            vídeos on apareix la imatge d'interessats.
          </p>
          <p className="text-gray-600 mb-4">
            Així mateix, s'informa que atorgant el consentiment, les imatges
            poden ser publicades a la web de l'empresa, xarxes socials i
            qualsevol suport que l'empresa crea oportú per donar publicitat a
            les seves activitats, esdeveniments i serveis.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            A quins destinataris es comunicaran les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Seran publicades a la web de l'empresa i/o xarxes socials.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Transferències de dades a tercers països?
          </h3>
          <p className="text-gray-600 mb-4">
            L'ús d'imatges en les xarxes socials pot implicar transferències
            internacionals de dades.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            Tractament de DADES de CLIENTS
          </h2>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Amb quina finalitat tractem les seves dades personals?
          </h3>
          <p className="text-gray-600 mb-4">
            A [NOM DE L'ORGANITZACIÓ], tractem la informació que ens faciliten les
            persones interessades amb la finalitat principal de prestar-li els
            serveis sol·licitats, així com realitzar la gestió administrativa,
            comptable i fiscal derivada de dits serveis o venda de producte, i,
            en el seu cas, per enviar comunicacions comercials sobre els nostres
            productes i serveis.
          </p>
          <p className="text-gray-600 mb-4">
            No es prendran decisions automatitzades en base a les dades
            proporcionades.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Per a quant temps conservarem les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Les dades es conservaran mentre l'interessat no sol·liciti la seva
            supressió, i si escau, durant els anys necessaris per complir amb
            les obligacions legals.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Quina és la legitimació per al tractament de les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Li indiquem la base legal per al tractament de les seves dades:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-gray-600">
            <li>Execució d'un contracte: Prestar els serveis sol·licitats.</li>
            <li>
              Obligació legal: Realitzar la gestió administrativa, comptable i
              fiscal dels serveis sol·licitats.
            </li>
            <li>
              Interès legítim del Responsable: Enviar comunicacions comercials
              sobre els nostres productes i serveis.
            </li>
          </ul>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            A quins destinataris es comunicaran les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Les dades es comunicaran als següents destinataris:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-gray-600">
            <li>
              Agència Tributària, amb la finalitat de complir amb les
              obligacions legals. (Requisit legal).
            </li>
            <li>
              Entitats financeres, amb la finalitat de girar els rebuts
              corresponents, en el seu cas. (Requisit contractual).
            </li>
          </ul>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Transferències de dades a tercers països
          </h3>
          <p className="text-gray-600 mb-4">
            No estan previstes transferències de dades a tercers països.
          </p>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Com hem obtingut les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Les dades personals que tractem a [NOM DE L'ORGANITZACIÓ] procedeixen del
            propi interessat, o del seu representant legal.
          </p>
          <p className="text-gray-600 mb-4">
            Les categories de dades que es tracten són:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-gray-600">
            <li>Dades identificatives</li>
            <li>Adreces postals i electròniques</li>
            <li>Informació comercial</li>
            <li>Informació bancària, en el seu cas</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            DRETS DE L'INTERESSAT
          </h2>

          <h3 className="text-lg font-medium text-gray-800 mt-6 mb-3">
            Quins són els seus drets quan ens facilita les seves dades?
          </h3>
          <p className="text-gray-600 mb-4">
            Qualsevol persona té dret a obtenir confirmació sobre si a
            [NOM DE L'ORGANITZACIÓ] estem tractant dades personals que els
            concerneixin, o no.
          </p>
          <p className="text-gray-600 mb-4">
            Les persones interessades tenen dret a accedir (art. 15 RGPD) a les
            seves dades personals, així com a sol·licitar la rectificació (art.
            16 RGPD) de les dades inexactes o, si escau, sol·licitar la seva
            supressió (art. 17 RGPD) quan, entre altres motius, les dades ja no
            siguin necessàries per a les finalitats que van ser recollides.
          </p>
          <p className="text-gray-600 mb-4">
            En determinades circumstàncies, els interessats podran sol·licitar
            la limitació (Art. 18 RGPD) del tractament de les seves dades, en
            aquest cas únicament els conservarem per a l'exercici o la defensa
            de reclamacions.
          </p>
          <p className="text-gray-600 mb-4">
            En determinades circumstàncies i per motius relacionats amb la seva
            situació particular, els interessats podran oposar-se al tractament
            (art. 21 RGPD) de les seves dades. En aquest cas, [NOM DE L'ORGANITZACIÓ]
            deixarà de tractar les dades, a menys que hi hagi motius legítims
            imperiosos, o l'exercici o la defensa de possibles reclamacions.
          </p>
          <p className="text-gray-600 mb-4">
            També tindrà dret a sol·licitar la portabilitat (art. 20 RGPD) de
            les seves dades personals. Això significa que tindrà dret a rebre
            les dades personals que ens hagi facilitat en un format estructurat,
            d'ús comú i llegible per una màquina, per poder transmetre-ho a una
            altra entitat directament, sempre que tècnicament sigui possible.
          </p>
          <p className="text-gray-600 mb-4">
            Si ha atorgat el seu consentiment per a alguna finalitat concreta,
            té dret a retirar el consentiment (art. 7 RGPD) en qualsevol moment,
            sense que la retirada afecti a la licitud del tractament basat en el
            consentiment previ a la seva retirada.
          </p>
          <p className="text-gray-600 mb-4">
            Pot exercir els seus drets adreçant-se al responsable presencialment
            per correu postal, o bé per correu electrònic a l'adreça electrònica
            del responsable, enviant la instància/sol·licitud. Els formularis
            per a les sol·licituds/exercici de drets, pot trobar-los al lloc web
            de l'Agència Espanyola de Protecció de Dades:
          </p>
          <p className="text-gray-600 mb-4">
            <a
              href="https://www.aepd.es/reglamento/derechos/index.html#anchor"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://www.aepd.es/reglamento/derechos/index.html#anchor
            </a>
          </p>
          <p className="text-gray-600 mb-4">
            En cas que cregui vulnerats els seus drets pel que concerneix la
            protecció de les seves dades personals, especialment quan no hagi
            obtingut satisfacció en l'exercici dels seus drets, pot presentar
            una reclamació davant l'Autoritat de Control en matèria de Protecció
            de Dades competent accedint a la seu electrònica de l'Agència
            Espanyola de Protecció de Dades:
          </p>
          <p className="text-gray-600 mb-4">
            <a
              href="https://sedeagpd.gob.es/sede-electronica-web/vistas/infoSede/canalesAcceso.jsf"
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://sedeagpd.gob.es/sede-electronica-web/vistas/infoSede/canalesAcceso.jsf
            </a>
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            OBLIGATORIETAT DE FACILITAR LES DADES
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              Les dades sol·licitades en els formularis accessibles des del Lloc
              web de [NOM DE L'ORGANITZACIÓ] i, en general, aquelles que sol·liciti
              l'empresa per a la prestació del servei/venda de producte, són,
              amb caràcter general, obligatoris (tret que en el camp requerit
              s'especifiqui el contrari) per a complir amb les finalitats
              establertes. Per tant, si no es faciliten els mateixos o no es
              faciliten amb exactitud, és possible que no puguin atendre's les
              sol·licituds correctament.
            </p>
            <p>
              En cas que l'interessat faciliti dades de tercers, manifesta
              comptar amb el consentiment d'aquests i es compromet a traslladar
              a l'interessat, titular d'aquestes dades, la informació continguda
              en la present Política de Privacitat, eximint a [NOM DE L'ORGANITZACIÓ]
              de qualsevol responsabilitat en aquest sentit.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-primary mb-4">
            MESURES DE SEGURETAT
          </h2>
          <div className="space-y-4 text-gray-600">
            <p>
              Les dades personals seran tractades de manera lícita, lleial i
              transparent en relació amb l'interessat («licitud, lleialtat i
              transparència»); recollits amb finalitats determinades, explícites
              i legítimes, i no seran tractades ulteriorment de manera
              incompatible amb aquests fins; adequades, pertinents i limitades
              al necessari en relació amb els fins per als quals són tractats,
              mantingudes de manera que es permeti la identificació dels
              interessats durant no més temps del necessari per als fins del
              tractament de les dades personals (respectant els terminis de
              prescripció de responsabilitats); tractats de tal manera que es
              garanteixi una seguretat adequada de les dades personals, inclosa
              la protecció contra el tractament no autoritzat o il·lícit i
              contra la seva pèrdua, destrucció o dany accidental, mitjançant
              l'aplicació de mesures tècniques o organitzatives apropiades
              («integritat i confidencialitat»).
            </p>
            <p>
              Seguim uns estrictes criteris de selecció de proveïdors de serveis
              amb accés a dades personals, tot això per a donar compliment a les
              seves obligacions en matèria de protecció de dades, així com
              formalitzar amb ells el corresponent contracte d'encarregat del
              tractament (art. 28 RGPD), mitjançant el qual se'ls imposarà,
              entre altres, les següents obligacions: aplicar mesures tècniques
              i organitzatives apropiades; tractar les dades seguint les nostres
              instruccions; i suprimir o retornar-nos les dades una vegada
              finalitzi la prestació dels serveis.
            </p>
          </div>
        </section>

        <footer className="mt-12 pt-6 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500"></p>
        </footer>
      </div>
    </div>
  );
}
