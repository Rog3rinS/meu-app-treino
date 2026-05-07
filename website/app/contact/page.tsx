import { cookies, headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import BackButton from '../../components/BackButton';
import { resolveSiteLang, SITE_LANG_COOKIE } from '../../lib/lang';

export const metadata = {
  title: 'Contato - NeverDrop',
  description: 'Entre em contato com o suporte do NeverDrop',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

type Lang = 'en' | 'pt-BR' | 'es' | 'fr' | 'de';

export default function ContactPage() {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });
  const t = getContactCopy(lang);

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

          <div className="bg-gradient-to-br from-[#06b6d4]/10 to-[#3b82f6]/10 border border-[#06b6d4]/20 rounded-3xl p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-3xl">✉️</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{t.cardTitle}</h2>
            <p className="text-gray-400 mb-6">{t.cardSubtitle}</p>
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
          </div>

          <div className="mt-10 text-center">
            <p className="text-gray-500 text-sm">
              {t.footerPrefix}{' '}
              <Link href="/report-bug" className="text-[#06b6d4] hover:underline">
                {t.footerLink}
              </Link>
              .
            </p>
          </div>

          <BackLink label={t.back} />
        </div>
      </article>
    </main>
  );
}

function getContactCopy(lang: string) {
  const dict: Record<
    Lang,
    {
      badge: string;
      title: string;
      subtitle: string;
      cardTitle: string;
      cardSubtitle: string;
      footerPrefix: string;
      footerLink: string;
      back: string;
    }
  > = {
    'pt-BR': {
      badge: 'CONTATO',
      title: 'Fale com a gente',
      subtitle:
        'Precisa de ajuda, tem uma sugestão ou quer tirar uma dúvida? Responderemos o mais rápido possível.',
      cardTitle: 'Email do suporte',
      cardSubtitle: 'Respondemos em até 24h úteis',
      footerPrefix: 'Para reportar um bug, use a página',
      footerLink: 'Reportar bug',
      back: 'Voltar para Suporte',
    },
    en: {
      badge: 'CONTACT',
      title: 'Contact us',
      subtitle: 'Need help, have a suggestion, or a question? We’ll reply as soon as possible.',
      cardTitle: 'Support email',
      cardSubtitle: 'We reply within 1 business day',
      footerPrefix: 'To report a bug, use the page',
      footerLink: 'Report a bug',
      back: 'Back to Help',
    },
    es: {
      badge: 'CONTACTO',
      title: 'Contáctanos',
      subtitle:
        '¿Necesitas ayuda, tienes una sugerencia o una pregunta? Responderemos lo antes posible.',
      cardTitle: 'Email de soporte',
      cardSubtitle: 'Respondemos en 1 día hábil',
      footerPrefix: 'Para reportar un error, usa la página',
      footerLink: 'Reportar un error',
      back: 'Volver a Ayuda',
    },
    fr: {
      badge: 'CONTACT',
      title: 'Nous contacter',
      subtitle: 'Besoin d’aide, une suggestion ou une question ? Nous répondrons au plus vite.',
      cardTitle: 'Email du support',
      cardSubtitle: 'Réponse sous 1 jour ouvré',
      footerPrefix: 'Pour signaler un bug, utilisez la page',
      footerLink: 'Signaler un bug',
      back: 'Retour à l’aide',
    },
    de: {
      badge: 'KONTAKT',
      title: 'Kontakt',
      subtitle:
        'Brauchst du Hilfe, hast du einen Vorschlag oder eine Frage? Wir antworten so schnell wie möglich.',
      cardTitle: 'Support‑E-Mail',
      cardSubtitle: 'Antwort innerhalb von 1 Werktag',
      footerPrefix: 'Um einen Bug zu melden, nutze die Seite',
      footerLink: 'Bug melden',
      back: 'Zurück zur Hilfe',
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

function BackLink({ label }: { label: string }) {
  return (
    <div className="mt-12 pt-8 border-t border-white/5">
      <Link
        href="/support"
        className="text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2"
      >
        <span>←</span> {label}
      </Link>
    </div>
  );
}
