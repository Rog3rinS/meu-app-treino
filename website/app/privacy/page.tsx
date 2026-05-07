import { cookies, headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import BackButton from '../../components/BackButton';
import { resolveSiteLang, SITE_LANG_COOKIE } from '../../lib/lang';

export const metadata = {
  title: 'Política de Privacidade - NeverDrop',
  description: 'Política de Privacidade do aplicativo NeverDrop',
};

export const dynamic = 'force-dynamic';

type Lang = 'en' | 'pt-BR' | 'es' | 'fr' | 'de';

const DATE_LOCALE_BY_LANG: Record<Lang, string> = {
  en: 'en-US',
  'pt-BR': 'pt-BR',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
};

export default function PrivacyPage() {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });
  const t = getPrivacyCopy(lang);
  const dateLocale = DATE_LOCALE_BY_LANG[(lang as Lang) ?? 'en'] ?? 'en-US';

  return (
    <main className="min-h-screen bg-[#0a0a0f]">
      <Nav backLabel={t.back} />

      <article className="pt-28 pb-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <span className="text-[#06b6d4] font-bold text-sm tracking-widest">LEGAL</span>
            <h1 className="text-3xl md:text-4xl font-black text-white mt-2">{t.title}</h1>
            <p className="text-gray-500 mt-2">
              {t.lastUpdated}: {new Date().toLocaleDateString(dateLocale)}
            </p>
          </div>

          <div className="space-y-6">
            <Section title={t.s1Title}>
              <p>{t.s1Body}</p>
            </Section>

            <Section title={t.s2Title}>
              <h3 className="text-white font-bold mt-4 mb-2">{t.s21Title}</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                {t.s21Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h3 className="text-white font-bold mt-6 mb-2">{t.s22Title}</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                {t.s22Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <h3 className="text-white font-bold mt-6 mb-2">{t.s23Title}</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                {t.s23Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            <Section title={t.s3Title}>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                {t.s3Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            <Section title={t.s4Title}>
              <p className="mb-4">
                <strong className="text-white">{t.s4Bold}</strong> {t.s4Prefix}
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                {t.s4Partners.map((p) => (
                  <li key={p.name}>
                    <strong className="text-white">{p.name}</strong> — {p.desc}
                  </li>
                ))}
              </ul>
            </Section>

            <Section title={t.s5Title}>
              <p>{t.s5Body}</p>
            </Section>

            <Section title={t.s6Title}>
              <ul className="list-disc list-inside space-y-1 text-gray-400">
                {t.s6Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-4">
                {t.s6DeleteAccountLabel}{' '}
                <Link href="/delete-account" className="text-[#06b6d4] hover:underline">
                  {t.s6DeleteAccountCta}
                </Link>
                .
              </p>
            </Section>

            <Section title={t.s7Title}>
              <p>
                {t.s7Body}{' '}
                <a href="mailto:support@neverdrop.app" className="text-[#06b6d4] hover:underline">
                  support@neverdrop.app
                </a>
              </p>
            </Section>
          </div>

          <BackLink label={t.back} />
        </div>
      </article>
    </main>
  );
}

function getPrivacyCopy(lang: string) {
  const dict: Record<
    Lang,
    {
      title: string;
      lastUpdated: string;
      back: string;
      s1Title: string;
      s1Body: string;
      s2Title: string;
      s21Title: string;
      s21Bullets: string[];
      s22Title: string;
      s22Bullets: string[];
      s23Title: string;
      s23Bullets: string[];
      s3Title: string;
      s3Bullets: string[];
      s4Title: string;
      s4Bold: string;
      s4Prefix: string;
      s4Partners: { name: string; desc: string }[];
      s5Title: string;
      s5Body: string;
      s6Title: string;
      s6Bullets: string[];
      s6DeleteAccountLabel: string;
      s6DeleteAccountCta: string;
      s7Title: string;
      s7Body: string;
    }
  > = {
    'pt-BR': {
      title: 'Política de Privacidade',
      lastUpdated: 'Última atualização',
      back: 'Voltar',
      s1Title: '1. Introdução',
      s1Body:
        'O NeverDrop ("nós", "nosso" ou "app") está comprometido em proteger sua privacidade. Esta política explica como coletamos, usamos e protegemos suas informações.',
      s2Title: '2. Dados Coletados',
      s21Title: '2.1 Dados locais (seu dispositivo)',
      s21Bullets: [
        'Rotinas de treino e exercícios',
        'Histórico de treinos (séries, repetições, carga)',
        'Medidas corporais',
        'Fotos do Shape Timeline (apenas no dispositivo)',
        'Preferências do app',
      ],
      s22Title: '2.2 Dados na nuvem (com conta PRO)',
      s22Bullets: ['Email (autenticação)', 'Dados de treino sincronizados', 'Status de assinatura'],
      s23Title: '2.3 Dados automáticos',
      s23Bullets: ['Relatórios de crash (anônimos)', 'Dados de uso agregados'],
      s3Title: '3. Uso dos Dados',
      s3Bullets: [
        'Fornecer funcionalidades do app',
        'Sincronizar dados entre dispositivos (PRO)',
        'Processar pagamentos',
        'Enviar emails importantes',
        'Corrigir bugs',
      ],
      s4Title: '4. Compartilhamento',
      s4Bold: 'Não vendemos seus dados.',
      s4Prefix: 'Parceiros utilizados:',
      s4Partners: [
        { name: 'Supabase', desc: 'autenticação e banco de dados' },
        { name: 'RevenueCat', desc: 'assinaturas/compra PRO' },
        { name: 'Google AdMob', desc: 'anúncios (Free, Android)' },
        { name: 'Sentry', desc: 'relatórios de crash' },
      ],
      s5Title: '5. Segurança',
      s5Body:
        'Dados locais ficam no seu dispositivo. Dados sincronizados (PRO) são protegidos com criptografia em trânsito e repouso.',
      s6Title: '6. Seus Direitos',
      s6Bullets: [
        'Acessar seus dados (exportar)',
        'Corrigir informações',
        'Excluir conta e dados',
        'Revogar consentimento',
      ],
      s6DeleteAccountLabel: 'Excluir conta:',
      s6DeleteAccountCta: 'clique aqui',
      s7Title: '7. Contato',
      s7Body: 'Dúvidas:',
    },
    en: {
      title: 'Privacy Policy',
      lastUpdated: 'Last updated',
      back: 'Back',
      s1Title: '1. Introduction',
      s1Body:
        'NeverDrop ("we", "our" or the "app") is committed to protecting your privacy. This policy explains how we collect, use, and protect your information.',
      s2Title: '2. Data We Collect',
      s21Title: '2.1 Local data (on your device)',
      s21Bullets: [
        'Workout routines and exercises',
        'Workout history (sets, reps, weight)',
        'Body measurements',
        'Shape Timeline photos (device-only)',
        'App preferences',
      ],
      s22Title: '2.2 Cloud data (with a PRO account)',
      s22Bullets: ['Email (authentication)', 'Synced workout data', 'Subscription status'],
      s23Title: '2.3 Automatic data',
      s23Bullets: ['Anonymous crash reports', 'Aggregated usage data'],
      s3Title: '3. How We Use Data',
      s3Bullets: [
        'Provide app features',
        'Sync data across devices (PRO)',
        'Process payments',
        'Send important emails',
        'Fix bugs',
      ],
      s4Title: '4. Sharing',
      s4Bold: 'We do not sell your data.',
      s4Prefix: 'Service providers we use:',
      s4Partners: [
        { name: 'Supabase', desc: 'authentication and database' },
        { name: 'RevenueCat', desc: 'PRO purchases/subscriptions' },
        { name: 'Google AdMob', desc: 'ads (Free, Android)' },
        { name: 'Sentry', desc: 'crash reports' },
      ],
      s5Title: '5. Security',
      s5Body:
        'Local data stays on your device. Synced data (PRO) is protected with encryption in transit and at rest.',
      s6Title: '6. Your Rights',
      s6Bullets: [
        'Access your data (export)',
        'Correct information',
        'Delete account and data',
        'Withdraw consent',
      ],
      s6DeleteAccountLabel: 'Delete account:',
      s6DeleteAccountCta: 'click here',
      s7Title: '7. Contact',
      s7Body: 'Questions:',
    },
    es: {
      title: 'Política de Privacidad',
      lastUpdated: 'Última actualización',
      back: 'Volver',
      s1Title: '1. Introducción',
      s1Body:
        'NeverDrop ("nosotros", "nuestro" o la "app") se compromete a proteger tu privacidad. Esta política explica cómo recopilamos, usamos y protegemos tu información.',
      s2Title: '2. Datos que recopilamos',
      s21Title: '2.1 Datos locales (en tu dispositivo)',
      s21Bullets: [
        'Rutinas y ejercicios',
        'Historial de entrenamientos (series, repeticiones, peso)',
        'Medidas corporales',
        'Fotos de Shape Timeline (solo dispositivo)',
        'Preferencias de la app',
      ],
      s22Title: '2.2 Datos en la nube (con cuenta PRO)',
      s22Bullets: ['Email (autenticación)', 'Datos sincronizados', 'Estado de suscripción'],
      s23Title: '2.3 Datos automáticos',
      s23Bullets: ['Reportes de fallos anónimos', 'Datos de uso agregados'],
      s3Title: '3. Uso de los datos',
      s3Bullets: [
        'Proporcionar funciones de la app',
        'Sincronizar datos entre dispositivos (PRO)',
        'Procesar pagos',
        'Enviar emails importantes',
        'Corregir errores',
      ],
      s4Title: '4. Compartición',
      s4Bold: 'No vendemos tus datos.',
      s4Prefix: 'Proveedores utilizados:',
      s4Partners: [
        { name: 'Supabase', desc: 'autenticación y base de datos' },
        { name: 'RevenueCat', desc: 'compras/suscripciones PRO' },
        { name: 'Google AdMob', desc: 'anuncios (Free, Android)' },
        { name: 'Sentry', desc: 'reportes de fallos' },
      ],
      s5Title: '5. Seguridad',
      s5Body:
        'Los datos locales permanecen en tu dispositivo. Los datos sincronizados (PRO) se protegen con cifrado en tránsito y en reposo.',
      s6Title: '6. Tus derechos',
      s6Bullets: [
        'Acceder a tus datos (exportar)',
        'Corregir información',
        'Eliminar cuenta y datos',
        'Retirar consentimiento',
      ],
      s6DeleteAccountLabel: 'Eliminar cuenta:',
      s6DeleteAccountCta: 'haz clic aquí',
      s7Title: '7. Contacto',
      s7Body: 'Dudas:',
    },
    fr: {
      title: 'Politique de confidentialité',
      lastUpdated: 'Dernière mise à jour',
      back: 'Retour',
      s1Title: '1. Introduction',
      s1Body:
        'NeverDrop (« nous », « notre » ou l’« application ») s’engage à protéger votre vie privée. Cette politique explique comment nous collectons, utilisons et protégeons vos informations.',
      s2Title: '2. Données collectées',
      s21Title: '2.1 Données locales (sur votre appareil)',
      s21Bullets: [
        'Routines et exercices',
        'Historique d’entraînement (séries, répétitions, charge)',
        'Mensurations',
        'Photos Shape Timeline (sur l’appareil)',
        'Préférences de l’app',
      ],
      s22Title: '2.2 Données cloud (avec un compte PRO)',
      s22Bullets: ['Email (authentification)', 'Données synchronisées', 'Statut d’abonnement'],
      s23Title: '2.3 Données automatiques',
      s23Bullets: ['Rapports de crash anonymes', 'Données d’usage agrégées'],
      s3Title: '3. Utilisation des données',
      s3Bullets: [
        'Fournir les fonctionnalités',
        'Synchroniser entre appareils (PRO)',
        'Traiter les paiements',
        'Envoyer des emails importants',
        'Corriger des bugs',
      ],
      s4Title: '4. Partage',
      s4Bold: 'Nous ne vendons pas vos données.',
      s4Prefix: 'Prestataires utilisés :',
      s4Partners: [
        { name: 'Supabase', desc: 'authentification et base de données' },
        { name: 'RevenueCat', desc: 'achats/abonnements PRO' },
        { name: 'Google AdMob', desc: 'publicités (Free, Android)' },
        { name: 'Sentry', desc: 'rapports de crash' },
      ],
      s5Title: '5. Sécurité',
      s5Body:
        'Les données locales restent sur votre appareil. Les données synchronisées (PRO) sont protégées par chiffrement en transit et au repos.',
      s6Title: '6. Vos droits',
      s6Bullets: [
        'Accéder à vos données (export)',
        'Corriger des informations',
        'Supprimer le compte et les données',
        'Retirer votre consentement',
      ],
      s6DeleteAccountLabel: 'Supprimer le compte :',
      s6DeleteAccountCta: 'cliquez ici',
      s7Title: '7. Contact',
      s7Body: 'Questions :',
    },
    de: {
      title: 'Datenschutzerklärung',
      lastUpdated: 'Zuletzt aktualisiert',
      back: 'Zurück',
      s1Title: '1. Einleitung',
      s1Body:
        'NeverDrop („wir“, „unser“ oder die „App“) schützt Ihre Privatsphäre. Diese Erklärung beschreibt, wie wir Informationen erfassen, verwenden und schützen.',
      s2Title: '2. Welche Daten wir erfassen',
      s21Title: '2.1 Lokale Daten (auf Ihrem Gerät)',
      s21Bullets: [
        'Trainingsroutinen und Übungen',
        'Trainingsverlauf (Sätze, Wiederholungen, Gewicht)',
        'Körpermaße',
        'Shape‑Timeline‑Fotos (nur auf dem Gerät)',
        'App‑Einstellungen',
      ],
      s22Title: '2.2 Cloud‑Daten (mit PRO‑Konto)',
      s22Bullets: ['E‑Mail (Authentifizierung)', 'Synchronisierte Trainingsdaten', 'Abo‑Status'],
      s23Title: '2.3 Automatische Daten',
      s23Bullets: ['Anonyme Crash‑Reports', 'Aggregierte Nutzungsdaten'],
      s3Title: '3. Wofür wir Daten nutzen',
      s3Bullets: [
        'App‑Funktionen bereitstellen',
        'Daten zwischen Geräten synchronisieren (PRO)',
        'Zahlungen verarbeiten',
        'Wichtige E‑Mails senden',
        'Bugs beheben',
      ],
      s4Title: '4. Weitergabe',
      s4Bold: 'Wir verkaufen Ihre Daten nicht.',
      s4Prefix: 'Genutzte Dienstleister:',
      s4Partners: [
        { name: 'Supabase', desc: 'Authentifizierung und Datenbank' },
        { name: 'RevenueCat', desc: 'PRO‑Käufe/Abonnements' },
        { name: 'Google AdMob', desc: 'Werbung (Free, Android)' },
        { name: 'Sentry', desc: 'Crash‑Reports' },
      ],
      s5Title: '5. Sicherheit',
      s5Body:
        'Lokale Daten bleiben auf Ihrem Gerät. Synchronisierte Daten (PRO) sind durch Verschlüsselung während der Übertragung und im Ruhezustand geschützt.',
      s6Title: '6. Ihre Rechte',
      s6Bullets: [
        'Zugriff auf Ihre Daten (Export)',
        'Informationen korrigieren',
        'Konto und Daten löschen',
        'Einwilligung widerrufen',
      ],
      s6DeleteAccountLabel: 'Konto löschen:',
      s6DeleteAccountCta: 'hier klicken',
      s7Title: '7. Kontakt',
      s7Body: 'Fragen:',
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-[#12121a] border border-white/5 rounded-2xl p-6">
      <h2 className="text-xl font-bold text-[#06b6d4] mb-4">{title}</h2>
      <div className="text-gray-400 leading-relaxed">{children}</div>
    </section>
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
