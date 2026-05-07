(() => {
  var e = {};
  (e.id = 405),
    (e.ids = [405]),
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
      6961: (e, t, r) => {
        'use strict';
        r.r(t),
          r.d(t, {
            GlobalError: () => i.a,
            __next_app__: () => p,
            originalPathname: () => u,
            pages: () => c,
            routeModule: () => m,
            tree: () => d,
          }),
          r(8953),
          r(1506),
          r(5866);
        var a = r(3191),
          s = r(8716),
          n = r(7922),
          i = r.n(n),
          o = r(5231),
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
        r.d(t, l);
        let d = [
            '',
            {
              children: [
                'report-bug',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(r.bind(r, 8953)),
                        '/home/rog/mrRog/meu-app-treino/website/app/report-bug/page.tsx',
                      ],
                    },
                  ],
                },
                {},
              ],
            },
            {
              layout: [
                () => Promise.resolve().then(r.bind(r, 1506)),
                '/home/rog/mrRog/meu-app-treino/website/app/layout.tsx',
              ],
              'not-found': [
                () => Promise.resolve().then(r.t.bind(r, 5866, 23)),
                'next/dist/client/components/not-found-error',
              ],
            },
          ],
          c = ['/home/rog/mrRog/meu-app-treino/website/app/report-bug/page.tsx'],
          u = '/report-bug/page',
          p = { require: r, loadChunk: () => Promise.resolve() },
          m = new a.AppPageRouteModule({
            definition: {
              kind: s.x.APP_PAGE,
              page: '/report-bug/page',
              pathname: '/report-bug',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: d },
          });
      },
      5117: (e, t, r) => {
        Promise.resolve().then(r.bind(r, 4932)),
          Promise.resolve().then(r.t.bind(r, 2481, 23)),
          Promise.resolve().then(r.t.bind(r, 9404, 23));
      },
      9378: (e, t, r) => {
        Promise.resolve().then(r.t.bind(r, 2994, 23)),
          Promise.resolve().then(r.t.bind(r, 6114, 23)),
          Promise.resolve().then(r.t.bind(r, 9727, 23)),
          Promise.resolve().then(r.t.bind(r, 9671, 23)),
          Promise.resolve().then(r.t.bind(r, 1868, 23)),
          Promise.resolve().then(r.t.bind(r, 4759, 23));
      },
      1891: () => {},
      4932: (e, t, r) => {
        'use strict';
        r.d(t, { default: () => n });
        var a = r(326),
          s = r(5047);
        function n({ label: e, fallbackHref: t = '/', className: r }) {
          let n = (0, s.useRouter)();
          return (0, a.jsxs)('button', {
            type: 'button',
            onClick: () => {
              try {
                n.back();
              } catch {
                window.location.href = t;
              }
            },
            className:
              r ??
              'inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm font-semibold',
            'aria-label': e,
            title: e,
            children: [
              a.jsx('span', { 'aria-hidden': !0, children: '←' }),
              a.jsx('span', { className: 'hidden sm:inline', children: e }),
            ],
          });
        }
      },
      1506: (e, t, r) => {
        'use strict';
        r.r(t), r.d(t, { default: () => d, metadata: () => l });
        var a = r(9510),
          s = r(5384),
          n = r.n(s),
          i = r(1615);
        r(7272);
        var o = r(5902);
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
        function d({ children: e }) {
          let t = (0, o.xy)({
            acceptLanguageHeader: (0, i.headers)().get('accept-language'),
            cookieLang: i.cookies().get(o.Fx)?.value,
          });
          return a.jsx('html', {
            lang: t,
            children: a.jsx('body', { className: n().className, children: e }),
          });
        }
      },
      8953: (e, t, r) => {
        'use strict';
        r.r(t),
          r.d(t, {
            default: () => m,
            dynamic: () => c,
            fetchCache: () => p,
            metadata: () => d,
            revalidate: () => u,
          });
        var a = r(9510),
          s = r(1615),
          n = r(7710),
          i = r(7371),
          o = r(6694),
          l = r(5902);
        let d = {
            title: 'Reportar Bug - NeverDrop',
            description: 'Como reportar um bug do NeverDrop',
          },
          c = 'force-dynamic',
          u = 0,
          p = 'force-no-store';
        function m() {
          let e = (function (e) {
              let t = {
                'pt-BR': {
                  badge: 'BUG',
                  title: 'Reportar um bug',
                  subtitle:
                    'Quanto mais detalhes voc\xea enviar, mais r\xe1pido conseguimos corrigir.',
                  whatToSend: 'O que enviar',
                  bullets: [
                    'Passo a passo para reproduzir',
                    'O que voc\xea esperava que acontecesse',
                    'O que realmente aconteceu',
                    'Modelo do aparelho e vers\xe3o do Android',
                    'Vers\xe3o do app',
                    'Prints/grava\xe7\xe3o de tela (se poss\xedvel)',
                  ],
                  sendByEmail: 'Enviar por email',
                  sendByEmailSubtitle: 'Abra o email j\xe1 com um modelo pronto',
                  action: 'Reportar bug',
                  back: 'Voltar',
                  backSupport: 'Suporte',
                  contact: 'Contato',
                  mailSubject: '[NeverDrop] Relato de bug',
                  mailBodyLines: [
                    'Descreva o problema:',
                    '',
                    'Passo a passo para reproduzir:',
                    '1) ...',
                    '2) ...',
                    '3) ...',
                    '',
                    'Resultado esperado:',
                    '',
                    'Resultado atual:',
                    '',
                    'Aparelho/Android:',
                    'Ex: Samsung S23 / Android 14',
                    '',
                    'Vers\xe3o do app:',
                    'Ex: 1.0.0 (build ...)',
                    '',
                    'Anexos (se poss\xedvel):',
                    '- screenshot / screen recording',
                  ],
                },
                en: {
                  badge: 'BUG',
                  title: 'Report a bug',
                  subtitle: 'The more details you include, the faster we can fix it.',
                  whatToSend: 'What to include',
                  bullets: [
                    'Steps to reproduce',
                    'What you expected to happen',
                    'What actually happened',
                    'Device model and Android version',
                    'App version',
                    'Screenshots/screen recording (if possible)',
                  ],
                  sendByEmail: 'Send by email',
                  sendByEmailSubtitle: 'Open an email pre-filled with a template',
                  action: 'Report a bug',
                  back: 'Back',
                  backSupport: 'FAQ / Help',
                  contact: 'Contact',
                  mailSubject: '[NeverDrop] Bug report',
                  mailBodyLines: [
                    'Describe the issue:',
                    '',
                    'Steps to reproduce:',
                    '1) ...',
                    '2) ...',
                    '3) ...',
                    '',
                    'Expected result:',
                    '',
                    'Actual result:',
                    '',
                    'Device/Android:',
                    'e.g. Samsung S23 / Android 14',
                    '',
                    'App version:',
                    'e.g. 1.0.0 (build ...)',
                    '',
                    'Attachments (if possible):',
                    '- screenshot / screen recording',
                  ],
                },
                es: {
                  badge: 'BUG',
                  title: 'Reportar un error',
                  subtitle:
                    'Cuantos m\xe1s detalles incluyas, m\xe1s r\xe1pido podremos corregirlo.',
                  whatToSend: 'Qu\xe9 incluir',
                  bullets: [
                    'Pasos para reproducir',
                    'Qu\xe9 esperabas que ocurriera',
                    'Qu\xe9 ocurri\xf3 realmente',
                    'Modelo del dispositivo y versi\xf3n de Android',
                    'Versi\xf3n de la app',
                    'Capturas/grabaci\xf3n de pantalla (si es posible)',
                  ],
                  sendByEmail: 'Enviar por email',
                  sendByEmailSubtitle: 'Abre un email con un modelo listo',
                  action: 'Reportar error',
                  back: 'Volver',
                  backSupport: 'Ayuda',
                  contact: 'Contacto',
                  mailSubject: '[NeverDrop] Reporte de error',
                  mailBodyLines: [
                    'Describe el problema:',
                    '',
                    'Pasos para reproducir:',
                    '1) ...',
                    '2) ...',
                    '3) ...',
                    '',
                    'Resultado esperado:',
                    '',
                    'Resultado actual:',
                    '',
                    'Dispositivo/Android:',
                    'p. ej. Samsung S23 / Android 14',
                    '',
                    'Versi\xf3n de la app:',
                    'p. ej. 1.0.0 (build ...)',
                    '',
                    'Adjuntos (si es posible):',
                    '- captura / grabaci\xf3n de pantalla',
                  ],
                },
                fr: {
                  badge: 'BUG',
                  title: 'Signaler un bug',
                  subtitle: 'Plus vous donnez de d\xe9tails, plus vite nous pourrons corriger.',
                  whatToSend: '\xc0 inclure',
                  bullets: [
                    '\xc9tapes pour reproduire',
                    'Ce que vous attendiez',
                    'Ce qui s’est pass\xe9',
                    'Mod\xe8le de l’appareil et version Android',
                    'Version de l’app',
                    'Captures/vid\xe9o d’\xe9cran (si possible)',
                  ],
                  sendByEmail: 'Envoyer par email',
                  sendByEmailSubtitle: 'Ouvrez un email pr\xe9-rempli avec un mod\xe8le',
                  action: 'Signaler un bug',
                  back: 'Retour',
                  backSupport: 'Aide',
                  contact: 'Contact',
                  mailSubject: '[NeverDrop] Signalement de bug',
                  mailBodyLines: [
                    'D\xe9crivez le probl\xe8me :',
                    '',
                    '\xc9tapes pour reproduire :',
                    '1) ...',
                    '2) ...',
                    '3) ...',
                    '',
                    'R\xe9sultat attendu :',
                    '',
                    'R\xe9sultat actuel :',
                    '',
                    'Appareil/Android :',
                    'ex. Samsung S23 / Android 14',
                    '',
                    'Version de l’app :',
                    'ex. 1.0.0 (build ...)',
                    '',
                    'Pi\xe8ces jointes (si possible) :',
                    '- capture / enregistrement d’\xe9cran',
                  ],
                },
                de: {
                  badge: 'BUG',
                  title: 'Bug melden',
                  subtitle: 'Je mehr Details du angibst, desto schneller k\xf6nnen wir es beheben.',
                  whatToSend: 'Was angeben',
                  bullets: [
                    'Schritte zur Reproduktion',
                    'Was du erwartet hast',
                    'Was tats\xe4chlich passiert ist',
                    'Ger\xe4temodell und Android-Version',
                    'App-Version',
                    'Screenshots/Bildschirmaufnahme (wenn m\xf6glich)',
                  ],
                  sendByEmail: 'Per E-Mail senden',
                  sendByEmailSubtitle: '\xd6ffnet eine E-Mail mit einer Vorlage',
                  action: 'Bug melden',
                  back: 'Zur\xfcck',
                  backSupport: 'Hilfe',
                  contact: 'Kontakt',
                  mailSubject: '[NeverDrop] Bug melden',
                  mailBodyLines: [
                    'Beschreibe das Problem:',
                    '',
                    'Schritte zur Reproduktion:',
                    '1) ...',
                    '2) ...',
                    '3) ...',
                    '',
                    'Erwartetes Ergebnis:',
                    '',
                    'Tats\xe4chliches Ergebnis:',
                    '',
                    'Ger\xe4t/Android:',
                    'z. B. Samsung S23 / Android 14',
                    '',
                    'App-Version:',
                    'z. B. 1.0.0 (build ...)',
                    '',
                    'Anh\xe4nge (wenn m\xf6glich):',
                    '- Screenshot / Bildschirmaufnahme',
                  ],
                },
              };
              return t[e ?? 'en'] ?? t.en;
            })(
              (0, l.xy)({
                acceptLanguageHeader: (0, s.headers)().get('accept-language'),
                cookieLang: s.cookies().get(l.Fx)?.value,
              }),
            ),
            t = encodeURIComponent(e.mailSubject),
            r = encodeURIComponent(e.mailBodyLines.join('\n'));
          return (0, a.jsxs)('main', {
            className: 'min-h-screen bg-[#0a0a0f]',
            children: [
              a.jsx(b, { backLabel: e.back }),
              a.jsx('article', {
                className: 'pt-28 pb-20 px-4',
                children: (0, a.jsxs)('div', {
                  className: 'max-w-3xl mx-auto',
                  children: [
                    (0, a.jsxs)('div', {
                      className: 'mb-12 text-center',
                      children: [
                        a.jsx('span', {
                          className: 'text-[#06b6d4] font-bold text-sm tracking-widest',
                          children: e.badge,
                        }),
                        a.jsx('h1', {
                          className: 'text-3xl md:text-4xl font-black text-white mt-2',
                          children: e.title,
                        }),
                        a.jsx('p', {
                          className: 'text-gray-400 mt-4 max-w-xl mx-auto',
                          children: e.subtitle,
                        }),
                      ],
                    }),
                    (0, a.jsxs)('div', {
                      className: 'bg-[#12121a] border border-white/5 rounded-2xl p-6 mb-8',
                      children: [
                        a.jsx('h2', {
                          className: 'text-xl font-bold text-[#06b6d4] mb-4',
                          children: e.whatToSend,
                        }),
                        a.jsx('ul', {
                          className: 'list-disc list-inside space-y-2 text-gray-400',
                          children: e.bullets.map((e) => a.jsx('li', { children: e }, e)),
                        }),
                      ],
                    }),
                    (0, a.jsxs)('div', {
                      className:
                        'bg-gradient-to-br from-[#06b6d4]/10 to-[#3b82f6]/10 border border-[#06b6d4]/20 rounded-3xl p-8 text-center',
                      children: [
                        a.jsx('div', {
                          className:
                            'w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-4 flex items-center justify-center',
                          children: a.jsx('span', {
                            className: 'text-3xl',
                            children: '\uD83D\uDC1B',
                          }),
                        }),
                        a.jsx('h2', {
                          className: 'text-2xl font-bold text-white mb-2',
                          children: e.sendByEmail,
                        }),
                        a.jsx('p', {
                          className: 'text-gray-400 mb-6',
                          children: e.sendByEmailSubtitle,
                        }),
                        (0, a.jsxs)('a', {
                          href: `mailto:support@neverdrop.app?subject=${t}&body=${r}`,
                          className:
                            'inline-flex items-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all',
                          children: [
                            a.jsx('svg', {
                              className: 'w-5 h-5',
                              fill: 'none',
                              stroke: 'currentColor',
                              viewBox: '0 0 24 24',
                              children: a.jsx('path', {
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
                              }),
                            }),
                            e.action,
                          ],
                        }),
                      ],
                    }),
                    a.jsx(x, { backSupport: e.backSupport, contact: e.contact }),
                  ],
                }),
              }),
            ],
          });
        }
        function b({ backLabel: e }) {
          return a.jsx('nav', {
            className:
              'fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5',
            children: a.jsx('div', {
              className: 'max-w-4xl mx-auto px-4 py-4',
              children: (0, a.jsxs)('div', {
                className: 'flex items-center gap-4',
                children: [
                  a.jsx(o.ZP, { label: e }),
                  (0, a.jsxs)(i.default, {
                    href: '/',
                    className: 'flex items-center gap-3 min-w-0',
                    children: [
                      a.jsx(n.default, {
                        src: '/icon.png',
                        alt: 'NeverDrop',
                        width: 40,
                        height: 40,
                        className: 'rounded-xl shrink-0',
                      }),
                      a.jsx('span', {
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
        function x({ backSupport: e, contact: t }) {
          return (0, a.jsxs)('div', {
            className:
              'mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-6 flex-wrap',
            children: [
              (0, a.jsxs)(i.default, {
                href: '/support',
                className:
                  'text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2',
                children: [a.jsx('span', { children: '←' }), ' ', e],
              }),
              a.jsx(i.default, {
                href: '/contact',
                className:
                  'text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2',
                children: t,
              }),
            ],
          });
        }
      },
      6694: (e, t, r) => {
        'use strict';
        r.d(t, { ZP: () => o });
        var a = r(8570);
        let s = (0, a.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx`,
          ),
          { __esModule: n, $$typeof: i } = s;
        s.default;
        let o = (0, a.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx#default`,
        );
      },
      5902: (e, t, r) => {
        'use strict';
        r.d(t, { Fx: () => s, xy: () => i });
        let a = ['en', 'pt-BR', 'es', 'fr', 'de'],
          s = 'site_lang';
        function n(e) {
          if (!e) return null;
          let t = e.trim();
          if ('string' == typeof t && a.includes(t)) return t;
          let r = t.toLowerCase();
          return r.startsWith('pt')
            ? 'pt-BR'
            : r.startsWith('es')
            ? 'es'
            : r.startsWith('fr')
            ? 'fr'
            : r.startsWith('de')
            ? 'de'
            : r.startsWith('en')
            ? 'en'
            : null;
        }
        function i(e) {
          return (
            n(e.cookieLang ?? null) ||
            (function (e) {
              let t = (e ?? '').trim();
              if (!t) return 'en';
              for (let e of t
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, t) => {
                  let [r, ...a] = e.split(';').map((e) => e.trim()),
                    s = 1;
                  for (let e of a) {
                    let [t, r] = e.split('=').map((e) => e.trim());
                    if ('q' === t && r) {
                      let e = Number(r);
                      Number.isNaN(e) || (s = e);
                    }
                  }
                  return { range: r ?? '', q: s, index: t };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, t) => (t.q !== e.q ? t.q - e.q : e.index - t.index))) {
                let t = n(e.range);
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
  var r = (e) => t((t.s = e)),
    a = t.X(0, [428, 481, 404, 556], () => r(6961));
  module.exports = a;
})();
