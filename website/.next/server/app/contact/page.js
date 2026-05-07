(() => {
  var e = {};
  (e.id = 327),
    (e.ids = [327]),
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
      8422: (e, t, r) => {
        'use strict';
        r.r(t),
          r.d(t, {
            GlobalError: () => o.a,
            __next_app__: () => p,
            originalPathname: () => u,
            pages: () => d,
            routeModule: () => m,
            tree: () => c,
          }),
          r(3871),
          r(1506),
          r(5866);
        var a = r(3191),
          n = r(8716),
          s = r(7922),
          o = r.n(s),
          i = r(5231),
          l = {};
        for (let e in i)
          0 >
            [
              'default',
              'tree',
              'pages',
              'GlobalError',
              'originalPathname',
              '__next_app__',
              'routeModule',
            ].indexOf(e) && (l[e] = () => i[e]);
        r.d(t, l);
        let c = [
            '',
            {
              children: [
                'contact',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(r.bind(r, 3871)),
                        '/home/rog/mrRog/meu-app-treino/website/app/contact/page.tsx',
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
          d = ['/home/rog/mrRog/meu-app-treino/website/app/contact/page.tsx'],
          u = '/contact/page',
          p = { require: r, loadChunk: () => Promise.resolve() },
          m = new a.AppPageRouteModule({
            definition: {
              kind: n.x.APP_PAGE,
              page: '/contact/page',
              pathname: '/contact',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: c },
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
        r.d(t, { default: () => s });
        var a = r(326),
          n = r(5047);
        function s({ label: e, fallbackHref: t = '/', className: r }) {
          let s = (0, n.useRouter)();
          return (0, a.jsxs)('button', {
            type: 'button',
            onClick: () => {
              try {
                s.back();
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
      3871: (e, t, r) => {
        'use strict';
        r.r(t),
          r.d(t, {
            default: () => m,
            dynamic: () => d,
            fetchCache: () => p,
            metadata: () => c,
            revalidate: () => u,
          });
        var a = r(9510),
          n = r(1615),
          s = r(7710),
          o = r(7371),
          i = r(6694),
          l = r(5902);
        let c = {
            title: 'Contato - NeverDrop',
            description: 'Entre em contato com o suporte do NeverDrop',
          },
          d = 'force-dynamic',
          u = 0,
          p = 'force-no-store';
        function m() {
          let e = (function (e) {
            let t = {
              'pt-BR': {
                badge: 'CONTATO',
                title: 'Fale com a gente',
                subtitle:
                  'Precisa de ajuda, tem uma sugest\xe3o ou quer tirar uma d\xfavida? Responderemos o mais r\xe1pido poss\xedvel.',
                cardTitle: 'Email do suporte',
                cardSubtitle: 'Respondemos em at\xe9 24h \xfateis',
                footerPrefix: 'Para reportar um bug, use a p\xe1gina',
                footerLink: 'Reportar bug',
                back: 'Voltar para Suporte',
              },
              en: {
                badge: 'CONTACT',
                title: 'Contact us',
                subtitle:
                  'Need help, have a suggestion, or a question? We’ll reply as soon as possible.',
                cardTitle: 'Support email',
                cardSubtitle: 'We reply within 1 business day',
                footerPrefix: 'To report a bug, use the page',
                footerLink: 'Report a bug',
                back: 'Back to Help',
              },
              es: {
                badge: 'CONTACTO',
                title: 'Cont\xe1ctanos',
                subtitle:
                  '\xbfNecesitas ayuda, tienes una sugerencia o una pregunta? Responderemos lo antes posible.',
                cardTitle: 'Email de soporte',
                cardSubtitle: 'Respondemos en 1 d\xeda h\xe1bil',
                footerPrefix: 'Para reportar un error, usa la p\xe1gina',
                footerLink: 'Reportar un error',
                back: 'Volver a Ayuda',
              },
              fr: {
                badge: 'CONTACT',
                title: 'Nous contacter',
                subtitle:
                  'Besoin d’aide, une suggestion ou une question ? Nous r\xe9pondrons au plus vite.',
                cardTitle: 'Email du support',
                cardSubtitle: 'R\xe9ponse sous 1 jour ouvr\xe9',
                footerPrefix: 'Pour signaler un bug, utilisez la page',
                footerLink: 'Signaler un bug',
                back: 'Retour \xe0 l’aide',
              },
              de: {
                badge: 'KONTAKT',
                title: 'Kontakt',
                subtitle:
                  'Brauchst du Hilfe, hast du einen Vorschlag oder eine Frage? Wir antworten so schnell wie m\xf6glich.',
                cardTitle: 'Support‑E-Mail',
                cardSubtitle: 'Antwort innerhalb von 1 Werktag',
                footerPrefix: 'Um einen Bug zu melden, nutze die Seite',
                footerLink: 'Bug melden',
                back: 'Zur\xfcck zur Hilfe',
              },
            };
            return t[e ?? 'en'] ?? t.en;
          })(
            (0, l.xy)({
              acceptLanguageHeader: (0, n.headers)().get('accept-language'),
              cookieLang: n.cookies().get(l.Fx)?.value,
            }),
          );
          return (0, a.jsxs)('main', {
            className: 'min-h-screen bg-[#0a0a0f]',
            children: [
              a.jsx(x, { backLabel: e.back }),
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
                      className:
                        'bg-gradient-to-br from-[#06b6d4]/10 to-[#3b82f6]/10 border border-[#06b6d4]/20 rounded-3xl p-8 text-center',
                      children: [
                        a.jsx('div', {
                          className:
                            'w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-4 flex items-center justify-center',
                          children: a.jsx('span', { className: 'text-3xl', children: '✉️' }),
                        }),
                        a.jsx('h2', {
                          className: 'text-2xl font-bold text-white mb-2',
                          children: e.cardTitle,
                        }),
                        a.jsx('p', { className: 'text-gray-400 mb-6', children: e.cardSubtitle }),
                        (0, a.jsxs)('a', {
                          href: 'mailto:support@neverdrop.app',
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
                            'support@neverdrop.app',
                          ],
                        }),
                      ],
                    }),
                    a.jsx('div', {
                      className: 'mt-10 text-center',
                      children: (0, a.jsxs)('p', {
                        className: 'text-gray-500 text-sm',
                        children: [
                          e.footerPrefix,
                          ' ',
                          a.jsx(o.default, {
                            href: '/report-bug',
                            className: 'text-[#06b6d4] hover:underline',
                            children: e.footerLink,
                          }),
                          '.',
                        ],
                      }),
                    }),
                    a.jsx(g, { label: e.back }),
                  ],
                }),
              }),
            ],
          });
        }
        function x({ backLabel: e }) {
          return a.jsx('nav', {
            className:
              'fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5',
            children: a.jsx('div', {
              className: 'max-w-4xl mx-auto px-4 py-4',
              children: (0, a.jsxs)('div', {
                className: 'flex items-center gap-4',
                children: [
                  a.jsx(i.ZP, { label: e }),
                  (0, a.jsxs)(o.default, {
                    href: '/',
                    className: 'flex items-center gap-3 min-w-0',
                    children: [
                      a.jsx(s.default, {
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
        function g({ label: e }) {
          return a.jsx('div', {
            className: 'mt-12 pt-8 border-t border-white/5',
            children: (0, a.jsxs)(o.default, {
              href: '/support',
              className:
                'text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2',
              children: [a.jsx('span', { children: '←' }), ' ', e],
            }),
          });
        }
      },
      1506: (e, t, r) => {
        'use strict';
        r.r(t), r.d(t, { default: () => c, metadata: () => l });
        var a = r(9510),
          n = r(5384),
          s = r.n(n),
          o = r(1615);
        r(7272);
        var i = r(5902);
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
          let t = (0, i.xy)({
            acceptLanguageHeader: (0, o.headers)().get('accept-language'),
            cookieLang: o.cookies().get(i.Fx)?.value,
          });
          return a.jsx('html', {
            lang: t,
            children: a.jsx('body', { className: s().className, children: e }),
          });
        }
      },
      6694: (e, t, r) => {
        'use strict';
        r.d(t, { ZP: () => i });
        var a = r(8570);
        let n = (0, a.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx`,
          ),
          { __esModule: s, $$typeof: o } = n;
        n.default;
        let i = (0, a.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx#default`,
        );
      },
      5902: (e, t, r) => {
        'use strict';
        r.d(t, { Fx: () => n, xy: () => o });
        let a = ['en', 'pt-BR', 'es', 'fr', 'de'],
          n = 'site_lang';
        function s(e) {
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
        function o(e) {
          return (
            s(e.cookieLang ?? null) ||
            (function (e) {
              let t = (e ?? '').trim();
              if (!t) return 'en';
              for (let e of t
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, t) => {
                  let [r, ...a] = e.split(';').map((e) => e.trim()),
                    n = 1;
                  for (let e of a) {
                    let [t, r] = e.split('=').map((e) => e.trim());
                    if ('q' === t && r) {
                      let e = Number(r);
                      Number.isNaN(e) || (n = e);
                    }
                  }
                  return { range: r ?? '', q: n, index: t };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, t) => (t.q !== e.q ? t.q - e.q : e.index - t.index))) {
                let t = s(e.range);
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
    a = t.X(0, [428, 481, 404, 556], () => r(8422));
  module.exports = a;
})();
