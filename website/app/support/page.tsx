import { cookies, headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import BackButton from '../../components/BackButton';
import { resolveSiteLang, SITE_LANG_COOKIE } from '../../lib/lang';

export const metadata = {
  title: 'Suporte - NeverDrop',
  description: 'Central de ajuda e suporte do NeverDrop',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export default function SupportPage() {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });
  const t = getSupportCopy(lang);

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      <Nav backLabel={t.back} />

      <article className="pt-28 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12 text-center">
            <span className="text-[#06b6d4] font-bold text-sm tracking-widest">{t.badge}</span>
            <h1 className="text-3xl md:text-4xl font-black text-white mt-2">{t.title}</h1>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">{t.subtitle}</p>
          </div>

          {/* Contact Card */}
          <div className="bg-gradient-to-br from-[#06b6d4]/10 to-[#3b82f6]/10 border border-[#06b6d4]/20 rounded-3xl p-8 mb-12 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-3xl">💬</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{t.contactTitle}</h2>
            <p className="text-gray-400 mb-6">{t.contactSubtitle}</p>
            <a
              href="mailto:support@neverdrop.app"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              support@neverdrop.app
            </a>

            <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center bg-[#12121a] border border-white/10 text-white px-5 py-3 rounded-xl font-bold hover:bg-white/5 transition-all"
              >
                {t.contactPage}
              </Link>
              <Link
                href="/report-bug"
                className="inline-flex items-center justify-center bg-[#12121a] border border-white/10 text-white px-5 py-3 rounded-xl font-bold hover:bg-white/5 transition-all"
              >
                {t.reportBug}
              </Link>
            </div>
          </div>

          {/* FAQ */}
          <h2 className="text-2xl font-bold text-white mb-6 text-center">{t.faqTitle}</h2>

          <div className="space-y-4">
            <FAQ question={t.q1} answer={t.a1} />

            <FAQ question={t.q2} answer={t.a2} />

            <FAQ question={t.q3} answer={t.a3} />

            <FAQ question={t.q4} answer={t.a4} />

            <FAQ
              question={t.q5}
              answer={
                <>
                  {t.a5Prefix}{' '}
                  <Link href="/delete-account" className="text-[#06b6d4] hover:underline">
                    /delete-account
                  </Link>
                  {t.a5Suffix}
                </>
              }
            />

            <FAQ question={t.q6} answer={t.a6} />

            <FAQ question={t.q7} answer={t.a7} />

            <FAQ
              question={t.q8}
              answer={
                <>
                  {t.a8Prefix}{' '}
                  <a href="mailto:support@neverdrop.app" className="text-[#06b6d4] hover:underline">
                    support@neverdrop.app
                  </a>{' '}
                  {t.a8Suffix}
                </>
              }
            />
          </div>

          <BackLink label={t.back} />
        </div>
      </article>
    </main>
  );
}

type Lang = 'en' | 'pt-BR' | 'es' | 'fr' | 'de';

function getSupportCopy(lang: string) {
  const dict: Record<
    Lang,
    {
      badge: string;
      title: string;
      subtitle: string;
      contactTitle: string;
      contactSubtitle: string;
      contactPage: string;
      reportBug: string;
      faqTitle: string;
      back: string;
      q1: string;
      a1: string;
      q2: string;
      a2: string;
      q3: string;
      a3: string;
      q4: string;
      a4: string;
      q5: string;
      a5Prefix: string;
      a5Suffix: string;
      q6: string;
      a6: string;
      q7: string;
      a7: string;
      q8: string;
      a8Prefix: string;
      a8Suffix: string;
    }
  > = {
    'pt-BR': {
      badge: 'SUPORTE',
      title: 'Como podemos ajudar?',
      subtitle: 'Encontre respostas ou entre em contato.',
      contactTitle: 'Fale Conosco',
      contactSubtitle: 'Respondemos em até 24h úteis',
      contactPage: 'Página de contato',
      reportBug: 'Reportar bug',
      faqTitle: 'Perguntas Frequentes',
      back: 'Voltar',
      q1: 'Como faço backup dos meus dados?',
      a1: 'Backup automático disponível para PRO. Dados sincronizados com a nuvem ao criar conta. Plano grátis = dados locais.',
      q2: 'Posso usar offline?',
      a2: 'Sim! 100% offline. Registre treinos sem internet. Sincroniza depois (PRO).',
      q3: 'Como restauro PRO?',
      a3: "Perfil → PRO → 'Restaurar compras'. Use a mesma conta Google da compra original.",
      q4: 'Posso cancelar assinatura?',
      a4: 'Sim. Google Play → Assinaturas. Acesso continua até o fim do período.',
      q5: 'Como excluo minha conta?',
      a5Prefix: 'Acesse',
      a5Suffix: '. Dados removidos permanentemente.',
      q6: 'Terá versão iOS?',
      a6: 'Estamos trabalhando! Por enquanto só Android. Acompanhe as novidades.',
      q7: 'Perdi dados, como recupero?',
      a7: 'Com conta PRO: faça login com mesmo email. Sem conta: dados locais não são recuperáveis.',
      q8: 'Como reporto bug?',
      a8Prefix: 'Email para',
      a8Suffix: 'com descrição, dispositivo e versão.',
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
      title: '¿En qué podemos ayudarte?',
      subtitle: 'Encuentra respuestas o contáctanos.',
      contactTitle: 'Contáctanos',
      contactSubtitle: 'Respondemos en 1 día hábil',
      contactPage: 'Página de contacto',
      reportBug: 'Reportar un error',
      faqTitle: 'Preguntas Frecuentes',
      back: 'Volver',
      q1: '¿Cómo hago una copia de seguridad de mis datos?',
      a1: 'La copia automática está disponible para PRO. Los datos se sincronizan con la nube al crear una cuenta. Plan gratis = solo datos locales.',
      q2: '¿Puedo usarla sin internet?',
      a2: 'Sí. Funciona 100% offline. Registra entrenamientos sin internet y sincroniza después (PRO).',
      q3: '¿Cómo restauro PRO?',
      a3: "Perfil → PRO → 'Restaurar compras'. Usa la misma cuenta de Google con la que compraste.",
      q4: '¿Puedo cancelar la suscripción?',
      a4: 'Sí. Google Play → Suscripciones. El acceso continúa hasta el final del periodo.',
      q5: '¿Cómo elimino mi cuenta?',
      a5Prefix: 'Ve a',
      a5Suffix: '. Tus datos se eliminarán permanentemente.',
      q6: '¿Habrá versión para iOS?',
      a6: '¡Estamos trabajando en ello! Por ahora solo Android.',
      q7: 'Perdí datos — ¿puedo recuperarlos?',
      a7: 'Con cuenta PRO: inicia sesión con el mismo email. Sin cuenta: los datos locales no se pueden recuperar.',
      q8: '¿Cómo reporto un bug?',
      a8Prefix: 'Envía un email a',
      a8Suffix: 'con pasos, dispositivo y versión.',
    },
    fr: {
      badge: 'AIDE',
      title: 'Comment pouvons-nous aider ?',
      subtitle: 'Trouvez des réponses ou contactez-nous.',
      contactTitle: 'Nous contacter',
      contactSubtitle: 'Réponse sous 1 jour ouvré',
      contactPage: 'Page de contact',
      reportBug: 'Signaler un bug',
      faqTitle: 'Questions fréquentes',
      back: 'Retour',
      q1: 'Comment sauvegarder mes données ?',
      a1: 'La sauvegarde automatique est disponible pour PRO. Les données se synchronisent dans le cloud lors de la création du compte. Offre gratuite = données locales uniquement.',
      q2: 'Puis-je l’utiliser hors ligne ?',
      a2: 'Oui. 100% hors ligne. Enregistrez vos séances sans internet et synchronisez plus tard (PRO).',
      q3: 'Comment restaurer PRO ?',
      a3: "Profil → PRO → 'Restaurer les achats'. Utilisez le même compte Google que lors de l’achat.",
      q4: 'Puis-je annuler l’abonnement ?',
      a4: 'Oui. Google Play → Abonnements. L’accès reste actif jusqu’à la fin de la période.',
      q5: 'Comment supprimer mon compte ?',
      a5Prefix: 'Allez sur',
      a5Suffix: '. Vos données seront supprimées définitivement.',
      q6: 'Y aura-t-il une version iOS ?',
      a6: 'Nous y travaillons ! Pour l’instant, Android seulement.',
      q7: 'J’ai perdu des données — puis-je les récupérer ?',
      a7: 'Avec un compte PRO : reconnectez-vous avec le même email. Sans compte : les données locales ne sont pas récupérables.',
      q8: 'Comment signaler un bug ?',
      a8Prefix: 'Envoyez un email à',
      a8Suffix: 'avec étapes, appareil et version.',
    },
    de: {
      badge: 'HILFE',
      title: 'Wie können wir helfen?',
      subtitle: 'Finde Antworten oder kontaktiere uns.',
      contactTitle: 'Kontakt',
      contactSubtitle: 'Antwort innerhalb von 1 Werktag',
      contactPage: 'Kontaktseite',
      reportBug: 'Bug melden',
      faqTitle: 'Häufige Fragen',
      back: 'Zurück',
      q1: 'Wie sichere ich meine Daten?',
      a1: 'Automatisches Backup gibt es für PRO. Daten werden beim Erstellen eines Kontos in die Cloud synchronisiert. Gratis-Version = nur lokal.',
      q2: 'Kann ich offline nutzen?',
      a2: 'Ja. 100% offline. Trainings ohne Internet protokollieren und später synchronisieren (PRO).',
      q3: 'Wie stelle ich PRO wieder her?',
      a3: "Profil → PRO → 'Käufe wiederherstellen'. Nutze dasselbe Google-Konto wie beim Kauf.",
      q4: 'Kann ich das Abo kündigen?',
      a4: 'Ja. Google Play → Abonnements. Zugriff bleibt bis zum Ende des Zeitraums.',
      q5: 'Wie lösche ich mein Konto?',
      a5Prefix: 'Gehe zu',
      a5Suffix: '. Deine Daten werden dauerhaft gelöscht.',
      q6: 'Kommt eine iOS-Version?',
      a6: 'Wir arbeiten daran! Aktuell nur Android.',
      q7: 'Ich habe Daten verloren — kann ich sie wiederherstellen?',
      a7: 'Mit PRO-Konto: mit derselben E-Mail einloggen. Ohne Konto: lokale Daten sind nicht wiederherstellbar.',
      q8: 'Wie melde ich einen Bug?',
      a8Prefix: 'Schreibe an',
      a8Suffix: 'mit Beschreibung, Gerät und Version.',
    },
  };

  return dict[(lang as Lang) ?? 'en'] ?? dict.en;
}

function Nav({ backLabel }: { backLabel: string }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center gap-4">
          <BackButton label={backLabel} />
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <Image
              src="/icon.png"
              alt="NeverDrop"
              width={40}
              height={40}
              className="rounded-xl shrink-0"
            />
            <span className="font-black text-lg sm:text-xl tracking-[0.2em] text-white truncate">
              NEVERDROP
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

function FAQ({ question, answer }: { question: string; answer: React.ReactNode }) {
  return (
    <details className="group bg-[#12121a] border border-white/5 rounded-2xl overflow-hidden">
      <summary className="flex items-center justify-between p-6 cursor-pointer hover:bg-white/5 transition-colors">
        <span className="font-semibold text-white pr-4">{question}</span>
        <span className="text-[#06b6d4] text-2xl group-open:rotate-45 transition-transform">+</span>
      </summary>
      <div className="px-6 pb-6 text-gray-400 leading-relaxed">{answer}</div>
    </details>
  );
}

function BackLink({ label }: { label: string }) {
  return (
    <div className="mt-12 pt-8 border-t border-white/5">
      <Link
        href="/"
        className="text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2"
      >
        <span>←</span> {label}
      </Link>
    </div>
  );
}
