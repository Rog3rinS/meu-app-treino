(() => {
  var e = {};
  (e.id = 571),
    (e.ids = [571]),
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
      2548: (e, s, t) => {
        'use strict';
        t.r(s),
          t.d(s, {
            GlobalError: () => a.a,
            __next_app__: () => p,
            originalPathname: () => u,
            pages: () => c,
            routeModule: () => m,
            tree: () => d,
          }),
          t(4039),
          t(1506),
          t(5866);
        var i = t(3191),
          n = t(8716),
          o = t(7922),
          a = t.n(o),
          r = t(5231),
          l = {};
        for (let e in r)
          0 >
            [
              'default',
              'tree',
              'pages',
              'GlobalError',
              'originalPathname',
              '__next_app__',
              'routeModule',
            ].indexOf(e) && (l[e] = () => r[e]);
        t.d(s, l);
        let d = [
            '',
            {
              children: [
                'terms',
                {
                  children: [
                    '__PAGE__',
                    {},
                    {
                      page: [
                        () => Promise.resolve().then(t.bind(t, 4039)),
                        '/home/rog/mrRog/meu-app-treino/website/app/terms/page.tsx',
                      ],
                    },
                  ],
                },
                {},
              ],
            },
            {
              layout: [
                () => Promise.resolve().then(t.bind(t, 1506)),
                '/home/rog/mrRog/meu-app-treino/website/app/layout.tsx',
              ],
              'not-found': [
                () => Promise.resolve().then(t.t.bind(t, 5866, 23)),
                'next/dist/client/components/not-found-error',
              ],
            },
          ],
          c = ['/home/rog/mrRog/meu-app-treino/website/app/terms/page.tsx'],
          u = '/terms/page',
          p = { require: t, loadChunk: () => Promise.resolve() },
          m = new i.AppPageRouteModule({
            definition: {
              kind: n.x.APP_PAGE,
              page: '/terms/page',
              pathname: '/terms',
              bundlePath: '',
              filename: '',
              appPaths: [],
            },
            userland: { loaderTree: d },
          });
      },
      5117: (e, s, t) => {
        Promise.resolve().then(t.bind(t, 4932)),
          Promise.resolve().then(t.t.bind(t, 2481, 23)),
          Promise.resolve().then(t.t.bind(t, 9404, 23));
      },
      9378: (e, s, t) => {
        Promise.resolve().then(t.t.bind(t, 2994, 23)),
          Promise.resolve().then(t.t.bind(t, 6114, 23)),
          Promise.resolve().then(t.t.bind(t, 9727, 23)),
          Promise.resolve().then(t.t.bind(t, 9671, 23)),
          Promise.resolve().then(t.t.bind(t, 1868, 23)),
          Promise.resolve().then(t.t.bind(t, 4759, 23));
      },
      1891: () => {},
      4932: (e, s, t) => {
        'use strict';
        t.d(s, { default: () => o });
        var i = t(326),
          n = t(5047);
        function o({ label: e, fallbackHref: s = '/', className: t }) {
          let o = (0, n.useRouter)();
          return (0, i.jsxs)('button', {
            type: 'button',
            onClick: () => {
              try {
                o.back();
              } catch {
                window.location.href = s;
              }
            },
            className:
              t ??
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
      1506: (e, s, t) => {
        'use strict';
        t.r(s), t.d(s, { default: () => d, metadata: () => l });
        var i = t(9510),
          n = t(5384),
          o = t.n(n),
          a = t(1615);
        t(7272);
        var r = t(5902);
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
          let s = (0, r.xy)({
            acceptLanguageHeader: (0, a.headers)().get('accept-language'),
            cookieLang: a.cookies().get(r.Fx)?.value,
          });
          return i.jsx('html', {
            lang: s,
            children: i.jsx('body', { className: o().className, children: e }),
          });
        }
      },
      4039: (e, s, t) => {
        'use strict';
        t.r(s), t.d(s, { default: () => p, dynamic: () => c, metadata: () => d });
        var i = t(9510),
          n = t(1615),
          o = t(7710),
          a = t(7371),
          r = t(6694),
          l = t(5902);
        let d = {
            title: 'Termos de Uso - NeverDrop',
            description: 'Termos de Uso do aplicativo NeverDrop',
          },
          c = 'force-dynamic',
          u = { en: 'en-US', 'pt-BR': 'pt-BR', es: 'es-ES', fr: 'fr-FR', de: 'de-DE' };
        function p() {
          let e = (0, l.xy)({
              acceptLanguageHeader: (0, n.headers)().get('accept-language'),
              cookieLang: n.cookies().get(l.Fx)?.value,
            }),
            s = (function (e) {
              let s = {
                'pt-BR': {
                  title: 'Termos de Uso',
                  lastUpdated: '\xdaltima atualiza\xe7\xe3o',
                  back: 'Voltar',
                  s1Title: '1. Aceita\xe7\xe3o',
                  s1Body:
                    'Ao usar o NeverDrop, voc\xea concorda com estes termos. Se n\xe3o concordar, n\xe3o use o app.',
                  s2Title: '2. Servi\xe7o',
                  s2Body:
                    'Aplicativo de registro e acompanhamento de treinos. H\xe1 funcionalidades gratuitas e recursos PRO (assinatura/compra).',
                  s3Title: '3. Conta',
                  s3Bullets: [
                    'Conta \xe9 opcional para funcionalidades b\xe1sicas',
                    'Voc\xea \xe9 respons\xe1vel pela seguran\xe7a da conta',
                    'Forne\xe7a informa\xe7\xf5es verdadeiras',
                    'Uma pessoa = uma conta',
                  ],
                  s4Title: '4. PRO',
                  s4Bullets: [
                    'Pode existir compra \xfanica (lifetime) e/ou assinatura',
                    'Pagamentos via Google Play Store',
                    'Reembolsos seguem as pol\xedticas da loja',
                  ],
                  s5Title: '5. Uso Proibido',
                  s5Bullets: [
                    'Atividades ilegais',
                    'Acesso n\xe3o autorizado a sistemas',
                    'Engenharia reversa',
                    'Compartilhar conta',
                    'Bots ou automa\xe7\xe3o abusiva',
                  ],
                  s6Title: '6. Aviso Importante',
                  s6Badge: 'Sa\xfade',
                  s6BodyPrefix: 'NeverDrop \xe9 uma ferramenta de registro.',
                  s6BodyBold: 'N\xe3o somos profissionais de sa\xfade',
                  s6BodySuffix: 'Consulte m\xe9dico e educador f\xedsico quando necess\xe1rio.',
                  s7Title: '7. Limita\xe7\xe3o',
                  s7Body:
                    'N\xe3o nos responsabilizamos por danos indiretos, incidentais ou consequenciais decorrentes do uso do app.',
                  s8Title: '8. Modifica\xe7\xf5es',
                  s8Body:
                    'Podemos modificar estes termos a qualquer momento. O uso continuado implica aceita\xe7\xe3o.',
                  s9Title: '9. Lei Aplic\xe1vel',
                  s9Body:
                    'Aplicam-se as leis do Brasil. Disputas ser\xe3o resolvidas nos tribunais brasileiros.',
                  s10Title: '10. Contato',
                  s10Body: 'D\xfavidas: ',
                },
                en: {
                  title: 'Terms of Use',
                  lastUpdated: 'Last updated',
                  back: 'Back',
                  s1Title: '1. Acceptance',
                  s1Body:
                    'By using NeverDrop, you agree to these terms. If you do not agree, do not use the app.',
                  s2Title: '2. Service',
                  s2Body:
                    'Workout logging and tracking app. It includes free features and optional PRO features (subscription/purchase).',
                  s3Title: '3. Account',
                  s3Bullets: [
                    'An account is optional for basic features',
                    'You are responsible for keeping your account secure',
                    'Provide accurate information',
                    'One person = one account',
                  ],
                  s4Title: '4. PRO',
                  s4Bullets: [
                    'May include a one-time purchase (lifetime) and/or subscriptions',
                    'Payments are processed via Google Play Store',
                    'Refunds follow the store policies',
                  ],
                  s5Title: '5. Prohibited Use',
                  s5Bullets: [
                    'Illegal activities',
                    'Unauthorized access to systems',
                    'Reverse engineering',
                    'Account sharing',
                    'Abusive automation/bots',
                  ],
                  s6Title: '6. Important Notice',
                  s6Badge: 'Health',
                  s6BodyPrefix: 'NeverDrop is a logging tool.',
                  s6BodyBold: 'We are not health professionals',
                  s6BodySuffix: 'Consult a doctor or qualified professional when needed.',
                  s7Title: '7. Limitation of Liability',
                  s7Body:
                    'We are not liable for indirect, incidental, or consequential damages arising from the use of the app.',
                  s8Title: '8. Changes',
                  s8Body: 'We may change these terms at any time. Continued use means acceptance.',
                  s9Title: '9. Governing Law',
                  s9Body: 'Brazilian law applies. Disputes shall be resolved in Brazilian courts.',
                  s10Title: '10. Contact',
                  s10Body: 'Questions: ',
                },
                es: {
                  title: 'T\xe9rminos de Uso',
                  lastUpdated: '\xdaltima actualizaci\xf3n',
                  back: 'Volver',
                  s1Title: '1. Aceptaci\xf3n',
                  s1Body:
                    'Al usar NeverDrop, aceptas estos t\xe9rminos. Si no est\xe1s de acuerdo, no uses la app.',
                  s2Title: '2. Servicio',
                  s2Body:
                    'App para registrar y seguir entrenamientos. Incluye funciones gratuitas y funciones PRO opcionales (suscripci\xf3n/compra).',
                  s3Title: '3. Cuenta',
                  s3Bullets: [
                    'La cuenta es opcional para funciones b\xe1sicas',
                    'Eres responsable de la seguridad de tu cuenta',
                    'Proporciona informaci\xf3n veraz',
                    'Una persona = una cuenta',
                  ],
                  s4Title: '4. PRO',
                  s4Bullets: [
                    'Puede incluir compra \xfanica (de por vida) y/o suscripciones',
                    'Pagos procesados por Google Play Store',
                    'Los reembolsos siguen las pol\xedticas de la tienda',
                  ],
                  s5Title: '5. Uso Prohibido',
                  s5Bullets: [
                    'Actividades ilegales',
                    'Acceso no autorizado a sistemas',
                    'Ingenier\xeda inversa',
                    'Compartir cuenta',
                    'Automatizaci\xf3n/bots abusivos',
                  ],
                  s6Title: '6. Aviso Importante',
                  s6Badge: 'Salud',
                  s6BodyPrefix: 'NeverDrop es una herramienta de registro.',
                  s6BodyBold: 'No somos profesionales de la salud',
                  s6BodySuffix:
                    'Consulta a un m\xe9dico o profesional cualificado cuando sea necesario.',
                  s7Title: '7. Limitaci\xf3n',
                  s7Body:
                    'No nos hacemos responsables por da\xf1os indirectos, incidentales o consecuentes derivados del uso de la app.',
                  s8Title: '8. Cambios',
                  s8Body:
                    'Podemos cambiar estos t\xe9rminos en cualquier momento. El uso continuado implica aceptaci\xf3n.',
                  s9Title: '9. Ley Aplicable',
                  s9Body:
                    'Se aplica la ley de Brasil. Las disputas se resolver\xe1n en tribunales brasile\xf1os.',
                  s10Title: '10. Contacto',
                  s10Body: 'Dudas: ',
                },
                fr: {
                  title: 'Conditions d’utilisation',
                  lastUpdated: 'Derni\xe8re mise \xe0 jour',
                  back: 'Retour',
                  s1Title: '1. Acceptation',
                  s1Body:
                    'En utilisant NeverDrop, vous acceptez ces conditions. Si vous n’\xeates pas d’accord, n’utilisez pas l’application.',
                  s2Title: '2. Service',
                  s2Body:
                    'Application de suivi et d’enregistrement d’entra\xeenements. Fonctionnalit\xe9s gratuites + fonctionnalit\xe9s PRO optionnelles (abonnement/achat).',
                  s3Title: '3. Compte',
                  s3Bullets: [
                    'Un compte est facultatif pour les fonctionnalit\xe9s de base',
                    'Vous \xeates responsable de la s\xe9curit\xe9 de votre compte',
                    'Fournissez des informations exactes',
                    'Une personne = un compte',
                  ],
                  s4Title: '4. PRO',
                  s4Bullets: [
                    'Peut inclure un achat unique (\xe0 vie) et/ou des abonnements',
                    'Paiements via Google Play Store',
                    'Les remboursements suivent les politiques de la boutique',
                  ],
                  s5Title: '5. Utilisation Interdite',
                  s5Bullets: [
                    'Activit\xe9s ill\xe9gales',
                    'Acc\xe8s non autoris\xe9 \xe0 des syst\xe8mes',
                    'R\xe9tro‑ing\xe9nierie',
                    'Partage de compte',
                    'Automatisation/bots abusifs',
                  ],
                  s6Title: '6. Avis Important',
                  s6Badge: 'Sant\xe9',
                  s6BodyPrefix: 'NeverDrop est un outil de suivi.',
                  s6BodyBold: 'Nous ne sommes pas des professionnels de sant\xe9',
                  s6BodySuffix:
                    'Consultez un m\xe9decin ou un professionnel qualifi\xe9 si n\xe9cessaire.',
                  s7Title: '7. Limitation de responsabilit\xe9',
                  s7Body:
                    'Nous ne sommes pas responsables des dommages indirects, accessoires ou cons\xe9cutifs li\xe9s \xe0 l’utilisation de l’application.',
                  s8Title: '8. Modifications',
                  s8Body:
                    'Nous pouvons modifier ces conditions \xe0 tout moment. L’utilisation continue vaut acceptation.',
                  s9Title: '9. Droit applicable',
                  s9Body:
                    'Le droit br\xe9silien s’applique. Les litiges seront tranch\xe9s par les tribunaux br\xe9siliens.',
                  s10Title: '10. Contact',
                  s10Body: 'Questions : ',
                },
                de: {
                  title: 'Nutzungsbedingungen',
                  lastUpdated: 'Zuletzt aktualisiert',
                  back: 'Zur\xfcck',
                  s1Title: '1. Zustimmung',
                  s1Body:
                    'Durch die Nutzung von NeverDrop stimmen Sie diesen Bedingungen zu. Wenn Sie nicht zustimmen, nutzen Sie die App nicht.',
                  s2Title: '2. Dienst',
                  s2Body:
                    'App zum Protokollieren und Verfolgen von Trainings. Enth\xe4lt kostenlose Funktionen und optionale PRO‑Funktionen (Abo/Kauf).',
                  s3Title: '3. Konto',
                  s3Bullets: [
                    'Ein Konto ist f\xfcr Basisfunktionen optional',
                    'Sie sind f\xfcr die Sicherheit Ihres Kontos verantwortlich',
                    'Geben Sie korrekte Informationen an',
                    'Eine Person = ein Konto',
                  ],
                  s4Title: '4. PRO',
                  s4Bullets: [
                    'Kann einen Einmalkauf (Lifetime) und/oder Abonnements beinhalten',
                    'Zahlungen erfolgen \xfcber den Google Play Store',
                    'R\xfcckerstattungen richten sich nach den Store‑Richtlinien',
                  ],
                  s5Title: '5. Unzul\xe4ssige Nutzung',
                  s5Bullets: [
                    'Illegale Aktivit\xe4ten',
                    'Unbefugter Zugriff auf Systeme',
                    'Reverse Engineering',
                    'Kontoteilung',
                    'Missbr\xe4uchliche Automatisierung/Bots',
                  ],
                  s6Title: '6. Wichtiger Hinweis',
                  s6Badge: 'Gesundheit',
                  s6BodyPrefix: 'NeverDrop ist ein Protokoll‑Tool.',
                  s6BodyBold: 'Wir sind keine Gesundheitsfachkr\xe4fte',
                  s6BodySuffix:
                    'Konsultieren Sie bei Bedarf einen Arzt oder qualifizierte Fachkr\xe4fte.',
                  s7Title: '7. Haftungsbeschr\xe4nkung',
                  s7Body:
                    'Wir haften nicht f\xfcr indirekte, beil\xe4ufige oder Folgesch\xe4den, die aus der Nutzung der App entstehen.',
                  s8Title: '8. \xc4nderungen',
                  s8Body:
                    'Wir k\xf6nnen diese Bedingungen jederzeit \xe4ndern. Die weitere Nutzung gilt als Zustimmung.',
                  s9Title: '9. Anwendbares Recht',
                  s9Body:
                    'Es gilt brasilianisches Recht. Streitigkeiten werden vor brasilianischen Gerichten entschieden.',
                  s10Title: '10. Kontakt',
                  s10Body: 'Fragen: ',
                },
              };
              return s[e ?? 'en'] ?? s.en;
            })(e),
            t = u[e ?? 'en'] ?? 'en-US';
          return (0, i.jsxs)('main', {
            className: 'min-h-screen bg-[#0a0a0f]',
            children: [
              i.jsx(m, { backLabel: s.back }),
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
                          children: s.title,
                        }),
                        (0, i.jsxs)('p', {
                          className: 'text-gray-500 mt-2',
                          children: [s.lastUpdated, ': ', new Date().toLocaleDateString(t)],
                        }),
                      ],
                    }),
                    (0, i.jsxs)('div', {
                      className: 'space-y-6',
                      children: [
                        i.jsx(g, {
                          title: s.s1Title,
                          children: i.jsx('p', { children: s.s1Body }),
                        }),
                        i.jsx(g, {
                          title: s.s2Title,
                          children: i.jsx('p', { children: s.s2Body }),
                        }),
                        i.jsx(g, {
                          title: s.s3Title,
                          children: i.jsx('ul', {
                            className: 'list-disc list-inside space-y-2 text-gray-400',
                            children: s.s3Bullets.map((e) => i.jsx('li', { children: e }, e)),
                          }),
                        }),
                        i.jsx(g, {
                          title: s.s4Title,
                          children: i.jsx('ul', {
                            className: 'list-disc list-inside space-y-2 text-gray-400',
                            children: s.s4Bullets.map((e) => i.jsx('li', { children: e }, e)),
                          }),
                        }),
                        i.jsx(g, {
                          title: s.s5Title,
                          children: i.jsx('ul', {
                            className: 'list-disc list-inside space-y-2 text-gray-400',
                            children: s.s5Bullets.map((e) => i.jsx('li', { children: e }, e)),
                          }),
                        }),
                        i.jsx(g, {
                          title: s.s6Title,
                          children: (0, i.jsxs)('div', {
                            className: 'bg-[#f97316]/10 border border-[#f97316]/30 rounded-xl p-4',
                            children: [
                              (0, i.jsxs)('p', {
                                className: 'text-[#f97316] font-semibold',
                                children: ['⚠️ ', s.s6Badge],
                              }),
                              (0, i.jsxs)('p', {
                                className: 'text-gray-400 mt-2',
                                children: [
                                  s.s6BodyPrefix,
                                  ' ',
                                  i.jsx('strong', {
                                    className: 'text-white',
                                    children: s.s6BodyBold,
                                  }),
                                  '. ',
                                  s.s6BodySuffix,
                                ],
                              }),
                            ],
                          }),
                        }),
                        i.jsx(g, {
                          title: s.s7Title,
                          children: i.jsx('p', { children: s.s7Body }),
                        }),
                        i.jsx(g, {
                          title: s.s8Title,
                          children: i.jsx('p', { children: s.s8Body }),
                        }),
                        i.jsx(g, {
                          title: s.s9Title,
                          children: i.jsx('p', { children: s.s9Body }),
                        }),
                        i.jsx(g, {
                          title: s.s10Title,
                          children: (0, i.jsxs)('p', {
                            children: [
                              s.s10Body,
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
                    i.jsx(h, { label: s.back }),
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
                  i.jsx(r.ZP, { label: e }),
                  (0, i.jsxs)(a.default, {
                    href: '/',
                    className: 'flex items-center gap-3 min-w-0',
                    children: [
                      i.jsx(o.default, {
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
        function g({ title: e, children: s }) {
          return (0, i.jsxs)('section', {
            className: 'bg-[#12121a] border border-white/5 rounded-2xl p-6',
            children: [
              i.jsx('h2', { className: 'text-xl font-bold text-[#06b6d4] mb-4', children: e }),
              i.jsx('div', { className: 'text-gray-400 leading-relaxed', children: s }),
            ],
          });
        }
        function h({ label: e }) {
          return i.jsx('div', {
            className: 'mt-12 pt-8 border-t border-white/5',
            children: (0, i.jsxs)(a.default, {
              href: '/',
              className:
                'text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2',
              children: [i.jsx('span', { children: '←' }), ' ', e],
            }),
          });
        }
      },
      6694: (e, s, t) => {
        'use strict';
        t.d(s, { ZP: () => r });
        var i = t(8570);
        let n = (0, i.createProxy)(
            String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx`,
          ),
          { __esModule: o, $$typeof: a } = n;
        n.default;
        let r = (0, i.createProxy)(
          String.raw`/home/rog/mrRog/meu-app-treino/website/components/BackButton.tsx#default`,
        );
      },
      5902: (e, s, t) => {
        'use strict';
        t.d(s, { Fx: () => n, xy: () => a });
        let i = ['en', 'pt-BR', 'es', 'fr', 'de'],
          n = 'site_lang';
        function o(e) {
          if (!e) return null;
          let s = e.trim();
          if ('string' == typeof s && i.includes(s)) return s;
          let t = s.toLowerCase();
          return t.startsWith('pt')
            ? 'pt-BR'
            : t.startsWith('es')
            ? 'es'
            : t.startsWith('fr')
            ? 'fr'
            : t.startsWith('de')
            ? 'de'
            : t.startsWith('en')
            ? 'en'
            : null;
        }
        function a(e) {
          return (
            o(e.cookieLang ?? null) ||
            (function (e) {
              let s = (e ?? '').trim();
              if (!s) return 'en';
              for (let e of s
                .split(',')
                .map((e) => e.trim())
                .filter(Boolean)
                .map((e, s) => {
                  let [t, ...i] = e.split(';').map((e) => e.trim()),
                    n = 1;
                  for (let e of i) {
                    let [s, t] = e.split('=').map((e) => e.trim());
                    if ('q' === s && t) {
                      let e = Number(t);
                      Number.isNaN(e) || (n = e);
                    }
                  }
                  return { range: t ?? '', q: n, index: s };
                })
                .filter((e) => '*' !== e.range)
                .sort((e, s) => (s.q !== e.q ? s.q - e.q : e.index - s.index))) {
                let s = o(e.range);
                if (s) return s;
              }
              return 'en';
            })(e.acceptLanguageHeader ?? null)
          );
        }
      },
      7272: () => {},
    });
  var s = require('../../webpack-runtime.js');
  s.C(e);
  var t = (e) => s((s.s = e)),
    i = s.X(0, [428, 481, 404, 556], () => t(2548));
  module.exports = i;
})();
