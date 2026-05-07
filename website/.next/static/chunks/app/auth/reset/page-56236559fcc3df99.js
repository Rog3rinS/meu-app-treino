(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [66],
  {
    6968: function (e, t, r) {
      Promise.resolve().then(r.bind(r, 5191));
    },
    5191: function (e, t, r) {
      'use strict';
      r.r(t),
        r.d(t, {
          default: function () {
            return o;
          },
        });
      var a = r(7437),
        n = r(6648),
        s = r(6463),
        i = r(2265);
      function c() {
        let e = (0, s.useSearchParams)(),
          [t, r] = (0, i.useState)('loading');
        return ((0, i.useEffect)(() => {
          let t = e.get('token_hash'),
            a = e.get('type');
          if (t && 'recovery' === a) {
            let e = 'neverdrop://auth/reset?token_hash='.concat(t, '&type=').concat(a);
            r('redirecting'),
              (window.location.href = e),
              setTimeout(() => {
                r('fallback');
              }, 2e3);
          } else r('fallback');
        }, [e]),
        'loading' === t || 'redirecting' === t)
          ? (0, a.jsx)('main', {
              className: 'min-h-screen bg-[#0a0a0f] flex items-center justify-center',
              children: (0, a.jsxs)('div', {
                className: 'text-center p-8',
                children: [
                  (0, a.jsx)(n.default, {
                    src: '/icon.png',
                    alt: 'NeverDrop',
                    width: 64,
                    height: 64,
                    className: 'mx-auto mb-6 rounded-2xl animate-pulse',
                  }),
                  (0, a.jsx)('h1', {
                    className: 'text-2xl font-bold text-white mb-2',
                    children: 'Abrindo NeverDrop...',
                  }),
                  (0, a.jsx)('p', {
                    className: 'text-gray-400',
                    children: 'Voc\xea ser\xe1 redirecionado para redefinir sua senha',
                  }),
                  (0, a.jsx)('div', {
                    className: 'mt-6 flex justify-center',
                    children: (0, a.jsx)('div', {
                      className:
                        'w-8 h-8 border-2 border-[#06b6d4] border-t-transparent rounded-full animate-spin',
                    }),
                  }),
                ],
              }),
            })
          : (0, a.jsx)('main', {
              className: 'min-h-screen bg-[#0a0a0f] flex items-center justify-center',
              children: (0, a.jsxs)('div', {
                className: 'text-center p-8 max-w-md',
                children: [
                  (0, a.jsx)('div', {
                    className:
                      'w-20 h-20 bg-gradient-to-br from-[#06b6d4]/20 to-[#3b82f6]/10 border border-[#06b6d4]/30 rounded-2xl mx-auto mb-6 flex items-center justify-center',
                    children: (0, a.jsx)('span', {
                      className: 'text-4xl',
                      children: '\uD83D\uDD10',
                    }),
                  }),
                  (0, a.jsx)('h1', {
                    className: 'text-2xl font-bold text-white mb-4',
                    children: 'Redefinir Senha',
                  }),
                  (0, a.jsx)('p', {
                    className: 'text-gray-400 mb-8',
                    children: 'Abra o app NeverDrop para criar uma nova senha para sua conta.',
                  }),
                  (0, a.jsx)('a', {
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
                      (0, a.jsx)('a', {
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
      function o() {
        return (0, a.jsx)(i.Suspense, {
          fallback: (0, a.jsx)('main', {
            className: 'min-h-screen bg-[#0a0a0f] flex items-center justify-center',
            children: (0, a.jsxs)('div', {
              className: 'text-center p-8',
              children: [
                (0, a.jsx)('div', {
                  className:
                    'w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-6 flex items-center justify-center animate-pulse',
                  children: (0, a.jsx)('span', {
                    className: 'text-white font-bold text-xl',
                    children: 'ND',
                  }),
                }),
                (0, a.jsx)('p', { className: 'text-gray-400', children: 'Carregando...' }),
              ],
            }),
          }),
          children: (0, a.jsx)(c, {}),
        });
      }
    },
    6648: function (e, t, r) {
      'use strict';
      r.d(t, {
        default: function () {
          return n.a;
        },
      });
      var a = r(5601),
        n = r.n(a);
    },
    6463: function (e, t, r) {
      'use strict';
      var a = r(1169);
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
    5601: function (e, t, r) {
      'use strict';
      Object.defineProperty(t, '__esModule', { value: !0 }),
        (function (e, t) {
          for (var r in t) Object.defineProperty(e, r, { enumerable: !0, get: t[r] });
        })(t, {
          default: function () {
            return o;
          },
          getImageProps: function () {
            return c;
          },
        });
      let a = r(9920),
        n = r(497),
        s = r(8173),
        i = a._(r(1241));
      function c(e) {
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
      let o = s.Image;
    },
  },
  function (e) {
    e.O(0, [173, 971, 23, 744], function () {
      return e((e.s = 6968));
    }),
      (_N_E = e.O());
  },
]);
