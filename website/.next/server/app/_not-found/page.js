(() => {
  var e = {};
  (e.id = 409),
    (e.ids = [409]),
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
      7632: (e, t, r) => {
        'use strict';
        r.r(t),
          r.d(t, {
            GlobalError: () => s.a,
            __next_app__: () => p,
            originalPathname: () => c,
            pages: () => d,
            routeModule: () => f,
            tree: () => u,
          }),
          r(7352),
          r(5866),
          r(1506);
        var n = r(3191),
          o = r(8716),
          i = r(7922),
          s = r.n(i),
          a = r(5231),
          l = {};
        for (let e in a)
          0 >
            [
              'default',
              'tree',
              'pages',
              'GlobalError',
              'originalPathname',
              '__next_app__',
              'routeModule',
            ].indexOf(e) && (l[e] = () => a[e]);
        r.d(t, l);
        let u = [
            '',
            {
              children: [
                '/_not-found',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(r.t.bind(r, 5866, 23)),
                        'next/dist/client/components/not-found-error',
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
          d = [],
          c = '/_not-found/page',
          p = { require: r, loadChunk: () => Promise.resolve() },
          f = new n.AppPageRouteModule({
            definition: {
              kind: o.x.APP_PAGE,
              page: '/_not-found/page',
              pathname: '/_not-found',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: u },
          });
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
      1506: (e, t, r) => {
        'use strict';
        r.r(t), r.d(t, { default: () => u, metadata: () => l });
        var n = r(9510),
          o = r(5384),
          i = r.n(o),
          s = r(1615);
        r(7272);
        var a = r(5902);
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
        function u({ children: e }) {
          let t = (0, a.xy)({
            acceptLanguageHeader: (0, s.headers)().get('accept-language'),
            cookieLang: s.cookies().get(a.Fx)?.value,
          });
          return n.jsx('html', {
            lang: t,
            children: n.jsx('body', { className: i().className, children: e }),
          });
        }
      },
      5902: (e, t, r) => {
        'use strict';
        r.d(t, { Fx: () => o, xy: () => s });
        let n = ['en', 'pt-BR', 'es', 'fr', 'de'],
          o = 'site_lang';
        function i(e) {
          if (!e) return null;
          let t = e.trim();
          if ('string' == typeof t && n.includes(t)) return t;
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
        function s(e) {
          return (
            i(e.cookieLang ?? null) ||
            (function (e) {
              let t = (e ?? '').trim();
              if (!t) return 'en';
              for (let e of t
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, t) => {
                  let [r, ...n] = e.split(';').map((e) => e.trim()),
                    o = 1;
                  for (let e of n) {
                    let [t, r] = e.split('=').map((e) => e.trim());
                    if ('q' === t && r) {
                      let e = Number(r);
                      Number.isNaN(e) || (o = e);
                    }
                  }
                  return { range: r ?? '', q: o, index: t };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, t) => (t.q !== e.q ? t.q - e.q : e.index - t.index))) {
                let t = i(e.range);
                if (t) return t;
              }
              return 'en';
            })(e.acceptLanguageHeader ?? null)
          );
        }
      },
      6399: (e, t) => {
        'use strict';
        Object.defineProperty(t, '__esModule', { value: !0 }),
          (function (e, t) {
            for (var r in t) Object.defineProperty(e, r, { enumerable: !0, get: t[r] });
          })(t, {
            isNotFoundError: function () {
              return o;
            },
            notFound: function () {
              return n;
            },
          });
        let r = 'NEXT_NOT_FOUND';
        function n() {
          let e = Error(r);
          throw ((e.digest = r), e);
        }
        function o(e) {
          return 'object' == typeof e && null !== e && 'digest' in e && e.digest === r;
        }
        ('function' == typeof t.default || ('object' == typeof t.default && null !== t.default)) &&
          void 0 === t.default.__esModule &&
          (Object.defineProperty(t.default, '__esModule', { value: !0 }),
          Object.assign(t.default, t),
          (e.exports = t.default));
      },
      7352: (e, t, r) => {
        'use strict';
        Object.defineProperty(t, '__esModule', { value: !0 }),
          (function (e, t) {
            for (var r in t) Object.defineProperty(e, r, { enumerable: !0, get: t[r] });
          })(t, {
            PARALLEL_ROUTE_DEFAULT_PATH: function () {
              return o;
            },
            default: function () {
              return i;
            },
          });
        let n = r(6399),
          o = 'next/dist/client/components/parallel-route-default.js';
        function i() {
          (0, n.notFound)();
        }
        ('function' == typeof t.default || ('object' == typeof t.default && null !== t.default)) &&
          void 0 === t.default.__esModule &&
          (Object.defineProperty(t.default, '__esModule', { value: !0 }),
          Object.assign(t.default, t),
          (e.exports = t.default));
      },
      7272: () => {},
    });
  var t = require('../../webpack-runtime.js');
  t.C(e);
  var r = (e) => t((t.s = e)),
    n = t.X(0, [428], () => r(7632));
  module.exports = n;
})();
