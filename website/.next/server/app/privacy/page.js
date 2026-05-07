(() => {
  var e = {};
  (e.id = 385),
    (e.ids = [385]),
    (e.modules = {
      7849: (e) => {
        'use strict';
        e.exports = require('next/dist/client/components/action-async-storage.external');
      },
      2934: (e) => {
        'use strict';
        e.exports = require('next/dist/client/components/action-async-storage.external.js');
      },
      5403: (e) => {
        'use strict';
        e.exports = require('next/dist/client/components/request-async-storage.external');
      },
      4580: (e) => {
        'use strict';
        e.exports = require('next/dist/client/components/request-async-storage.external.js');
      },
      4749: (e) => {
        'use strict';
        e.exports = require('next/dist/client/components/static-generation-async-storage.external');
      },
      5869: (e) => {
        'use strict';
        e.exports = require('next/dist/client/components/static-generation-async-storage.external.js');
      },
      399: (e) => {
        'use strict';
        e.exports = require('next/dist/compiled/next-server/app-page.runtime.prod.js');
      },
      2507: (e, t, s) => {
        'use strict';
        s.r(t),
          s.d(t, {
            GlobalError: () => n.a,
            __next_app__: () => p,
            originalPathname: () => u,
            pages: () => d,
            routeModule: () => m,
            tree: () => c,
          }),
          s(9402),
          s(1506),
          s(5866);
        var i = s(3191),
          a = s(8716),
          r = s(7922),
          n = s.n(r),
          o = s(5231),
          l = {};
        for (let e in o)
          0 >
            [
              'default',
              'tree',
              'pages',
              'GlobalError',
              'originalPathname',
              '__next_app__',
              'routeModule',
            ].indexOf(e) && (l[e] = () => o[e]);
        s.d(t, l);
        let c = [
            '',
            {
              children: [
                'privacy',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(s.bind(s, 9402)),
                        '/home/rog/mrRog/meu-app-treino/website/app/privacy/page.tsx',
                      ],
                    },
                  ],
                },
                {},
              ],
            },
            {
              layout: [
                () => Promise.resolve().then(s.bind(s, 1506)),
                '/home/rog/mrRog/meu-app-treino/website/app/layout.tsx',
              ],
              'not-found': [
                () => Promise.resolve().then(s.t.bind(s, 5866, 23)),
                'next/dist/client/components/not-found-error',
              ],
            },
          ],
          d = ['/home/rog/mrRog/meu-app-treino/website/app/privacy/page.tsx'],
          u = '/privacy/page',
          p = { require: s, loadChunk: () => Promise.resolve() },
          m = new i.AppPageRouteModule({
            definition: {
              kind: a.x.APP_PAGE,
              page: '/privacy/page',
              pathname: '/privacy',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: c },
          });
      },
      5117: (e, t, s) => {
        Promise.resolve().then(s.bind(s, 4932)),
          Promise.resolve().then(s.t.bind(s, 2481, 23)),
          Promise.resolve().then(s.t.bind(s, 9404, 23));
      },
      9378: (e, t, s) => {
        Promise.resolve().then(s.t.bind(s, 2994, 23)),
          Promise.resolve().then(s.t.bind(s, 6114, 23)),
          Promise.resolve().then(s.t.bind(s, 9727, 23)),
          Promise.resolve().then(s.t.bind(s, 9671, 23)),
          Promise.resolve().then(s.t.bind(s, 1868, 23)),
          Promise.resolve().then(s.t.bind(s, 4759, 23));
      },
      1891: () => {},
      4932: (e, t, s) => {
        'use strict';
        s.d(t, { default: () => r });
        var i = s(326),
          a = s(5047);
        function r({ label: e, fallbackHref: t = '/', className: s }) {
          let r = (0, a.useRouter)();
          return (0, i.jsxs)('button', {
            type: 'button',
            onClick: () => {
              try {
                r.back();
              } catch {
                window.location.href = t;
              }
            },
            className:
              s ??
              'inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm font-semibold',
            'aria-label': e,
            title: e,
            children: [
              i.jsx('span', { 'aria-hidden': !0, children: '←' }),
              i.jsx('span', { className: 'hidden sm:inline', children: e }),
            ],
          });
        }
      },
      1506: (e, t, s) => {
        'use strict';
        s.r(t), s.d(t, { default: () => c, metadata: () => l });
        var i = s(9510),
          a = s(5384),
          r = s.n(a),
          n = s(1615);
        s(7272);
        var o = s(5902);
        let l = {
          title: 'NeverDrop',
          description:
            'App de treino inteligente que ajuda voc\xea a evoluir de verdade. Acompanhe s\xe9ries, veja seu progresso e nunca mais perca um treino.',
          keywords: ['treino', 'academia', 'fitness', 'workout', 'muscula\xe7\xe3o', 'app'],
          authors: [{ name: 'NeverDrop' }],
          icons: { icon: [{ url: '/icon.png' }], apple: [{ url: '/icon.png' }] },
          openGraph: {
            title: 'NeverDrop',
            description: 'App de treino inteligente que ajuda voc\xea a evoluir de verdade.',
            type: 'website',
            locale: 'pt_BR',
          },
          twitter: {
            card: 'summary_large_image',
            title: 'NeverDrop',
            description: 'App de treino inteligente',
          },
        };
        function c({ children: e }) {
          let t = (0, o.xy)({
            acceptLanguageHeader: (0, n.headers)().get('accept-language'),
            cookieLang: n.cookies().get(o.Fx)?.value,
          });
          return i.jsx('html', {
            lang: t,
            children: i.jsx('body', { className: r().className, children: e }),
          });
        }
      },
      9402: (e, t, s) => {
        'use strict';
        s.r(t), s.d(t, { default: () => p, dynamic: () => d, metadata: () => c });
        var i = s(9510),
          a = s(1615),
          r = s(7710),
          n = s(7371),
          o = s(6694),
          l = s(5902);
        let c = {
            title: 'Pol\xedtica de Privacidade - NeverDrop',
            description: 'Pol\xedtica de Privacidade do aplicativo NeverDrop',
          },
          d = 'force-dynamic',
          u = { en: 'en-US', 'pt-BR': 'pt-BR', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' };
        function p() {
          let e = (0, l.xy)({
              acceptLanguageHeader: (0, a.headers)().get('accept-language'),
              cookieLang: a.cookies().get(l.Fx)?.value,
            }),
            t = (function (e) {
              let t = {
                'pt-BR': {
                  title: 'Pol\xedtica de Privacidade',
                  lastUpdated: '\xdaltima atualiza\xe7\xe3o',
                  back: 'Voltar',
                  s1Title: '1. Introdu\xe7\xe3o',
                  s1Body:
                    'O NeverDrop ("n\xf3s", "nosso" ou "app") est\xe1 comprometido em proteger sua privacidade. Esta pol\xedtica explica como coletamos, usamos e protegemos suas informa\xe7\xf5es.',
                  s2Title: '2. Dados Coletados',
                  s21Title: '2.1 Dados locais (seu dispositivo)',
                  s21Bullets: [
                    'Rotinas de treino e exerc\xedcios',
                    'Hist\xf3rico de treinos (s\xe9ries, repeti\xe7\xf5es, carga)',
                    'Medidas corporais',
                    'Fotos do Shape Timeline (apenas no dispositivo)',
                    'Prefer\xeancias do app',
                  ],
                  s22Title: '2.2 Dados na nuvem (com conta PRO)',
                  s22Bullets: [
                    'Email (autentica\xe7\xe3o)',
                    'Dados de treino sincronizados',
                    'Status de assinatura',
                  ],
                  s23Title: '2.3 Dados autom\xe1ticos',
                  s23Bullets: ['Relat\xf3rios de crash (an\xf4nimos)', 'Dados de uso agregados'],
                  s3Title: '3. Uso dos Dados',
                  s3Bullets: [
                    'Fornecer funcionalidades do app',
                    'Sincronizar dados entre dispositivos (PRO)',
                    'Processar pagamentos',
                    'Enviar emails importantes',
                    'Corrigir bugs',
                  ],
                  s4Title: '4. Compartilhamento',
                  s4Bold: 'N\xe3o vendemos seus dados.',
                  s4Prefix: 'Parceiros utilizados:',
                  s4Partners: [
                    { name: 'Supabase', desc: 'autentica\xe7\xe3o e banco de dados' },
                    { name: 'RevenueCat', desc: 'assinaturas/compra PRO' },
                    { name: 'Google AdMob', desc: 'an\xfancios (Free, Android)' },
                    { name: 'Sentry', desc: 'relat\xf3rios de crash' },
                  ],
                  s5Title: '5. Seguran\xe7a',
                  s5Body:
                    'Dados locais ficam no seu dispositivo. Dados sincronizados (PRO) s\xe3o protegidos com criptografia em tr\xe2nsito e repouso.',
                  s6Title: '6. Seus Direitos',
                  s6Bullets: [
                    'Acessar seus dados (exportar)',
                    'Corrigir informa\xe7\xf5es',
                    'Excluir conta e dados',
                    'Revogar consentimento',
                  ],
                  s6DeleteAccountLabel: 'Excluir conta:',
                  s6DeleteAccountCta: 'clique aqui',
                  s7Title: '7. Contato',
                  s7Body: 'D\xfavidas:',
                },
                en: {
                  title: 'Privacy Policy',
                  lastUpdated: 'Last updated',
                  back: 'Back',
                  s1Title: '1. Introduction',
                  s1Body:
                    'NeverDrop ("we", "our" or the "app") is committed to protecting your privacy. This policy explains how we collect, use, and protect your information.',
                  s2Title: '2. Data We Collect',
                  s21Title: '2.1 Local data (on your device)',
                  s21Bullets: [
                    'Workout routines and exercises',
                    'Workout history (sets, reps, weight)',
                    'Body measurements',
                    'Shape Timeline photos (device-only)',
                    'App preferences',
                  ],
                  s22Title: '2.2 Cloud data (with a PRO account)',
                  s22Bullets: [
                    'Email (authentication)',
                    'Synced workout data',
                    'Subscription status',
                  ],
                  s23Title: '2.3 Automatic data',
                  s23Bullets: ['Anonymous crash reports', 'Aggregated usage data'],
                  s3Title: '3. How We Use Data',
                  s3Bullets: [
                    'Provide app features',
                    'Sync data across devices (PRO)',
                    'Process payments',
                    'Send important emails',
                    'Fix bugs',
                  ],
                  s4Title: '4. Sharing',
                  s4Bold: 'We do not sell your data.',
                  s4Prefix: 'Service providers we use:',
                  s4Partners: [
                    { name: 'Supabase', desc: 'authentication and database' },
                    { name: 'RevenueCat', desc: 'PRO purchases/subscriptions' },
                    { name: 'Google AdMob', desc: 'ads (Free, Android)' },
                    { name: 'Sentry', desc: 'crash reports' },
                  ],
                  s5Title: '5. Security',
                  s5Body:
                    'Local data stays on your device. Synced data (PRO) is protected with encryption in transit and at rest.',
                  s6Title: '6. Your Rights',
                  s6Bullets: [
                    'Access your data (export)',
                    'Correct information',
                    'Delete account and data',
                    'Withdraw consent',
                  ],
                  s6DeleteAccountLabel: 'Delete account:',
                  s6DeleteAccountCta: 'click here',
                  s7Title: '7. Contact',
                  s7Body: 'Questions:',
                },
                es: {
                  title: 'Pol\xedtica de Privacidad',
                  lastUpdated: '\xdaltima actualizaci\xf3n',
                  back: 'Volver',
                  s1Title: '1. Introducci\xf3n',
                  s1Body:
                    'NeverDrop ("nosotros", "nuestro" o la "app") se compromete a proteger tu privacidad. Esta pol\xedtica explica c\xf3mo recopilamos, usamos y protegemos tu informaci\xf3n.',
                  s2Title: '2. Datos que recopilamos',
                  s21Title: '2.1 Datos locales (en tu dispositivo)',
                  s21Bullets: [
                    'Rutinas y ejercicios',
                    'Historial de entrenamientos (series, repeticiones, peso)',
                    'Medidas corporales',
                    'Fotos de Shape Timeline (solo dispositivo)',
                    'Preferencias de la app',
                  ],
                  s22Title: '2.2 Datos en la nube (con cuenta PRO)',
                  s22Bullets: [
                    'Email (autenticaci\xf3n)',
                    'Datos sincronizados',
                    'Estado de suscripci\xf3n',
                  ],
                  s23Title: '2.3 Datos autom\xe1ticos',
                  s23Bullets: ['Reportes de fallos an\xf3nimos', 'Datos de uso agregados'],
                  s3Title: '3. Uso de los datos',
                  s3Bullets: [
                    'Proporcionar funciones de la app',
                    'Sincronizar datos entre dispositivos (PRO)',
                    'Procesar pagos',
                    'Enviar emails importantes',
                    'Corregir errores',
                  ],
                  s4Title: '4. Compartici\xf3n',
                  s4Bold: 'No vendemos tus datos.',
                  s4Prefix: 'Proveedores utilizados:',
                  s4Partners: [
                    { name: 'Supabase', desc: 'autenticaci\xf3n y base de datos' },
                    { name: 'RevenueCat', desc: 'compras/suscripciones PRO' },
                    { name: 'Google AdMob', desc: 'anuncios (Free, Android)' },
                    { name: 'Sentry', desc: 'reportes de fallos' },
                  ],
                  s5Title: '5. Seguridad',
                  s5Body:
                    'Los datos locales permanecen en tu dispositivo. Los datos sincronizados (PRO) se protegen con cifrado en tr\xe1nsito y en reposo.',
                  s6Title: '6. Tus derechos',
                  s6Bullets: [
                    'Acceder a tus datos (exportar)',
                    'Corregir informaci\xf3n',
                    'Eliminar cuenta y datos',
                    'Retirar consentimiento',
                  ],
                  s6DeleteAccountLabel: 'Eliminar cuenta:',
                  s6DeleteAccountCta: 'haz clic aqu\xed',
                  s7Title: '7. Contacto',
                  s7Body: 'Dudas:',
                },
                fr: {
                  title: 'Politique de confidentialit\xe9',
                  lastUpdated: 'Derni\xe8re mise \xe0 jour',
                  back: 'Retour',
                  s1Title: '1. Introduction',
                  s1Body:
                    'NeverDrop (\xab nous \xbb, \xab notre \xbb ou l’\xab application \xbb) s’engage \xe0 prot\xe9ger votre vie priv\xe9e. Cette politique explique comment nous collectons, utilisons et prot\xe9geons vos informations.',
                  s2Title: '2. Donn\xe9es collect\xe9es',
                  s21Title: '2.1 Donn\xe9es locales (sur votre appareil)',
                  s21Bullets: [
                    'Routines et exercices',
                    'Historique d’entra\xeenement (s\xe9ries, r\xe9p\xe9titions, charge)',
                    'Mensurations',
                    'Photos Shape Timeline (sur l’appareil)',
                    'Pr\xe9f\xe9rences de l’app',
                  ],
                  s22Title: '2.2 Donn\xe9es cloud (avec un compte PRO)',
                  s22Bullets: [
                    'Email (authentification)',
                    'Donn\xe9es synchronis\xe9es',
                    'Statut d’abonnement',
                  ],
                  s23Title: '2.3 Donn\xe9es automatiques',
                  s23Bullets: ['Rapports de crash anonymes', 'Donn\xe9es d’usage agr\xe9g\xe9es'],
                  s3Title: '3. Utilisation des donn\xe9es',
                  s3Bullets: [
                    'Fournir les fonctionnalit\xe9s',
                    'Synchroniser entre appareils (PRO)',
                    'Traiter les paiements',
                    'Envoyer des emails importants',
                    'Corriger des bugs',
                  ],
                  s4Title: '4. Partage',
                  s4Bold: 'Nous ne vendons pas vos donn\xe9es.',
                  s4Prefix: 'Prestataires utilis\xe9s :',
                  s4Partners: [
                    { name: 'Supabase', desc: 'authentification et base de donn\xe9es' },
                    { name: 'RevenueCat', desc: 'achats/abonnements PRO' },
                    { name: 'Google AdMob', desc: 'publicit\xe9s (Free, Android)' },
                    { name: 'Sentry', desc: 'rapports de crash' },
                  ],
                  s5Title: '5. S\xe9curit\xe9',
                  s5Body:
                    'Les donn\xe9es locales restent sur votre appareil. Les donn\xe9es synchronis\xe9es (PRO) sont prot\xe9g\xe9es par chiffrement en transit et au repos.',
                  s6Title: '6. Vos droits',
                  s6Bullets: [
                    'Acc\xe9der \xe0 vos donn\xe9es (export)',
                    'Corriger des informations',
                    'Supprimer le compte et les donn\xe9es',
                    'Retirer votre consentement',
                  ],
                  s6DeleteAccountLabel: 'Supprimer le compte :',
                  s6DeleteAccountCta: 'cliquez ici',
                  s7Title: '7. Contact',
                  s7Body: 'Questions :',
                },
                de: {
                  title: 'Datenschutzerkl\xe4rung',
                  lastUpdated: 'Zuletzt aktualisiert',
                  back: 'Zur\xfcck',
                  s1Title: '1. Einleitung',
                  s1Body:
                    'NeverDrop („wir“, „unser“ oder die „App“) sch\xfctzt Ihre Privatsph\xe4re. Diese Erkl\xe4rung beschreibt, wie wir Informationen erfassen, verwenden und sch\xfctzen.',
                  s2Title: '2. Welche Daten wir erfassen',
                  s21Title: '2.1 Lokale Daten (auf Ihrem Ger\xe4t)',
                  s21Bullets: [
                    'Trainingsroutinen und \xdcbungen',
                    'Trainingsverlauf (S\xe4tze, Wiederholungen, Gewicht)',
                    'K\xf6rperma\xdfe',
                    'Shape‑Timeline‑Fotos (nur auf dem Ger\xe4t)',
                    'App‑Einstellungen',
                  ],
                  s22Title: '2.2 Cloud‑Daten (mit PRO‑Konto)',
                  s22Bullets: [
                    'E‑Mail (Authentifizierung)',
                    'Synchronisierte Trainingsdaten',
                    'Abo‑Status',
                  ],
                  s23Title: '2.3 Automatische Daten',
                  s23Bullets: ['Anonyme Crash‑Reports', 'Aggregierte Nutzungsdaten'],
                  s3Title: '3. Wof\xfcr wir Daten nutzen',
                  s3Bullets: [
                    'App‑Funktionen bereitstellen',
                    'Daten zwischen Ger\xe4ten synchronisieren (PRO)',
                    'Zahlungen verarbeiten',
                    'Wichtige E‑Mails senden',
                    'Bugs beheben',
                  ],
                  s4Title: '4. Weitergabe',
                  s4Bold: 'Wir verkaufen Ihre Daten nicht.',
                  s4Prefix: 'Genutzte Dienstleister:',
                  s4Partners: [
                    { name: 'Supabase', desc: 'Authentifizierung und Datenbank' },
                    { name: 'RevenueCat', desc: 'PRO‑K\xe4ufe/Abonnements' },
                    { name: 'Google AdMob', desc: 'Werbung (Free, Android)' },
                    { name: 'Sentry', desc: 'Crash‑Reports' },
                  ],
                  s5Title: '5. Sicherheit',
                  s5Body:
                    'Lokale Daten bleiben auf Ihrem Ger\xe4t. Synchronisierte Daten (PRO) sind durch Verschl\xfcsselung w\xe4hrend der \xdcbertragung und im Ruhezustand gesch\xfctzt.',
                  s6Title: '6. Ihre Rechte',
                  s6Bullets: [
                    'Zugriff auf Ihre Daten (Export)',
                    'Informationen korrigieren',
                    'Konto und Daten l\xf6schen',
                    'Einwilligung widerrufen',
                  ],
                  s6DeleteAccountLabel: 'Konto l\xf6schen:',
                  s6DeleteAccountCta: 'hier klicken',
                  s7Title: '7. Kontakt',
                  s7Body: 'Fragen:',
                },
              };
              return t[e ?? 'en'] ?? t.en;
            })(e),
            s = u[e ?? 'en'] ?? 'en-US';
          return (0, i.jsxs)('main', {
            className: 'min-h-screen bg-[#0a0a0f]',
            children: [
              i.jsx(m, { backLabel: t.back }),
              i.jsx('article', {
                className: 'pt-28 pb-20 px-4',
                children: (0, i.jsxs)('div', {
                  className: 'max-w-3xl mx-auto',
                  children: [
                    (0, i.jsxs)('div', {
                      className: 'mb-8',
                      children: [
                        i.jsx('span', {
                          className: 'text-[#06b6d4] font-bold text-sm tracking-widest',
                          children: 'LEGAL',
                        }),
                        i.jsx('h1', {
                          className: 'text-3xl md:text-4xl font-black text-white mt-2',
                          children: t.title,
                        }),
                        (0, i.jsxs)('p', {
                          className: 'text-gray-500 mt-2',
                          children: [t.lastUpdated, ': ', new Date().toLocaleDateString(s)],
                        }),
                      ],
                    }),
                    (0, i.jsxs)('div', {
                      className: 'space-y-6',
                      children: [
                        i.jsx(h, {
                          title: t.s1Title,
                          children: i.jsx('p', { children: t.s1Body }),
                        }),
                        (0, i.jsxs)(h, {
                          title: t.s2Title,
                          children: [
                            i.jsx('h3', {
                              className: 'text-white font-bold mt-4 mb-2',
                              children: t.s21Title,
                            }),
                            i.jsx('ul', {
                              className: 'list-disc list-inside space-y-1 text-gray-400',
                              children: t.s21Bullets.map((e) => i.jsx('li', { children: e }, e)),
                            }),
                            i.jsx('h3', {
                              className: 'text-white font-bold mt-6 mb-2',
                              children: t.s22Title,
                            }),
                            i.jsx('ul', {
                              className: 'list-disc list-inside space-y-1 text-gray-400',
                              children: t.s22Bullets.map((e) => i.jsx('li', { children: e }, e)),
                            }),
                            i.jsx('h3', {
                              className: 'text-white font-bold mt-6 mb-2',
                              children: t.s23Title,
                            }),
                            i.jsx('ul', {
                              className: 'list-disc list-inside space-y-1 text-gray-400',
                              children: t.s23Bullets.map((e) => i.jsx('li', { children: e }, e)),
                            }),
                          ],
                        }),
                        i.jsx(h, {
                          title: t.s3Title,
                          children: i.jsx('ul', {
                            className: 'list-disc list-inside space-y-1 text-gray-400',
                            children: t.s3Bullets.map((e) => i.jsx('li', { children: e }, e)),
                          }),
                        }),
                        (0, i.jsxs)(h, {
                          title: t.s4Title,
                          children: [
                            (0, i.jsxs)('p', {
                              className: 'mb-4',
                              children: [
                                i.jsx('strong', { className: 'text-white', children: t.s4Bold }),
                                ' ',
                                t.s4Prefix,
                              ],
                            }),
                            i.jsx('ul', {
                              className: 'list-disc list-inside space-y-1 text-gray-400',
                              children: t.s4Partners.map((e) =>
                                (0, i.jsxs)(
                                  'li',
                                  {
                                    children: [
                                      i.jsx('strong', {
                                        className: 'text-white',
                                        children: e.name,
                                      }),
                                      ' — ',
                                      e.desc,
                                    ],
                                  },
                                  e.name,
                                ),
                              ),
                            }),
                          ],
                        }),
                        i.jsx(h, {
                          title: t.s5Title,
                          children: i.jsx('p', { children: t.s5Body }),
                        }),
                        (0, i.jsxs)(h, {
                          title: t.s6Title,
                          children: [
                            i.jsx('ul', {
                              className: 'list-disc list-inside space-y-1 text-gray-400',
                              children: t.s6Bullets.map((e) => i.jsx('li', { children: e }, e)),
                            }),
                            (0, i.jsxs)('p', {
                              className: 'mt-4',
                              children: [
                                t.s6DeleteAccountLabel,
                                ' ',
                                i.jsx(n.default, {
                                  href: '/delete-account',
                                  className: 'text-[#06b6d4] hover:underline',
                                  children: t.s6DeleteAccountCta,
                                }),
                                '.',
                              ],
                            }),
                          ],
                        }),
                        i.jsx(h, {
                          title: t.s7Title,
                          children: (0, i.jsxs)('p', {
                            children: [
                              t.s7Body,
                              ' ',
                              i.jsx('a', {
                                href: 'mailto:support@neverdrop.app',
                                className: 'text-[#06b6d4] hover:underline',
                                children: 'support@neverdrop.app',
                              }),
                            ],
                          }),
                        }),
                      ],
                    }),
                    i.jsx(x, { label: t.back }),
                  ],
                }),
              }),
            ],
          });
        }
        function m({ backLabel: e }) {
          return i.jsx('nav', {
            className:
              'fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5',
            children: i.jsx('div', {
              className: 'max-w-4xl mx-auto px-4 py-4',
              children: (0, i.jsxs)('div', {
                className: 'flex items-center gap-4',
                children: [
                  i.jsx(o.ZP, { label: e }),
                  (0, i.jsxs)(n.default, {
                    href: '/',
                    className: 'flex items-center gap-3 min-w-0',
                    children: [
                      i.jsx(r.default, {
                        src: '/icon.png',
                        alt: 'NeverDrop',
                        width: 40,
                        height: 40,
                        className: 'rounded-xl shrink-0',
                      }),
                      i.jsx('span', {
                        className:
                          'font-black text-lg sm:text-xl tracking-[0.2em] text-white truncate',
                        children: 'NEVERDROP',
                      }),
                    ],
                  }),
                ],
              }),
            }),
          });
        }
        function h({ title: e, children: t }) {
          return (0, i.jsxs)('section', {
            className: 'bg-[#12121a] border border-white/5 rounded-2xl p-6',
            children: [
              i.jsx('h2', { className: 'text-xl font-bold text-[#06b6d4] mb-4', children: e }),
              i.jsx('div', { className: 'text-gray-400 leading-relaxed', children: t }),
            ],
          });
        }
        function x({ label: e }) {
          return i.jsx('div', {
            className: 'mt-12 pt-8 border-t border-white/5',
            children: (0, i.jsxs)(n.default, {
              href: '/',
              className:
                'text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2',
              children: [i.jsx('span', { children: '←' }), ' ', e],
            }),
          });
        }
      },
      6694: (e, t, s) => {
        'use strict';
        s.d(t, { ZP: () => o });
        var i = s(8570);
        let a = (0, i.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx`,
          ),
          { __esModule: r, $$typeof: n } = a;
        a.default;
        let o = (0, i.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx#default`,
        );
      },
      5902: (e, t, s) => {
        'use strict';
        s.d(t, { Fx: () => a, xy: () => n });
        let i = ['en', 'pt-BR', 'es', 'fr', 'de'],
          a = 'site_lang';
        function r(e) {
          if (!e) return null;
          let t = e.trim();
          if ('string' == typeof t && i.includes(t)) return t;
          let s = t.toLowerCase();
          return s.startsWith('pt')
            ? 'pt-BR'
            : s.startsWith('es')
            ? 'es'
            : s.startsWith('fr')
            ? 'fr'
            : s.startsWith('de')
            ? 'de'
            : s.startsWith('en')
            ? 'en'
            : null;
        }
        function n(e) {
          return (
            r(e.cookieLang ?? null) ||
            (function (e) {
              let t = (e ?? '').trim();
              if (!t) return 'en';
              for (let e of t
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, t) => {
                  let [s, ...i] = e.split(';').map((e) => e.trim()),
                    a = 1;
                  for (let e of i) {
                    let [t, s] = e.split('=').map((e) => e.trim());
                    if ('q' === t && s) {
                      let e = Number(s);
                      Number.isNaN(e) || (a = e);
                    }
                  }
                  return { range: s ?? '', q: a, index: t };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, t) => (t.q !== e.q ? t.q - e.q : e.index - t.index))) {
                let t = r(e.range);
                if (t) return t;
              }
              return 'en';
            })(e.acceptLanguageHeader ?? null)
          );
        }
      },
      7272: () => {},
    });
  var t = require('../../webpack-runtime.js');
  t.C(e);
  var s = (e) => t((t.s = e)),
    i = t.X(0, [428, 481, 404, 556], () => s(2507));
  module.exports = i;
})();
