import { cookies, headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import BackButton from '../../components/BackButton';
import { resolveSiteLang, SITE_LANG_COOKIE } from '../../lib/lang';

export const metadata = {
  title: 'Reportar Bug - NeverDrop',
  description: 'Como reportar um bug do NeverDrop',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

type Lang = 'en' | 'pt-BR' | 'es' | 'fr' | 'de';

export default function ReportBugPage() {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });

  const ui = getReportBugCopy(lang);

  const subject = encodeURIComponent(ui.mailSubject);
  const body = encodeURIComponent(ui.mailBodyLines.join('\n'));

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      <Nav backLabel={ui.back} />

      <article className="pt-28 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12 text-center">
            <span className="text-[#06b6d4] font-bold text-sm tracking-widest">{ui.badge}</span>
            <h1 className="text-3xl md:text-4xl font-black text-white mt-2">{ui.title}</h1>
            <p className="text-gray-400 mt-4 max-w-xl mx-auto">{ui.subtitle}</p>
          </div>

          <div className="bg-[#12121a] border border-white/5 rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-bold text-[#06b6d4] mb-4">{ui.whatToSend}</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-400">
              {ui.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="bg-gradient-to-br from-[#06b6d4]/10 to-[#3b82f6]/10 border border-[#06b6d4]/20 rounded-3xl p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-3xl">🐛</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{ui.sendByEmail}</h2>
            <p className="text-gray-400 mb-6">{ui.sendByEmailSubtitle}</p>
            <a
              href={`mailto:support@neverdrop.app?subject=${subject}&body=${body}`}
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
              {ui.action}
            </a>
          </div>

          <BackLink backSupport={ui.backSupport} contact={ui.contact} />
        </div>
      </article>
    </main>
  );
}

function getReportBugCopy(lang: string) {
  const dict: Record<
    Lang,
    {
      badge: string;
      title: string;
      subtitle: string;
      whatToSend: string;
      bullets: string[];
      sendByEmail: string;
      sendByEmailSubtitle: string;
      action: string;
      back: string;
      backSupport: string;
      contact: string;
      mailSubject: string;
      mailBodyLines: string[];
    }
  > = {
    'pt-BR': {
      badge: 'BUG',
      title: 'Reportar um bug',
      subtitle: 'Quanto mais detalhes você enviar, mais rápido conseguimos corrigir.',
      whatToSend: 'O que enviar',
      bullets: [
        'Passo a passo para reproduzir',
        'O que você esperava que acontecesse',
        'O que realmente aconteceu',
        'Modelo do aparelho e versão do Android',
        'Versão do app',
        'Prints/gravação de tela (se possível)',
      ],
      sendByEmail: 'Enviar por email',
      sendByEmailSubtitle: 'Abra o email já com um modelo pronto',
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
        'Versão do app:',
        'Ex: 1.0.0 (build ...)',
        '',
        'Anexos (se possível):',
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
      subtitle: 'Cuantos más detalles incluyas, más rápido podremos corregirlo.',
      whatToSend: 'Qué incluir',
      bullets: [
        'Pasos para reproducir',
        'Qué esperabas que ocurriera',
        'Qué ocurrió realmente',
        'Modelo del dispositivo y versión de Android',
        'Versión de la app',
        'Capturas/grabación de pantalla (si es posible)',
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
        'Versión de la app:',
        'p. ej. 1.0.0 (build ...)',
        '',
        'Adjuntos (si es posible):',
        '- captura / grabación de pantalla',
      ],
    },
    fr: {
      badge: 'BUG',
      title: 'Signaler un bug',
      subtitle: 'Plus vous donnez de détails, plus vite nous pourrons corriger.',
      whatToSend: 'À inclure',
      bullets: [
        'Étapes pour reproduire',
        'Ce que vous attendiez',
        'Ce qui s’est passé',
        'Modèle de l’appareil et version Android',
        'Version de l’app',
        'Captures/vidéo d’écran (si possible)',
      ],
      sendByEmail: 'Envoyer par email',
      sendByEmailSubtitle: 'Ouvrez un email pré-rempli avec un modèle',
      action: 'Signaler un bug',
      back: 'Retour',
      backSupport: 'Aide',
      contact: 'Contact',
      mailSubject: '[NeverDrop] Signalement de bug',
      mailBodyLines: [
        'Décrivez le problème :',
        '',
        'Étapes pour reproduire :',
        '1) ...',
        '2) ...',
        '3) ...',
        '',
        'Résultat attendu :',
        '',
        'Résultat actuel :',
        '',
        'Appareil/Android :',
        'ex. Samsung S23 / Android 14',
        '',
        'Version de l’app :',
        'ex. 1.0.0 (build ...)',
        '',
        'Pièces jointes (si possible) :',
        '- capture / enregistrement d’écran',
      ],
    },
    de: {
      badge: 'BUG',
      title: 'Bug melden',
      subtitle: 'Je mehr Details du angibst, desto schneller können wir es beheben.',
      whatToSend: 'Was angeben',
      bullets: [
        'Schritte zur Reproduktion',
        'Was du erwartet hast',
        'Was tatsächlich passiert ist',
        'Gerätemodell und Android-Version',
        'App-Version',
        'Screenshots/Bildschirmaufnahme (wenn möglich)',
      ],
      sendByEmail: 'Per E-Mail senden',
      sendByEmailSubtitle: 'Öffnet eine E-Mail mit einer Vorlage',
      action: 'Bug melden',
      back: 'Zurück',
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
        'Tatsächliches Ergebnis:',
        '',
        'Gerät/Android:',
        'z. B. Samsung S23 / Android 14',
        '',
        'App-Version:',
        'z. B. 1.0.0 (build ...)',
        '',
        'Anhänge (wenn möglich):',
        '- Screenshot / Bildschirmaufnahme',
      ],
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

function BackLink({ backSupport, contact }: { backSupport: string; contact: string }) {
  return (
    <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-6 flex-wrap">
      <Link
        href="/support"
        className="text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2"
      >
        <span>←</span> {backSupport}
      </Link>
      <Link
        href="/contact"
        className="text-gray-500 hover:text-white transition-colors inline-flex items-center gap-2"
      >
        {contact}
      </Link>
    </div>
  );
}
