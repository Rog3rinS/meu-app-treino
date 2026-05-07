import { cookies, headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import BackButton from '../../components/BackButton';
import { resolveSiteLang, SITE_LANG_COOKIE } from '../../lib/lang';

export const metadata = {
  title: 'Excluir Conta - NeverDrop',
  description: 'Instruções para exclusão de conta no NeverDrop',
};

export const dynamic = 'force-dynamic';

type Lang = 'en' | 'pt-BR' | 'es' | 'fr' | 'de';

export default function DeleteAccountPage() {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });
  const t = getDeleteAccountCopy(lang);

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      <Nav backLabel={t.back} />

      <article className="pt-28 pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="mb-12 text-center">
            <div className="w-20 h-20 bg-red-500/10 border border-red-500/30 rounded-2xl mx-auto mb-6 flex items-center justify-center">
              <span className="text-4xl">🗑️</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white">{t.title}</h1>
            <p className="text-gray-400 mt-4 max-w-lg mx-auto">{t.subtitle}</p>
          </div>

          {/* Warning */}
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="text-red-400 font-bold mb-2">{t.irreversibleTitle}</h3>
                <p className="text-gray-400">
                  {t.irreversibleBodyPrefix}{' '}
                  <strong className="text-white">{t.irreversibleBodyBold}</strong>.{' '}
                  {t.irreversibleBodySuffix}
                </p>
                <ul className="list-disc list-inside mt-3 text-gray-400 space-y-1">
                  {t.deletedBullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Steps */}
          <div className="bg-[#12121a] border border-white/5 rounded-2xl p-8 mb-8">
            <h2 className="text-xl font-bold text-[#06b6d4] mb-6">{t.howToTitle}</h2>

            <div className="space-y-6">
              <Step number={1} title={t.step1Title}>
                {t.step1Body}
              </Step>

              <Step number={2} title={t.step2Title}>
                {t.step2Body}
              </Step>

              <Step number={3} title={t.step3Title}>
                {t.step3Body}
              </Step>

              <Step number={4} title={t.step4Title}>
                {t.step4Body}
              </Step>
            </div>
          </div>

          {/* Alternative */}
          <div className="bg-[#12121a] border border-white/5 rounded-2xl p-8 mb-8">
            <h2 className="text-xl font-bold text-white mb-4">{t.cantAccessTitle}</h2>
            <p className="text-gray-400 mb-6">{t.cantAccessBody}</p>
            <a
              href={`mailto:support@neverdrop.app?subject=${encodeURIComponent(
                t.mailSubject,
              )}&body=${encodeURIComponent(t.mailBodyTemplate)}`}
              className="inline-flex items-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              {t.mailCta}
            </a>
          </div>

          {/* Note */}
          <div className="bg-[#06b6d4]/10 border border-[#06b6d4]/30 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <span className="text-2xl">💡</span>
              <div>
                <h3 className="text-[#06b6d4] font-bold mb-2">{t.localDataTitle}</h3>
                <p className="text-gray-400">{t.localDataBody}</p>
              </div>
            </div>
          </div>

          <BackLink label={t.back} />
        </div>
      </article>
    </main>
  );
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

function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] rounded-lg flex items-center justify-center">
        <span className="text-white font-black text-sm">{number}</span>
      </div>
      <div>
        <h3 className="text-white font-bold mb-1">{title}</h3>
        <p className="text-gray-400">{children}</p>
      </div>
    </div>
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

function getDeleteAccountCopy(lang: string) {
  const dict: Record<
    Lang,
    {
      title: string;
      subtitle: string;
      irreversibleTitle: string;
      irreversibleBodyPrefix: string;
      irreversibleBodyBold: string;
      irreversibleBodySuffix: string;
      deletedBullets: string[];
      howToTitle: string;
      step1Title: string;
      step1Body: string;
      step2Title: string;
      step2Body: string;
      step3Title: string;
      step3Body: string;
      step4Title: string;
      step4Body: string;
      cantAccessTitle: string;
      cantAccessBody: string;
      mailSubject: string;
      mailBodyTemplate: string;
      mailCta: string;
      localDataTitle: string;
      localDataBody: string;
      back: string;
    }
  > = {
    'pt-BR': {
      title: 'Excluir Conta',
      subtitle: 'Siga as instruções para excluir sua conta permanentemente.',
      irreversibleTitle: 'Ação irreversível',
      irreversibleBodyPrefix: 'Exclusão',
      irreversibleBodyBold: 'permanente',
      irreversibleBodySuffix: 'Dados removidos:',
      deletedBullets: [
        'Histórico de treinos sincronizado',
        'Rotinas na nuvem',
        'Configurações de conta',
        'Status PRO (não reembolsável)',
      ],
      howToTitle: 'Como excluir',
      step1Title: 'Abra o NeverDrop',
      step1Body: 'Certifique-se de estar logado na conta correta.',
      step2Title: 'Vá em Configurações',
      step2Body: 'Perfil → Configurações (⚙️)',
      step3Title: 'Dados e Privacidade',
      step3Body: 'Role até a seção de dados.',
      step4Title: 'Excluir conta',
      step4Body: 'Confirme e siga as instruções.',
      cantAccessTitle: 'Não consegue acessar?',
      cantAccessBody: 'Envie email com o endereço da conta que deseja excluir.',
      mailSubject: 'Exclusão de conta',
      mailBodyTemplate: 'Email da conta: [SEU EMAIL]',
      mailCta: 'Enviar solicitação',
      localDataTitle: 'Dados locais',
      localDataBody:
        'Exclusão remove apenas dados da nuvem. Dados locais permanecem até desinstalar o app.',
      back: 'Voltar',
    },
    en: {
      title: 'Delete Account',
      subtitle: 'Follow the steps below to permanently delete your account.',
      irreversibleTitle: 'Irreversible action',
      irreversibleBodyPrefix: 'Deletion is',
      irreversibleBodyBold: 'permanent',
      irreversibleBodySuffix: 'Data removed includes:',
      deletedBullets: [
        'Synced workout history',
        'Cloud routines',
        'Account settings',
        'PRO status (non-refundable)',
      ],
      howToTitle: 'How to delete',
      step1Title: 'Open NeverDrop',
      step1Body: 'Make sure you are signed in to the correct account.',
      step2Title: 'Go to Settings',
      step2Body: 'Profile → Settings (⚙️)',
      step3Title: 'Data & Privacy',
      step3Body: 'Scroll to the data section.',
      step4Title: 'Delete account',
      step4Body: 'Confirm and follow the instructions.',
      cantAccessTitle: "Can't access the app?",
      cantAccessBody: 'Email us with the account email you want to delete.',
      mailSubject: 'Account deletion',
      mailBodyTemplate: 'Account email: [YOUR EMAIL]',
      mailCta: 'Send request',
      localDataTitle: 'Local data',
      localDataBody:
        'Deleting your account removes cloud data only. Local data stays until you uninstall the app.',
      back: 'Back',
    },
    es: {
      title: 'Eliminar cuenta',
      subtitle: 'Sigue los pasos para eliminar tu cuenta de forma permanente.',
      irreversibleTitle: 'Acción irreversible',
      irreversibleBodyPrefix: 'La eliminación es',
      irreversibleBodyBold: 'permanente',
      irreversibleBodySuffix: 'Se eliminarán los datos:',
      deletedBullets: [
        'Historial sincronizado',
        'Rutinas en la nube',
        'Configuración de la cuenta',
        'Estado PRO (no reembolsable)',
      ],
      howToTitle: 'Cómo eliminar',
      step1Title: 'Abre NeverDrop',
      step1Body: 'Asegúrate de iniciar sesión en la cuenta correcta.',
      step2Title: 'Ve a Configuración',
      step2Body: 'Perfil → Configuración (⚙️)',
      step3Title: 'Datos y privacidad',
      step3Body: 'Desplázate hasta la sección de datos.',
      step4Title: 'Eliminar cuenta',
      step4Body: 'Confirma y sigue las instrucciones.',
      cantAccessTitle: '¿No puedes acceder?',
      cantAccessBody: 'Envíanos un email con el correo de la cuenta que deseas eliminar.',
      mailSubject: 'Eliminación de cuenta',
      mailBodyTemplate: 'Email de la cuenta: [TU EMAIL]',
      mailCta: 'Enviar solicitud',
      localDataTitle: 'Datos locales',
      localDataBody:
        'Eliminar la cuenta borra solo los datos en la nube. Los datos locales permanecen hasta desinstalar la app.',
      back: 'Volver',
    },
    fr: {
      title: 'Supprimer le compte',
      subtitle: 'Suivez les étapes pour supprimer votre compte définitivement.',
      irreversibleTitle: 'Action irréversible',
      irreversibleBodyPrefix: 'La suppression est',
      irreversibleBodyBold: 'définitive',
      irreversibleBodySuffix: 'Données supprimées :',
      deletedBullets: [
        'Historique synchronisé',
        'Routines dans le cloud',
        'Paramètres du compte',
        'Statut PRO (non remboursable)',
      ],
      howToTitle: 'Comment supprimer',
      step1Title: 'Ouvrez NeverDrop',
      step1Body: 'Assurez-vous d’être connecté au bon compte.',
      step2Title: 'Allez dans Paramètres',
      step2Body: 'Profil → Paramètres (⚙️)',
      step3Title: 'Données et confidentialité',
      step3Body: 'Faites défiler jusqu’à la section des données.',
      step4Title: 'Supprimer le compte',
      step4Body: 'Confirmez et suivez les instructions.',
      cantAccessTitle: "Vous n'arrivez pas à accéder à l'app ?",
      cantAccessBody: 'Envoyez-nous un email avec l’adresse du compte à supprimer.',
      mailSubject: 'Suppression de compte',
      mailBodyTemplate: 'Email du compte : [VOTRE EMAIL]',
      mailCta: 'Envoyer la demande',
      localDataTitle: 'Données locales',
      localDataBody:
        'La suppression du compte supprime uniquement les données cloud. Les données locales restent jusqu’à désinstallation.',
      back: 'Retour',
    },
    de: {
      title: 'Konto löschen',
      subtitle: 'Folgen Sie den Schritten, um Ihr Konto dauerhaft zu löschen.',
      irreversibleTitle: 'Unwiderrufliche Aktion',
      irreversibleBodyPrefix: 'Die Löschung ist',
      irreversibleBodyBold: 'dauerhaft',
      irreversibleBodySuffix: 'Folgende Daten werden entfernt:',
      deletedBullets: [
        'Synchronisierter Trainingsverlauf',
        'Cloud‑Routinen',
        'Kontoeinstellungen',
        'PRO‑Status (nicht erstattungsfähig)',
      ],
      howToTitle: 'So löschen Sie Ihr Konto',
      step1Title: 'NeverDrop öffnen',
      step1Body: 'Stellen Sie sicher, dass Sie im richtigen Konto angemeldet sind.',
      step2Title: 'Zu Einstellungen gehen',
      step2Body: 'Profil → Einstellungen (⚙️)',
      step3Title: 'Daten & Datenschutz',
      step3Body: 'Scrollen Sie zum Daten‑Bereich.',
      step4Title: 'Konto löschen',
      step4Body: 'Bestätigen Sie und folgen Sie den Anweisungen.',
      cantAccessTitle: 'Kein Zugriff möglich?',
      cantAccessBody:
        'Senden Sie uns eine E‑Mail mit der Adresse des Kontos, das Sie löschen möchten.',
      mailSubject: 'Kontolöschung',
      mailBodyTemplate: 'Konto‑E-Mail: [IHRE E‑MAIL]',
      mailCta: 'Anfrage senden',
      localDataTitle: 'Lokale Daten',
      localDataBody:
        'Das Löschen entfernt nur Cloud‑Daten. Lokale Daten bleiben, bis Sie die App deinstallieren.',
      back: 'Zurück',
    },
  };

  return dict[(lang as Lang) ?? 'en'] ?? dict.en;
}
