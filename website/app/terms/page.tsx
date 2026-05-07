import { cookies, headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';

import BackButton from '../../components/BackButton';
import { resolveSiteLang, SITE_LANG_COOKIE } from '../../lib/lang';

export const metadata = {
  title: 'Termos de Uso - NeverDrop',
  description: 'Termos de Uso do aplicativo NeverDrop',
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

export default function TermsPage() {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });
  const t = getTermsCopy(lang);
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
              <p>{t.s2Body}</p>
            </Section>

            <Section title={t.s3Title}>
              <ul className="list-disc list-inside space-y-2 text-gray-400">
                {t.s3Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            <Section title={t.s4Title}>
              <ul className="list-disc list-inside space-y-2 text-gray-400">
                {t.s4Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            <Section title={t.s5Title}>
              <ul className="list-disc list-inside space-y-2 text-gray-400">
                {t.s5Bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>

            <Section title={t.s6Title}>
              <div className="bg-[#f97316]/10 border border-[#f97316]/30 rounded-xl p-4">
                <p className="text-[#f97316] font-semibold">⚠️ {t.s6Badge}</p>
                <p className="text-gray-400 mt-2">
                  {t.s6BodyPrefix} <strong className="text-white">{t.s6BodyBold}</strong>.{' '}
                  {t.s6BodySuffix}
                </p>
              </div>
            </Section>

            <Section title={t.s7Title}>
              <p>{t.s7Body}</p>
            </Section>

            <Section title={t.s8Title}>
              <p>{t.s8Body}</p>
            </Section>

            <Section title={t.s9Title}>
              <p>{t.s9Body}</p>
            </Section>

            <Section title={t.s10Title}>
              <p>
                {t.s10Body}{' '}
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

function getTermsCopy(lang: string) {
  const dict: Record<
    Lang,
    {
      title: string;
      lastUpdated: string;
      back: string;
      s1Title: string;
      s1Body: string;
      s2Title: string;
      s2Body: string;
      s3Title: string;
      s3Bullets: string[];
      s4Title: string;
      s4Bullets: string[];
      s5Title: string;
      s5Bullets: string[];
      s6Title: string;
      s6Badge: string;
      s6BodyPrefix: string;
      s6BodyBold: string;
      s6BodySuffix: string;
      s7Title: string;
      s7Body: string;
      s8Title: string;
      s8Body: string;
      s9Title: string;
      s9Body: string;
      s10Title: string;
      s10Body: string;
    }
  > = {
    'pt-BR': {
      title: 'Termos de Uso',
      lastUpdated: 'Última atualização',
      back: 'Voltar',
      s1Title: '1. Aceitação',
      s1Body:
        'Ao usar o NeverDrop, você concorda com estes termos. Se não concordar, não use o app.',
      s2Title: '2. Serviço',
      s2Body:
        'Aplicativo de registro e acompanhamento de treinos. Há funcionalidades gratuitas e recursos PRO (assinatura/compra).',
      s3Title: '3. Conta',
      s3Bullets: [
        'Conta é opcional para funcionalidades básicas',
        'Você é responsável pela segurança da conta',
        'Forneça informações verdadeiras',
        'Uma pessoa = uma conta',
      ],
      s4Title: '4. PRO',
      s4Bullets: [
        'Pode existir compra única (lifetime) e/ou assinatura',
        'Pagamentos via Google Play Store',
        'Reembolsos seguem as políticas da loja',
      ],
      s5Title: '5. Uso Proibido',
      s5Bullets: [
        'Atividades ilegais',
        'Acesso não autorizado a sistemas',
        'Engenharia reversa',
        'Compartilhar conta',
        'Bots ou automação abusiva',
      ],
      s6Title: '6. Aviso Importante',
      s6Badge: 'Saúde',
      s6BodyPrefix: 'NeverDrop é uma ferramenta de registro.',
      s6BodyBold: 'Não somos profissionais de saúde',
      s6BodySuffix: 'Consulte médico e educador físico quando necessário.',
      s7Title: '7. Limitação',
      s7Body:
        'Não nos responsabilizamos por danos indiretos, incidentais ou consequenciais decorrentes do uso do app.',
      s8Title: '8. Modificações',
      s8Body:
        'Podemos modificar estes termos a qualquer momento. O uso continuado implica aceitação.',
      s9Title: '9. Lei Aplicável',
      s9Body: 'Aplicam-se as leis do Brasil. Disputas serão resolvidas nos tribunais brasileiros.',
      s10Title: '10. Contato',
      s10Body: 'Dúvidas: ',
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
      title: 'Términos de Uso',
      lastUpdated: 'Última actualización',
      back: 'Volver',
      s1Title: '1. Aceptación',
      s1Body: 'Al usar NeverDrop, aceptas estos términos. Si no estás de acuerdo, no uses la app.',
      s2Title: '2. Servicio',
      s2Body:
        'App para registrar y seguir entrenamientos. Incluye funciones gratuitas y funciones PRO opcionales (suscripción/compra).',
      s3Title: '3. Cuenta',
      s3Bullets: [
        'La cuenta es opcional para funciones básicas',
        'Eres responsable de la seguridad de tu cuenta',
        'Proporciona información veraz',
        'Una persona = una cuenta',
      ],
      s4Title: '4. PRO',
      s4Bullets: [
        'Puede incluir compra única (de por vida) y/o suscripciones',
        'Pagos procesados por Google Play Store',
        'Los reembolsos siguen las políticas de la tienda',
      ],
      s5Title: '5. Uso Prohibido',
      s5Bullets: [
        'Actividades ilegales',
        'Acceso no autorizado a sistemas',
        'Ingeniería inversa',
        'Compartir cuenta',
        'Automatización/bots abusivos',
      ],
      s6Title: '6. Aviso Importante',
      s6Badge: 'Salud',
      s6BodyPrefix: 'NeverDrop es una herramienta de registro.',
      s6BodyBold: 'No somos profesionales de la salud',
      s6BodySuffix: 'Consulta a un médico o profesional cualificado cuando sea necesario.',
      s7Title: '7. Limitación',
      s7Body:
        'No nos hacemos responsables por daños indirectos, incidentales o consecuentes derivados del uso de la app.',
      s8Title: '8. Cambios',
      s8Body:
        'Podemos cambiar estos términos en cualquier momento. El uso continuado implica aceptación.',
      s9Title: '9. Ley Aplicable',
      s9Body: 'Se aplica la ley de Brasil. Las disputas se resolverán en tribunales brasileños.',
      s10Title: '10. Contacto',
      s10Body: 'Dudas: ',
    },
    fr: {
      title: 'Conditions d’utilisation',
      lastUpdated: 'Dernière mise à jour',
      back: 'Retour',
      s1Title: '1. Acceptation',
      s1Body:
        'En utilisant NeverDrop, vous acceptez ces conditions. Si vous n’êtes pas d’accord, n’utilisez pas l’application.',
      s2Title: '2. Service',
      s2Body:
        'Application de suivi et d’enregistrement d’entraînements. Fonctionnalités gratuites + fonctionnalités PRO optionnelles (abonnement/achat).',
      s3Title: '3. Compte',
      s3Bullets: [
        'Un compte est facultatif pour les fonctionnalités de base',
        'Vous êtes responsable de la sécurité de votre compte',
        'Fournissez des informations exactes',
        'Une personne = un compte',
      ],
      s4Title: '4. PRO',
      s4Bullets: [
        'Peut inclure un achat unique (à vie) et/ou des abonnements',
        'Paiements via Google Play Store',
        'Les remboursements suivent les politiques de la boutique',
      ],
      s5Title: '5. Utilisation Interdite',
      s5Bullets: [
        'Activités illégales',
        'Accès non autorisé à des systèmes',
        'Rétro‑ingénierie',
        'Partage de compte',
        'Automatisation/bots abusifs',
      ],
      s6Title: '6. Avis Important',
      s6Badge: 'Santé',
      s6BodyPrefix: 'NeverDrop est un outil de suivi.',
      s6BodyBold: 'Nous ne sommes pas des professionnels de santé',
      s6BodySuffix: 'Consultez un médecin ou un professionnel qualifié si nécessaire.',
      s7Title: '7. Limitation de responsabilité',
      s7Body:
        'Nous ne sommes pas responsables des dommages indirects, accessoires ou consécutifs liés à l’utilisation de l’application.',
      s8Title: '8. Modifications',
      s8Body:
        'Nous pouvons modifier ces conditions à tout moment. L’utilisation continue vaut acceptation.',
      s9Title: '9. Droit applicable',
      s9Body:
        'Le droit brésilien s’applique. Les litiges seront tranchés par les tribunaux brésiliens.',
      s10Title: '10. Contact',
      s10Body: 'Questions : ',
    },
    de: {
      title: 'Nutzungsbedingungen',
      lastUpdated: 'Zuletzt aktualisiert',
      back: 'Zurück',
      s1Title: '1. Zustimmung',
      s1Body:
        'Durch die Nutzung von NeverDrop stimmen Sie diesen Bedingungen zu. Wenn Sie nicht zustimmen, nutzen Sie die App nicht.',
      s2Title: '2. Dienst',
      s2Body:
        'App zum Protokollieren und Verfolgen von Trainings. Enthält kostenlose Funktionen und optionale PRO‑Funktionen (Abo/Kauf).',
      s3Title: '3. Konto',
      s3Bullets: [
        'Ein Konto ist für Basisfunktionen optional',
        'Sie sind für die Sicherheit Ihres Kontos verantwortlich',
        'Geben Sie korrekte Informationen an',
        'Eine Person = ein Konto',
      ],
      s4Title: '4. PRO',
      s4Bullets: [
        'Kann einen Einmalkauf (Lifetime) und/oder Abonnements beinhalten',
        'Zahlungen erfolgen über den Google Play Store',
        'Rückerstattungen richten sich nach den Store‑Richtlinien',
      ],
      s5Title: '5. Unzulässige Nutzung',
      s5Bullets: [
        'Illegale Aktivitäten',
        'Unbefugter Zugriff auf Systeme',
        'Reverse Engineering',
        'Kontoteilung',
        'Missbräuchliche Automatisierung/Bots',
      ],
      s6Title: '6. Wichtiger Hinweis',
      s6Badge: 'Gesundheit',
      s6BodyPrefix: 'NeverDrop ist ein Protokoll‑Tool.',
      s6BodyBold: 'Wir sind keine Gesundheitsfachkräfte',
      s6BodySuffix: 'Konsultieren Sie bei Bedarf einen Arzt oder qualifizierte Fachkräfte.',
      s7Title: '7. Haftungsbeschränkung',
      s7Body:
        'Wir haften nicht für indirekte, beiläufige oder Folgeschäden, die aus der Nutzung der App entstehen.',
      s8Title: '8. Änderungen',
      s8Body:
        'Wir können diese Bedingungen jederzeit ändern. Die weitere Nutzung gilt als Zustimmung.',
      s9Title: '9. Anwendbares Recht',
      s9Body:
        'Es gilt brasilianisches Recht. Streitigkeiten werden vor brasilianischen Gerichten entschieden.',
      s10Title: '10. Kontakt',
      s10Body: 'Fragen: ',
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
