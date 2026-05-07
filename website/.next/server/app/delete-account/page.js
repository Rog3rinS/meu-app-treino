(() => {
  var e = {};
  (e.id = 610),
    (e.ids = [610]),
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
      3502: (e, t, s) => {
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
          s(5557),
          s(1506),
          s(5866);
        var i = s(3191),
          r = s(8716),
          a = s(7922),
          n = s.n(a),
          l = s(5231),
          o = {};
        for (let e in l)
          0 >
            [
              'default',
              'tree',
              'pages',
              'GlobalError',
              'originalPathname',
              '__next_app__',
              'routeModule',
            ].indexOf(e) && (o[e] = () => l[e]);
        s.d(t, o);
        let c = [
            '',
            {
              children: [
                'delete-account',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(s.bind(s, 5557)),
                        '/home/rog/mrRog/meu-app-treino/website/app/delete-account/page.tsx',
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
          d = ['/home/rog/mrRog/meu-app-treino/website/app/delete-account/page.tsx'],
          u = '/delete-account/page',
          p = { require: s, loadChunk: () => Promise.resolve() },
          m = new i.AppPageRouteModule({
            definition: {
              kind: r.x.APP_PAGE,
              page: '/delete-account/page',
              pathname: '/delete-account',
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
        s.d(t, { default: () => a });
        var i = s(326),
          r = s(5047);
        function a({ label: e, fallbackHref: t = '/', className: s }) {
          let a = (0, r.useRouter)();
          return (0, i.jsxs)('button', {
            type: 'button',
            onClick: () => {
              try {
                a.back();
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
      5557: (e, t, s) => {
        'use strict';
        s.r(t), s.d(t, { default: () => u, dynamic: () => d, metadata: () => c });
        var i = s(9510),
          r = s(1615),
          a = s(7710),
          n = s(7371),
          l = s(6694),
          o = s(5902);
        let c = {
            title: 'Excluir Conta - NeverDrop',
            description: 'Instru\xe7\xf5es para exclus\xe3o de conta no NeverDrop',
          },
          d = 'force-dynamic';
        function u() {
          let e = (function (e) {
            let t = {
              'pt-BR': {
                title: 'Excluir Conta',
                subtitle: 'Siga as instru\xe7\xf5es para excluir sua conta permanentemente.',
                irreversibleTitle: 'A\xe7\xe3o irrevers\xedvel',
                irreversibleBodyPrefix: 'Exclus\xe3o',
                irreversibleBodyBold: 'permanente',
                irreversibleBodySuffix: 'Dados removidos:',
                deletedBullets: [
                  'Hist\xf3rico de treinos sincronizado',
                  'Rotinas na nuvem',
                  'Configura\xe7\xf5es de conta',
                  'Status PRO (n\xe3o reembols\xe1vel)',
                ],
                howToTitle: 'Como excluir',
                step1Title: 'Abra o NeverDrop',
                step1Body: 'Certifique-se de estar logado na conta correta.',
                step2Title: 'V\xe1 em Configura\xe7\xf5es',
                step2Body: 'Perfil → Configura\xe7\xf5es (⚙️)',
                step3Title: 'Dados e Privacidade',
                step3Body: 'Role at\xe9 a se\xe7\xe3o de dados.',
                step4Title: 'Excluir conta',
                step4Body: 'Confirme e siga as instru\xe7\xf5es.',
                cantAccessTitle: 'N\xe3o consegue acessar?',
                cantAccessBody: 'Envie email com o endere\xe7o da conta que deseja excluir.',
                mailSubject: 'Exclus\xe3o de conta',
                mailBodyTemplate: 'Email da conta: [SEU EMAIL]',
                mailCta: 'Enviar solicita\xe7\xe3o',
                localDataTitle: 'Dados locais',
                localDataBody:
                  'Exclus\xe3o remove apenas dados da nuvem. Dados locais permanecem at\xe9 desinstalar o app.',
                back: 'Voltar',
              },
              en: {
                title: 'Delete Account',
                subtitle: 'Follow the steps below to permanently delete your account.',
                irreversibleTitle: 'Irreversible action',
                irreversibleBodyPrefix: 'Deletion is',
                irreversibleBodyBold: 'permanent',
                irreversibleBodySuffix: 'Data removed includes:',
                deletedBullets: [
                  'Synced workout history',
                  'Cloud routines',
                  'Account settings',
                  'PRO status (non-refundable)',
                ],
                howToTitle: 'How to delete',
                step1Title: 'Open NeverDrop',
                step1Body: 'Make sure you are signed in to the correct account.',
                step2Title: 'Go to Settings',
                step2Body: 'Profile → Settings (⚙️)',
                step3Title: 'Data & Privacy',
                step3Body: 'Scroll to the data section.',
                step4Title: 'Delete account',
                step4Body: 'Confirm and follow the instructions.',
                cantAccessTitle: "Can't access the app?",
                cantAccessBody: 'Email us with the account email you want to delete.',
                mailSubject: 'Account deletion',
                mailBodyTemplate: 'Account email: [YOUR EMAIL]',
                mailCta: 'Send request',
                localDataTitle: 'Local data',
                localDataBody:
                  'Deleting your account removes cloud data only. Local data stays until you uninstall the app.',
                back: 'Back',
              },
              es: {
                title: 'Eliminar cuenta',
                subtitle: 'Sigue los pasos para eliminar tu cuenta de forma permanente.',
                irreversibleTitle: 'Acci\xf3n irreversible',
                irreversibleBodyPrefix: 'La eliminaci\xf3n es',
                irreversibleBodyBold: 'permanente',
                irreversibleBodySuffix: 'Se eliminar\xe1n los datos:',
                deletedBullets: [
                  'Historial sincronizado',
                  'Rutinas en la nube',
                  'Configuraci\xf3n de la cuenta',
                  'Estado PRO (no reembolsable)',
                ],
                howToTitle: 'C\xf3mo eliminar',
                step1Title: 'Abre NeverDrop',
                step1Body: 'Aseg\xfarate de iniciar sesi\xf3n en la cuenta correcta.',
                step2Title: 'Ve a Configuraci\xf3n',
                step2Body: 'Perfil → Configuraci\xf3n (⚙️)',
                step3Title: 'Datos y privacidad',
                step3Body: 'Despl\xe1zate hasta la secci\xf3n de datos.',
                step4Title: 'Eliminar cuenta',
                step4Body: 'Confirma y sigue las instrucciones.',
                cantAccessTitle: '\xbfNo puedes acceder?',
                cantAccessBody:
                  'Env\xedanos un email con el correo de la cuenta que deseas eliminar.',
                mailSubject: 'Eliminaci\xf3n de cuenta',
                mailBodyTemplate: 'Email de la cuenta: [TU EMAIL]',
                mailCta: 'Enviar solicitud',
                localDataTitle: 'Datos locales',
                localDataBody:
                  'Eliminar la cuenta borra solo los datos en la nube. Los datos locales permanecen hasta desinstalar la app.',
                back: 'Volver',
              },
              fr: {
                title: 'Supprimer le compte',
                subtitle: 'Suivez les \xe9tapes pour supprimer votre compte d\xe9finitivement.',
                irreversibleTitle: 'Action irr\xe9versible',
                irreversibleBodyPrefix: 'La suppression est',
                irreversibleBodyBold: 'd\xe9finitive',
                irreversibleBodySuffix: 'Donn\xe9es supprim\xe9es :',
                deletedBullets: [
                  'Historique synchronis\xe9',
                  'Routines dans le cloud',
                  'Param\xe8tres du compte',
                  'Statut PRO (non remboursable)',
                ],
                howToTitle: 'Comment supprimer',
                step1Title: 'Ouvrez NeverDrop',
                step1Body: 'Assurez-vous d’\xeatre connect\xe9 au bon compte.',
                step2Title: 'Allez dans Param\xe8tres',
                step2Body: 'Profil → Param\xe8tres (⚙️)',
                step3Title: 'Donn\xe9es et confidentialit\xe9',
                step3Body: 'Faites d\xe9filer jusqu’\xe0 la section des donn\xe9es.',
                step4Title: 'Supprimer le compte',
                step4Body: 'Confirmez et suivez les instructions.',
                cantAccessTitle: "Vous n'arrivez pas \xe0 acc\xe9der \xe0 l'app ?",
                cantAccessBody: 'Envoyez-nous un email avec l’adresse du compte \xe0 supprimer.',
                mailSubject: 'Suppression de compte',
                mailBodyTemplate: 'Email du compte : [VOTRE EMAIL]',
                mailCta: 'Envoyer la demande',
                localDataTitle: 'Donn\xe9es locales',
                localDataBody:
                  'La suppression du compte supprime uniquement les donn\xe9es cloud. Les donn\xe9es locales restent jusqu’\xe0 d\xe9sinstallation.',
                back: 'Retour',
              },
              de: {
                title: 'Konto l\xf6schen',
                subtitle: 'Folgen Sie den Schritten, um Ihr Konto dauerhaft zu l\xf6schen.',
                irreversibleTitle: 'Unwiderrufliche Aktion',
                irreversibleBodyPrefix: 'Die L\xf6schung ist',
                irreversibleBodyBold: 'dauerhaft',
                irreversibleBodySuffix: 'Folgende Daten werden entfernt:',
                deletedBullets: [
                  'Synchronisierter Trainingsverlauf',
                  'Cloud‑Routinen',
                  'Kontoeinstellungen',
                  'PRO‑Status (nicht erstattungsf\xe4hig)',
                ],
                howToTitle: 'So l\xf6schen Sie Ihr Konto',
                step1Title: 'NeverDrop \xf6ffnen',
                step1Body: 'Stellen Sie sicher, dass Sie im richtigen Konto angemeldet sind.',
                step2Title: 'Zu Einstellungen gehen',
                step2Body: 'Profil → Einstellungen (⚙️)',
                step3Title: 'Daten & Datenschutz',
                step3Body: 'Scrollen Sie zum Daten‑Bereich.',
                step4Title: 'Konto l\xf6schen',
                step4Body: 'Best\xe4tigen Sie und folgen Sie den Anweisungen.',
                cantAccessTitle: 'Kein Zugriff m\xf6glich?',
                cantAccessBody:
                  'Senden Sie uns eine E‑Mail mit der Adresse des Kontos, das Sie l\xf6schen m\xf6chten.',
                mailSubject: 'Kontol\xf6schung',
                mailBodyTemplate: 'Konto‑E-Mail: [IHRE E‑MAIL]',
                mailCta: 'Anfrage senden',
                localDataTitle: 'Lokale Daten',
                localDataBody:
                  'Das L\xf6schen entfernt nur Cloud‑Daten. Lokale Daten bleiben, bis Sie die App deinstallieren.',
                back: 'Zur\xfcck',
              },
            };
            return t[e ?? 'en'] ?? t.en;
          })(
            (0, o.xy)({
              acceptLanguageHeader: (0, r.headers)().get('accept-language'),
              cookieLang: r.cookies().get(o.Fx)?.value,
            }),
          );
          return (0, i.jsxs)('main', {
            className: 'min-h-screen bg-[#0a0a0f]',
            children: [
              i.jsx(p, { backLabel: e.back }),
              i.jsx('article', {
                className: 'pt-28 pb-20 px-4',
                children: (0, i.jsxs)('div', {
                  className: 'max-w-2xl mx-auto',
                  children: [
                    (0, i.jsxs)('div', {
                      className: 'mb-12 text-center',
                      children: [
                        i.jsx('div', {
                          className:
                            'w-20 h-20 bg-red-500/10 border border-red-500/30 rounded-2xl mx-auto mb-6 flex items-center justify-center',
                          children: i.jsx('span', {
                            className: 'text-4xl',
                            children: '\uD83D\uDDD1️',
                          }),
                        }),
                        i.jsx('h1', {
                          className: 'text-3xl md:text-4xl font-black text-white',
                          children: e.title,
                        }),
                        i.jsx('p', {
                          className: 'text-gray-400 mt-4 max-w-lg mx-auto',
                          children: e.subtitle,
                        }),
                      ],
                    }),
                    i.jsx('div', {
                      className: 'bg-red-500/10 border border-red-500/30 rounded-2xl p-6 mb-8',
                      children: (0, i.jsxs)('div', {
                        className: 'flex items-start gap-4',
                        children: [
                          i.jsx('span', { className: 'text-2xl', children: '⚠️' }),
                          (0, i.jsxs)('div', {
                            children: [
                              i.jsx('h3', {
                                className: 'text-red-400 font-bold mb-2',
                                children: e.irreversibleTitle,
                              }),
                              (0, i.jsxs)('p', {
                                className: 'text-gray-400',
                                children: [
                                  e.irreversibleBodyPrefix,
                                  ' ',
                                  i.jsx('strong', {
                                    className: 'text-white',
                                    children: e.irreversibleBodyBold,
                                  }),
                                  '. ',
                                  e.irreversibleBodySuffix,
                                ],
                              }),
                              i.jsx('ul', {
                                className: 'list-disc list-inside mt-3 text-gray-400 space-y-1',
                                children: e.deletedBullets.map((e) =>
                                  i.jsx('li', { children: e }, e),
                                ),
                              }),
                            ],
                          }),
                        ],
                      }),
                    }),
                    (0, i.jsxs)('div', {
                      className: 'bg-[#12121a] border border-white/5 rounded-2xl p-8 mb-8',
                      children: [
                        i.jsx('h2', {
                          className: 'text-xl font-bold text-[#06b6d4] mb-6',
                          children: e.howToTitle,
                        }),
                        (0, i.jsxs)('div', {
                          className: 'space-y-6',
                          children: [
                            i.jsx(m, { number: 1, title: e.step1Title, children: e.step1Body }),
                            i.jsx(m, { number: 2, title: e.step2Title, children: e.step2Body }),
                            i.jsx(m, { number: 3, title: e.step3Title, children: e.step3Body }),
                            i.jsx(m, { number: 4, title: e.step4Title, children: e.step4Body }),
                          ],
                        }),
                      ],
                    }),
                    (0, i.jsxs)('div', {
                      className: 'bg-[#12121a] border border-white/5 rounded-2xl p-8 mb-8',
                      children: [
                        i.jsx('h2', {
                          className: 'text-xl font-bold text-white mb-4',
                          children: e.cantAccessTitle,
                        }),
                        i.jsx('p', { className: 'text-gray-400 mb-6', children: e.cantAccessBody }),
                        (0, i.jsxs)('a', {
                          href: `mailto:support@neverdrop.app?subject=${encodeURIComponent(
                            e.mailSubject,
                          )}&body=${encodeURIComponent(e.mailBodyTemplate)}`,
                          className:
                            'inline-flex items-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-all',
                          children: [
                            i.jsx('svg', {
                              className: 'w-5 h-5',
                              fill: 'none',
                              stroke: 'currentColor',
                              viewBox: '0 0 24 24',
                              children: i.jsx('path', {
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
                              }),
                            }),
                            e.mailCta,
                          ],
                        }),
                      ],
                    }),
                    i.jsx('div', {
                      className: 'bg-[#06b6d4]/10 border border-[#06b6d4]/30 rounded-2xl p-6',
                      children: (0, i.jsxs)('div', {
                        className: 'flex items-start gap-4',
                        children: [
                          i.jsx('span', { className: 'text-2xl', children: '\uD83D\uDCA1' }),
                          (0, i.jsxs)('div', {
                            children: [
                              i.jsx('h3', {
                                className: 'text-[#06b6d4] font-bold mb-2',
                                children: e.localDataTitle,
                              }),
                              i.jsx('p', { className: 'text-gray-400', children: e.localDataBody }),
                            ],
                          }),
                        ],
                      }),
                    }),
                    i.jsx(x, { label: e.back }),
                  ],
                }),
              }),
            ],
          });
        }
        function p({ backLabel: e }) {
          return i.jsx('nav', {
            className:
              'fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5',
            children: i.jsx('div', {
              className: 'max-w-4xl mx-auto px-4 py-4',
              children: (0, i.jsxs)('div', {
                className: 'flex items-center gap-4',
                children: [
                  i.jsx(l.ZP, { label: e }),
                  (0, i.jsxs)(n.default, {
                    href: '/',
                    className: 'flex items-center gap-3 min-w-0',
                    children: [
                      i.jsx(a.default, {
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
        function m({ number: e, title: t, children: s }) {
          return (0, i.jsxs)('div', {
            className: 'flex gap-4',
            children: [
              i.jsx('div', {
                className:
                  'flex-shrink-0 w-8 h-8 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-lg flex items-center justify-center',
                children: i.jsx('span', {
                  className: 'text-white font-black text-sm',
                  children: e,
                }),
              }),
              (0, i.jsxs)('div', {
                children: [
                  i.jsx('h3', { className: 'text-white font-bold mb-1', children: t }),
                  i.jsx('p', { className: 'text-gray-400', children: s }),
                ],
              }),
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
      1506: (e, t, s) => {
        'use strict';
        s.r(t), s.d(t, { default: () => c, metadata: () => o });
        var i = s(9510),
          r = s(5384),
          a = s.n(r),
          n = s(1615);
        s(7272);
        var l = s(5902);
        let o = {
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
          let t = (0, l.xy)({
            acceptLanguageHeader: (0, n.headers)().get('accept-language'),
            cookieLang: n.cookies().get(l.Fx)?.value,
          });
          return i.jsx('html', {
            lang: t,
            children: i.jsx('body', { className: a().className, children: e }),
          });
        }
      },
      6694: (e, t, s) => {
        'use strict';
        s.d(t, { ZP: () => l });
        var i = s(8570);
        let r = (0, i.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx`,
          ),
          { __esModule: a, $$typeof: n } = r;
        r.default;
        let l = (0, i.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx#default`,
        );
      },
      5902: (e, t, s) => {
        'use strict';
        s.d(t, { Fx: () => r, xy: () => n });
        let i = ['en', 'pt-BR', 'es', 'fr', 'de'],
          r = 'site_lang';
        function a(e) {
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
            a(e.cookieLang ?? null) ||
            (function (e) {
              let t = (e ?? '').trim();
              if (!t) return 'en';
              for (let e of t
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, t) => {
                  let [s, ...i] = e.split(';').map((e) => e.trim()),
                    r = 1;
                  for (let e of i) {
                    let [t, s] = e.split('=').map((e) => e.trim());
                    if ('q' === t && s) {
                      let e = Number(s);
                      Number.isNaN(e) || (r = e);
                    }
                  }
                  return { range: s ?? '', q: r, index: t };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, t) => (t.q !== e.q ? t.q - e.q : e.index - t.index))) {
                let t = a(e.range);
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
    i = t.X(0, [428, 481, 404, 556], () => s(3502));
  module.exports = i;
})();
