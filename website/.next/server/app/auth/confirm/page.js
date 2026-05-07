(() => {
  var e = {};
  (e.id = 142),
    (e.ids = [142]),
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
      3594: (e, t, r) => {
        'use strict';
        r.r(t),
          r.d(t, {
            GlobalError: () => i.a,
            __next_app__: () => p,
            originalPathname: () => u,
            pages: () => d,
            routeModule: () => m,
            tree: () => c,
          }),
          r(7606),
          r(1506),
          r(5866);
        var a = r(3191),
          n = r(8716),
          s = r(7922),
          i = r.n(s),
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
        let c = [
            '',
            {
              children: [
                'auth',
                {
                  children: [
                    'confirm',
                    {
                      children: [
                        '__PAGE__',
                        {},
                        {
                          page: [
                            () => Promise.resolve().then(r.bind(r, 7606)),
                            '/home/rog/mrRog/meu-app-treino/website/app/auth/confirm/page.tsx',
                          ],
                        },
                      ],
                    },
                    {},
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
          d = ['/home/rog/mrRog/meu-app-treino/website/app/auth/confirm/page.tsx'],
          u = '/auth/confirm/page',
          p = { require: r, loadChunk: () => Promise.resolve() },
          m = new a.AppPageRouteModule({
            definition: {
              kind: n.x.APP_PAGE,
              page: '/auth/confirm/page',
              pathname: '/auth/confirm',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: c },
          });
      },
      6680: (e, t, r) => {
        Promise.resolve().then(r.bind(r, 3894));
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
      3894: (e, t, r) => {
        'use strict';
        r.r(t), r.d(t, { default: () => l });
        var a = r(326),
          n = r(6226),
          s = r(5047),
          i = r(7577);
        function o() {
          (0, s.useSearchParams)();
          let [e, t] = (0, i.useState)('loading');
          return 'loading' === e || 'redirecting' === e
            ? a.jsx('main', {
                className: 'min-h-screen bg-[#0a0a0f] flex items-center justify-center',
                children: (0, a.jsxs)('div', {
                  className: 'text-center p-8',
                  children: [
                    a.jsx(n.default, {
                      src: '/icon.png',
                      alt: 'NeverDrop',
                      width: 64,
                      height: 64,
                      className: 'mx-auto mb-6 rounded-2xl animate-pulse',
                    }),
                    a.jsx('h1', {
                      className: 'text-2xl font-bold text-white mb-2',
                      children: 'Abrindo NeverDrop...',
                    }),
                    a.jsx('p', {
                      className: 'text-gray-400',
                      children: 'Voc\xea ser\xe1 redirecionado para o app',
                    }),
                    a.jsx('div', {
                      className: 'mt-6 flex justify-center',
                      children: a.jsx('div', {
                        className:
                          'w-8 h-8 border-2 border-[#06b6d4] border-t-transparent rounded-full animate-spin',
                      }),
                    }),
                  ],
                }),
              })
            : a.jsx('main', {
                className: 'min-h-screen bg-[#0a0a0f] flex items-center justify-center',
                children: (0, a.jsxs)('div', {
                  className: 'text-center p-8 max-w-md',
                  children: [
                    a.jsx('div', {
                      className:
                        'w-20 h-20 bg-gradient-to-br from-[#10b981]/20 to-[#10b981]/5 border border-[#10b981]/30 rounded-2xl mx-auto mb-6 flex items-center justify-center',
                      children: a.jsx('span', { className: 'text-4xl', children: '✓' }),
                    }),
                    a.jsx('h1', {
                      className: 'text-2xl font-bold text-white mb-4',
                      children: 'Conta Confirmada!',
                    }),
                    a.jsx('p', {
                      className: 'text-gray-400 mb-8',
                      children:
                        'Sua conta foi confirmada com sucesso. Abra o app NeverDrop para fazer login.',
                    }),
                    a.jsx('a', {
                      href: 'neverdrop://',
                      className:
                        'inline-block bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-lg shadow-[#06b6d4]/20',
                      children: 'Abrir NeverDrop',
                    }),
                    (0, a.jsxs)('p', {
                      className: 'text-gray-500 text-sm mt-6',
                      children: [
                        'N\xe3o tem o app?',
                        ' ',
                        a.jsx('a', {
                          href: 'https://play.google.com/store/apps/details?id=com.neverdrop.app',
                          className: 'text-[#06b6d4] hover:underline',
                          children: 'Baixar na Play Store',
                        }),
                      ],
                    }),
                  ],
                }),
              });
        }
        function l() {
          return a.jsx(i.Suspense, {
            fallback: a.jsx('main', {
              className: 'min-h-screen bg-[#0a0a0f] flex items-center justify-center',
              children: (0, a.jsxs)('div', {
                className: 'text-center p-8',
                children: [
                  a.jsx('div', {
                    className:
                      'w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-6 flex items-center justify-center animate-pulse',
                    children: a.jsx('span', {
                      className: 'text-white font-bold text-xl',
                      children: 'ND',
                    }),
                  }),
                  a.jsx('p', { className: 'text-gray-400', children: 'Carregando...' }),
                ],
              }),
            }),
            children: a.jsx(o, {}),
          });
        }
      },
      6226: (e, t, r) => {
        'use strict';
        r.d(t, { default: () => n.a });
        var a = r(9029),
          n = r.n(a);
      },
      5047: (e, t, r) => {
        'use strict';
        var a = r(7389);
        r.o(a, 'useRouter') &&
          r.d(t, {
            useRouter: function () {
              return a.useRouter;
            },
          }),
          r.o(a, 'useSearchParams') &&
            r.d(t, {
              useSearchParams: function () {
                return a.useSearchParams;
              },
            });
      },
      9029: (e, t, r) => {
        'use strict';
        Object.defineProperty(t, '__esModule', { value: !0 }),
          (function (e, t) {
            for (var r in t) Object.defineProperty(e, r, { enumerable: !0, get: t[r] });
          })(t, {
            default: function () {
              return l;
            },
            getImageProps: function () {
              return o;
            },
          });
        let a = r(1174),
          n = r(3078),
          s = r(2481),
          i = a._(r(6820));
        function o(e) {
          let { props: t } = (0, n.getImgProps)(e, {
            defaultLoader: i.default,
            imgConf: {
              deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
              imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
              path: '/_next/image',
              loader: 'default',
              dangerouslyAllowSVG: !1,
              unoptimized: !1,
            },
          });
          for (let [e, r] of Object.entries(t)) void 0 === r && delete t[e];
          return { props: t };
        }
        let l = s.Image;
      },
      7606: (e, t, r) => {
        'use strict';
        r.r(t), r.d(t, { $$typeof: () => i, __esModule: () => s, default: () => o });
        var a = r(8570);
        let n = (0, a.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/app/auth/confirm/page.tsx`,
          ),
          { __esModule: s, $$typeof: i } = n;
        n.default;
        let o = (0, a.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/app/auth/confirm/page.tsx#default`,
        );
      },
      1506: (e, t, r) => {
        'use strict';
        r.r(t), r.d(t, { default: () => c, metadata: () => l });
        var a = r(9510),
          n = r(5384),
          s = r.n(n),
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
        function c({ children: e }) {
          let t = (0, o.xy)({
            acceptLanguageHeader: (0, i.headers)().get('accept-language'),
            cookieLang: i.cookies().get(o.Fx)?.value,
          });
          return a.jsx('html', {
            lang: t,
            children: a.jsx('body', { className: s().className, children: e }),
          });
        }
      },
      5902: (e, t, r) => {
        'use strict';
        r.d(t, { Fx: () => n, xy: () => i });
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
        function i(e) {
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
  var t = require('../../../webpack-runtime.js');
  t.C(e);
  var r = (e) => t((t.s = e)),
    a = t.X(0, [428, 481], () => r(3594));
  module.exports = a;
})();
