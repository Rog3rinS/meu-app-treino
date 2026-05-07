(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [610, 385, 405, 327, 571, 451],
  {
    4532: function (e, n, t) {
      Promise.resolve().then(t.bind(t, 914)),
        Promise.resolve().then(t.t.bind(t, 8173, 23)),
        Promise.resolve().then(t.t.bind(t, 231, 23));
    },
    914: function (e, n, t) {
      'use strict';
      t.d(n, {
        default: function () {
          return i;
        },
      });
      var r = t(7437),
        s = t(6463);
      function i(e) {
        let { label: n, fallbackHref: t = '/', className: i } = e,
          u = (0, s.useRouter)();
        return (0, r.jsxs)('button', {
          type: 'button',
          onClick: () => {
            try {
              u.back();
            } catch (e) {
              window.location.href = t;
            }
          },
          className:
            null != i
              ? i
              : 'inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm font-semibold',
          'aria-label': n,
          title: n,
          children: [
            (0, r.jsx)('span', { 'aria-hidden': !0, children: '←' }),
            (0, r.jsx)('span', { className: 'hidden sm:inline', children: n }),
          ],
        });
      }
    },
    6463: function (e, n, t) {
      'use strict';
      var r = t(1169);
      t.o(r, 'useRouter') &&
        t.d(n, {
          useRouter: function () {
            return r.useRouter;
          },
        }),
        t.o(r, 'useSearchParams') &&
          t.d(n, {
            useSearchParams: function () {
              return r.useSearchParams;
            },
          });
    },
  },
  function (e) {
    e.O(0, [173, 231, 971, 23, 744], function () {
      return e((e.s = 4532));
    }),
      (_N_E = e.O());
  },
]);
