(() => {
  var e = {};
  (e.id = 451),
    (e.ids = [451]),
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
      6944: (e, t, a) => {
        'use strict';
        a.r(t),
          a.d(t, {
            GlobalError: () => s.a,
            __next_app__: () => p,
            originalPathname: () => d,
            pages: () => u,
            routeModule: () => m,
            tree: () => c,
          }),
          a(9723),
          a(1506),
          a(5866);
        var n = a(3191),
          r = a(8716),
          o = a(7922),
          s = a.n(o),
          i = a(5231),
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
        a.d(t, l);
        let c = [
            '',
            {
              children: [
                'support',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(a.bind(a, 9723)),
                        '/home/rog/mrRog/meu-app-treino/website/app/support/page.tsx',
                      ],
                    },
                  ],
                },
                {},
              ],
            },
            {
              layout: [
                () => Promise.resolve().then(a.bind(a, 1506)),
                '/home/rog/mrRog/meu-app-treino/website/app/layout.tsx',
              ],
              'not-found': [
                () => Promise.resolve().then(a.t.bind(a, 5866, 23)),
                'next/dist/client/components/not-found-error',
              ],
            },
          ],
          u = ['/home/rog/mrRog/meu-app-treino/website/app/support/page.tsx'],
          d = '/support/page',
          p = { require: a, loadChunk: () => Promise.resolve() },
          m = new n.AppPageRouteModule({
            definition: {
              kind: r.x.APP_PAGE,
              page: '/support/page',
              pathname: '/support',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: c },
          });
      },
      5117: (e, t, a) => {
        Promise.resolve().then(a.bind(a, 4932)),
          Promise.resolve().then(a.t.bind(a, 2481, 23)),
          Promise.resolve().then(a.t.bind(a, 9404, 23));
      },
      9378: (e, t, a) => {
        Promise.resolve().then(a.t.bind(a, 2994, 23)),
          Promise.resolve().then(a.t.bind(a, 6114, 23)),
          Promise.resolve().then(a.t.bind(a, 9727, 23)),
          Promise.resolve().then(a.t.bind(a, 9671, 23)),
          Promise.resolve().then(a.t.bind(a, 1868, 23)),
          Promise.resolve().then(a.t.bind(a, 4759, 23));
      },
      1891: () => {},
      4932: (e, t, a) => {
        'use strict';
        a.d(t, { default: () => o });
        var n = a(326),
          r = a(5047);
        function o({ label: e, fallbackHref: t = '/', className: a }) {
          let o = (0, r.useRouter)();
          return (0, n.jsxs)('button', {
            type: 'button',
            onClick: () => {
              try {
                o.back();
              } catch {
                window.location.href = t;
              }
            },
            className:
              a ??
              'inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm font-semibold',
            'aria-label': e,
            title: e,
            children: [
              n.jsx('span', { 'aria-hidden': !0, children: '←' }),
              n.jsx('span', { className: 'hidden sm:inline', children: e }),
            ],
          });
        }
      },
      1506: (e, t, a) => {
        'use strict';
        a.r(t), a.d(t, { default: () => c, metadata: () => l });
        var n = a(9510),
          r = a(5384),
          o = a.n(r),
          s = a(1615);
        a(7272);
        var i = a(5902);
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
            acceptLanguageHeader: (0, s.headers)().get('accept-language'),
            cookieLang: s.cookies().get(i.Fx)?.value,
          });
          return n.jsx('html', {
            lang: t,
            children: n.jsx('body', { className: o().className, children: e }),
          });
        }
      },
      9723: (e, t, a) => {
        'use strict';
        a.r(t),
          a.d(t, {
            default: () => m,
            dynamic: () => u,
            fetchCache: () => p,
            metadata: () => c,
            revalidate: () => d,
          });
        var n = a(9510),
          r = a(1615),
          o = a(7710),
          s = a(7371),
          i = a(6694),
          l = a(5902);
        let c = {
            title: 'Suporte - NeverDrop',
            description: 'Central de ajuda e suporte do NeverDrop',
          },
          u = 'force-dynamic',
          d = 0,
          p = 'force-no-store';
        function m() {
          let e = (function (e) {
            let t = {
              'pt-BR': {
                badge: 'SUPORTE',
                title: 'Como podemos ajudar?',
                subtitle: 'Encontre respostas ou entre em contato.',
                contactTitle: 'Fale Conosco',
                contactSubtitle: 'Respondemos em at\xe9 24h \xfateis',
                contactPage: 'P\xe1gina de contato',
                reportBug: 'Reportar bug',
                faqTitle: 'Perguntas Frequentes',
                back: 'Voltar',
                q1: 'Como fa\xe7o backup dos meus dados?',
                a1: 'Backup autom\xe1tico dispon\xedvel para PRO. Dados sincronizados com a nuvem ao criar conta. Plano gr\xe1tis = dados locais.',
                q2: 'Posso usar offline?',
                a2: 'Sim! 100% offline. Registre treinos sem internet. Sincroniza depois (PRO).',
                q3: 'Como restauro PRO?',
                a3: "Perfil → PRO → 'Restaurar compras'. Use a mesma conta Google da compra original.",
                q4: 'Posso cancelar assinatura?',
                a4: 'Sim. Google Play → Assinaturas. Acesso continua at\xe9 o fim do per\xedodo.',
                q5: 'Como excluo minha conta?',
                a5Prefix: 'Acesse',
                a5Suffix: '. Dados removidos permanentemente.',
                q6: 'Ter\xe1 vers\xe3o iOS?',
                a6: 'Estamos trabalhando! Por enquanto s\xf3 Android. Acompanhe as novidades.',
                q7: 'Perdi dados, como recupero?',
                a7: 'Com conta PRO: fa\xe7a login com mesmo email. Sem conta: dados locais n\xe3o s\xe3o recuper\xe1veis.',
                q8: 'Como reporto bug?',
                a8Prefix: 'Email para',
                a8Suffix: 'com descri\xe7\xe3o, dispositivo e vers\xe3o.',
              },
              en: {
                badge: 'HELP',
                title: 'How can we help?',
                subtitle: 'Find answers or contact us.',
                contactTitle: 'Contact us',
                contactSubtitle: 'We reply within 1 business day',
                contactPage: 'Contact page',
                reportBug: 'Report a bug',
                faqTitle: 'Frequently Asked Questions',
                back: 'Back',
                q1: 'How do I back up my data?',
                a1: 'Automatic backup is available for PRO. Data syncs to the cloud when you create an account. Free = local-only data.',
                q2: 'Can I use it offline?',
                a2: 'Yes. It works 100% offline. Log workouts without internet and sync later (PRO).',
                q3: 'How do I restore PRO?',
                a3: "Profile → PRO → 'Restore purchases'. Use the same Google account used to purchase.",
                q4: 'Can I cancel my subscription?',
                a4: 'Yes. Google Play → Subscriptions. Access remains until the end of the billing period.',
                q5: 'How do I delete my account?',
                a5Prefix: 'Go to',
                a5Suffix: '. Your data will be permanently removed.',
                q6: 'Will there be an iOS version?',
                a6: "We're working on it. For now it's Android-only.",
                q7: 'I lost data — can I recover it?',
                a7: 'With a PRO account: log in with the same email. Without an account: local-only data cannot be recovered.',
                q8: 'How do I report a bug?',
                a8Prefix: 'Email',
                a8Suffix: 'with steps, device, and app version.',
              },
              es: {
                badge: 'AYUDA',
                title: '\xbfEn qu\xe9 podemos ayudarte?',
                subtitle: 'Encuentra respuestas o cont\xe1ctanos.',
                contactTitle: 'Cont\xe1ctanos',
                contactSubtitle: 'Respondemos en 1 d\xeda h\xe1bil',
                contactPage: 'P\xe1gina de contacto',
                reportBug: 'Reportar un error',
                faqTitle: 'Preguntas Frecuentes',
                back: 'Volver',
                q1: '\xbfC\xf3mo hago una copia de seguridad de mis datos?',
                a1: 'La copia autom\xe1tica est\xe1 disponible para PRO. Los datos se sincronizan con la nube al crear una cuenta. Plan gratis = solo datos locales.',
                q2: '\xbfPuedo usarla sin internet?',
                a2: 'S\xed. Funciona 100% offline. Registra entrenamientos sin internet y sincroniza despu\xe9s (PRO).',
                q3: '\xbfC\xf3mo restauro PRO?',
                a3: "Perfil → PRO → 'Restaurar compras'. Usa la misma cuenta de Google con la que compraste.",
                q4: '\xbfPuedo cancelar la suscripci\xf3n?',
                a4: 'S\xed. Google Play → Suscripciones. El acceso contin\xfaa hasta el final del periodo.',
                q5: '\xbfC\xf3mo elimino mi cuenta?',
                a5Prefix: 'Ve a',
                a5Suffix: '. Tus datos se eliminar\xe1n permanentemente.',
                q6: '\xbfHabr\xe1 versi\xf3n para iOS?',
                a6: '\xa1Estamos trabajando en ello! Por ahora solo Android.',
                q7: 'Perd\xed datos — \xbfpuedo recuperarlos?',
                a7: 'Con cuenta PRO: inicia sesi\xf3n con el mismo email. Sin cuenta: los datos locales no se pueden recuperar.',
                q8: '\xbfC\xf3mo reporto un bug?',
                a8Prefix: 'Env\xeda un email a',
                a8Suffix: 'con pasos, dispositivo y versi\xf3n.',
              },
              fr: {
                badge: 'AIDE',
                title: 'Comment pouvons-nous aider ?',
                subtitle: 'Trouvez des r\xe9ponses ou contactez-nous.',
                contactTitle: 'Nous contacter',
                contactSubtitle: 'R\xe9ponse sous 1 jour ouvr\xe9',
                contactPage: 'Page de contact',
                reportBug: 'Signaler un bug',
                faqTitle: 'Questions fr\xe9quentes',
                back: 'Retour',
                q1: 'Comment sauvegarder mes donn\xe9es ?',
                a1: 'La sauvegarde automatique est disponible pour PRO. Les donn\xe9es se synchronisent dans le cloud lors de la cr\xe9ation du compte. Offre gratuite = donn\xe9es locales uniquement.',
                q2: 'Puis-je l’utiliser hors ligne ?',
                a2: 'Oui. 100% hors ligne. Enregistrez vos s\xe9ances sans internet et synchronisez plus tard (PRO).',
                q3: 'Comment restaurer PRO ?',
                a3: "Profil → PRO → 'Restaurer les achats'. Utilisez le m\xeame compte Google que lors de l’achat.",
                q4: 'Puis-je annuler l’abonnement ?',
                a4: 'Oui. Google Play → Abonnements. L’acc\xe8s reste actif jusqu’\xe0 la fin de la p\xe9riode.',
                q5: 'Comment supprimer mon compte ?',
                a5Prefix: 'Allez sur',
                a5Suffix: '. Vos donn\xe9es seront supprim\xe9es d\xe9finitivement.',
                q6: 'Y aura-t-il une version iOS ?',
                a6: 'Nous y travaillons ! Pour l’instant, Android seulement.',
                q7: 'J’ai perdu des donn\xe9es — puis-je les r\xe9cup\xe9rer ?',
                a7: 'Avec un compte PRO : reconnectez-vous avec le m\xeame email. Sans compte : les donn\xe9es locales ne sont pas r\xe9cup\xe9rables.',
                q8: 'Comment signaler un bug ?',
                a8Prefix: 'Envoyez un email \xe0',
                a8Suffix: 'avec \xe9tapes, appareil et version.',
              },
              de: {
                badge: 'HILFE',
                title: 'Wie k\xf6nnen wir helfen?',
                subtitle: 'Finde Antworten oder kontaktiere uns.',
                contactTitle: 'Kontakt',
                contactSubtitle: 'Antwort innerhalb von 1 Werktag',
                contactPage: 'Kontaktseite',
                reportBug: 'Bug melden',
                faqTitle: 'H\xe4ufige Fragen',
                back: 'Zur\xfcck',
                q1: 'Wie sichere ich meine Daten?',
                a1: 'Automatisches Backup gibt es f\xfcr PRO. Daten werden beim Erstellen eines Kontos in die Cloud synchronisiert. Gratis-Version = nur lokal.',
                q2: 'Kann ich offline nutzen?',
                a2: 'Ja. 100% offline. Trainings ohne Internet protokollieren und sp\xe4ter synchronisieren (PRO).',
                q3: 'Wie stelle ich PRO wieder her?',
                a3: "Profil → PRO → 'K\xe4ufe wiederherstellen'. Nutze dasselbe Google-Konto wie beim Kauf.",
                q4: 'Kann ich das Abo k\xfcndigen?',
                a4: 'Ja. Google Play → Abonnements. Zugriff bleibt bis zum Ende des Zeitraums.',
                q5: 'Wie l\xf6sche ich mein Konto?',
                a5Prefix: 'Gehe zu',
                a5Suffix: '. Deine Daten werden dauerhaft gel\xf6scht.',
                q6: 'Kommt eine iOS-Version?',
                a6: 'Wir arbeiten daran! Aktuell nur Android.',
                q7: 'Ich habe Daten verloren — kann ich sie wiederherstellen?',
                a7: 'Mit PRO-Konto: mit derselben E-Mail einloggen. Ohne Konto: lokale Daten sind nicht wiederherstellbar.',
                q8: 'Wie melde ich einen Bug?',
                a8Prefix: 'Schreibe an',
                a8Suffix: 'mit Beschreibung, Ger\xe4t und Version.',
              },
            };
            return t[e ?? 'en'] ?? t.en;
          })(
            (0, l.xy)({
              acceptLanguageHeader: (0, r.headers)().get('accept-language'),
              cookieLang: r.cookies().get(l.Fx)?.value,
            }),
          );
          return (0, n.jsxs)('main', {
            className: 'min-h-screen bg-[#0a0a0f]',
            children: [
              n.jsx(x, { backLabel: e.back }),
              n.jsx('article', {
                className: 'pt-28 pb-20 px-4',
                children: (0, n.jsxs)('div', {
                  className: 'max-w-3xl mx-auto',
                  children: [
                    (0, n.jsxs)('div', {
                      className: 'mb-12 text-center',
                      children: [
                        n.jsx('span', {
                          className: 'text-[#06b6d4] font-bold text-sm tracking-widest',
                          children: e.badge,
                        }),
                        n.jsx('h1', {
                          className: 'text-3xl md:text-4xl font-black text-white mt-2',
                          children: e.title,
                        }),
                        n.jsx('p', {
                          className: 'text-gray-400 mt-4 max-w-xl mx-auto',
                          children: e.subtitle,
                        }),
                      ],
                    }),
                    (0, n.jsxs)('div', {
                      className:
                        'bg-gradient-to-br from-[#06b6d4]/10 to-[#3b82f6]/10 border border-[#06b6d4]/20 rounded-3xl p-8 mb-12 text-center',
                      children: [
                        n.jsx('div', {
                          className:
                            'w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-4 flex items-center justify-center',
                          children: n.jsx('span', {
                            className: 'text-3xl',
                            children: '\uD83D\uDCAC',
                          }),
                        }),
                        n.jsx('h2', {
                          className: 'text-2xl font-bold text-white mb-2',
                          children: e.contactTitle,
                        }),
                        n.jsx('p', {
                          className: 'text-gray-400 mb-6',
                          children: e.contactSubtitle,
                        }),
                        (0, n.jsxs)('a', {
                          href: 'mailto:support@neverdrop.app',
                          className:
                            'inline-flex items-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all',
                          children: [
                            n.jsx('svg', {
                              className: 'w-5 h-5',
                              fill: 'none',
                              stroke: 'currentColor',
                              viewBox: '0 0 24 24',
                              children: n.jsx('path', {
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
                              }),
                            }),
                            'support@neverdrop.app',
                          ],
                        }),
                        (0, n.jsxs)('div', {
                          className: 'mt-5 flex items-center justify-center gap-3 flex-wrap',
                          children: [
                            n.jsx(s.default, {
                              href: '/contact',
                              className:
                                'inline-flex items-center justify-center bg-[#12121a] border border-white/10 text-white px-5 py-3 rounded-xl font-bold hover:bg-white/5 transition-all',
                              children: e.contactPage,
                            }),
                            n.jsx(s.default, {
                              href: '/report-bug',
                              className:
                                'inline-flex items-center justify-center bg-[#12121a] border border-white/10 text-white px-5 py-3 rounded-xl font-bold hover:bg-white/5 transition-all',
                              children: e.reportBug,
                            }),
                          ],
                        }),
                      ],
                    }),
                    n.jsx('h2', {
                      className: 'text-2xl font-bold text-white mb-6 text-center',
                      children: e.faqTitle,
                    }),
                    (0, n.jsxs)('div', {
                      className: 'space-y-4',
                      children: [
                        n.jsx(h, { question: e.q1, answer: e.a1 }),
                        n.jsx(h, { question: e.q2, answer: e.a2 }),
                        n.jsx(h, { question: e.q3, answer: e.a3 }),
                        n.jsx(h, { question: e.q4, answer: e.a4 }),
                        n.jsx(h, {
                          question: e.q5,
                          answer: (0, n.jsxs)(n.Fragment, {
                            children: [
                              e.a5Prefix,
                              ' ',
                              n.jsx(s.default, {
                                href: '/delete-account',
                                className: 'text-[#06b6d4] hover:underline',
                                children: '/delete-account',
                              }),
                              e.a5Suffix,
                            ],
                          }),
                        }),
                        n.jsx(h, { question: e.q6, answer: e.a6 }),
                        n.jsx(h, { question: e.q7, answer: e.a7 }),
                        n.jsx(h, {
                          question: e.q8,
                          answer: (0, n.jsxs)(n.Fragment, {
                            children: [
                              e.a8Prefix,
                              ' ',
                              n.jsx('a', {
                                href: 'mailto:support@neverdrop.app',
                                className: 'text-[#06b6d4] hover:underline',
                                children: 'support@neverdrop.app',
                              }),
                              ' ',
                              e.a8Suffix,
                            ],
                          }),
                        }),
                      ],
                    }),
                    n.jsx(f, { label: e.back }),
                  ],
                }),
              }),
            ],
          });
        }
        function x({ backLabel: e }) {
          return n.jsx('nav', {
            className:
              'fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5',
            children: n.jsx('div', {
              className: 'max-w-4xl mx-auto px-4 py-4',
              children: (0, n.jsxs)('div', {
                className: 'flex items-center gap-4',
                children: [
                  n.jsx(i.ZP, { label: e }),
                  (0, n.jsxs)(s.default, {
                    href: '/',
                    className: 'flex items-center gap-3 min-w-0',
                    children: [
                      n.jsx(o.default, {
                        src: '/icon.png',
                        alt: 'NeverDrop',
                        width: 40,
                        height: 40,
                        className: 'rounded-xl shrink-0',
                      }),
                      n.jsx('span', {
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
        function h({ question: e, answer: t }) {
          return (0, n.jsxs)('details', {
            className: 'group bg-[#12121a] border border-white/5 rounded-2xl overflow-hidden',
            children: [
              (0, n.jsxs)('summary', {
                className:
                  'flex items-center justify-between p-6 cursor-pointer hover:bg-white/5 transition-colors',
                children: [
                  n.jsx('span', { className: 'font-semibold text-white pr-4', children: e }),
                  n.jsx('span', {
                    className: 'text-[#06b6d4] text-2xl group-open:rotate-45 transition-transform',
                    children: '+',
                  }),
                ],
              }),
              n.jsx('div', { className: 'px-6 pb-6 text-gray-400 leading-relaxed', children: t }),
            ],
          });
        }
        function f({ label: e }) {
          return n.jsx('div', {
            className: 'mt-12 pt-8 border-t border-white/5',
            children: (0, n.jsxs)(s.default, {
              href: '/',
              className:
                'text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2',
              children: [n.jsx('span', { children: '←' }), ' ', e],
            }),
          });
        }
      },
      6694: (e, t, a) => {
        'use strict';
        a.d(t, { ZP: () => i });
        var n = a(8570);
        let r = (0, n.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx`,
          ),
          { __esModule: o, $$typeof: s } = r;
        r.default;
        let i = (0, n.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx#default`,
        );
      },
      5902: (e, t, a) => {
        'use strict';
        a.d(t, { Fx: () => r, xy: () => s });
        let n = ['en', 'pt-BR', 'es', 'fr', 'de'],
          r = 'site_lang';
        function o(e) {
          if (!e) return null;
          let t = e.trim();
          if ('string' == typeof t && n.includes(t)) return t;
          let a = t.toLowerCase();
          return a.startsWith('pt')
            ? 'pt-BR'
            : a.startsWith('es')
            ? 'es'
            : a.startsWith('fr')
            ? 'fr'
            : a.startsWith('de')
            ? 'de'
            : a.startsWith('en')
            ? 'en'
            : null;
        }
        function s(e) {
          return (
            o(e.cookieLang ?? null) ||
            (function (e) {
              let t = (e ?? '').trim();
              if (!t) return 'en';
              for (let e of t
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, t) => {
                  let [a, ...n] = e.split(';').map((e) => e.trim()),
                    r = 1;
                  for (let e of n) {
                    let [t, a] = e.split('=').map((e) => e.trim());
                    if ('q' === t && a) {
                      let e = Number(a);
                      Number.isNaN(e) || (r = e);
                    }
                  }
                  return { range: a ?? '', q: r, index: t };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, t) => (t.q !== e.q ? t.q - e.q : e.index - t.index))) {
                let t = o(e.range);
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
  var a = (e) => t((t.s = e)),
    n = t.X(0, [428, 481, 404, 556], () => a(6944));
  module.exports = n;
})();
