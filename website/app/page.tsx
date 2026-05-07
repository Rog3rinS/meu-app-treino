'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import iphoneNeverDrop from '../assets/design/iphoneNeverDrop.png';
import iphonePurpleTheme from '../assets/design/iphonePurpleTheme.png';

// ═══════════════════════════════════════════════════════════════════
// TRANSLATIONS - 5 languages (EN default)
// ═══════════════════════════════════════════════════════════════════
const translations = {
  en: {
    nav: {
      support: 'FAQ / Help',
      privacy: 'Privacy',
      terms: 'Terms',
      contact: 'Contact',
      reportBug: 'Report a bug',
      download: 'Download Free',
    },
    hero: {
      badge: 'Workout app for those who want real progress',
      title1: 'Train with',
      titleHighlight: 'proof',
      title2: 'not guesswork',
      subtitle: 'Log every set, see your progress in real charts and',
      subtitleBold1: 'never forget',
      subtitleMid: 'where you left off. All',
      subtitleBold2: '100% offline',
      cta: 'Download on Google Play',
      iosSoon: 'iOS coming soon',
    },
    stats: { rating: 'RATING', exercises: 'EXERCISES', offline: 'OFFLINE' },
    features: {
      title: 'Everything to',
      titleHighlight: 'truly evolve',
      subtitle: 'No complications. Just what works.',
      items: [
        {
          icon: '📊',
          title: 'Real Progress',
          desc: 'Charts showing your evolution in each exercise.',
        },
        { icon: '⏱️', title: 'Smart Timer', desc: 'Auto rest between sets with notification.' },
        { icon: '📱', title: '100% Offline', desc: 'Works without internet. Data always saved.' },
        { icon: '🏋️', title: '500+ Exercises', desc: 'Complete library with animated GIFs.' },
        { icon: '📈', title: 'Full History', desc: 'View past workouts and compare sessions.' },
        { icon: '🎯', title: 'Flexible Routines', desc: 'Create workouts your way.' },
      ],
    },
    pro: {
      badge: 'NEVER DROP PRO',
      title: 'Tools to',
      titleHighlight: 'truly evolve',
      subtitle: 'Advanced data, exclusive visualizations and premium features.',
      cta: 'Get started',
      priceLabel: 'from',
      perMonth: '/month',
      features: [
        { icon: '📸', title: 'Shape Timeline', desc: 'Before/after photos' },
        { icon: '🔥', title: 'Muscle Heatmap', desc: 'Neglected muscles' },
        { icon: '📈', title: '1RM Analytics', desc: 'Strength estimate' },
        { icon: '📤', title: 'Share Cards', desc: 'Share records' },
        { icon: '☁️', title: 'Cloud Backup', desc: 'Sync devices' },
        { icon: '🚫', title: 'No Ads', desc: 'Clean experience' },
        { icon: '🎨', title: 'Exclusive Themes', desc: 'Customize look' },
        { icon: '💎', title: 'PRO Icons', desc: 'Unique icon' },
      ],
    },
    reviews: {
      title: 'What they say about',
      items: [
        {
          name: 'Lucas M.',
          text: 'Finally an app that works offline at the gym! Simple and direct.',
        },
        { name: 'Gabriel S.', text: 'The progress chart is amazing. I can clearly see my gains.' },
        {
          name: 'Pedro H.',
          text: "Used many apps. This is the only one that doesn't waste my time.",
        },
      ],
    },
    cta: {
      title: 'Start training with',
      titleHighlight: 'proof',
      titleEnd: 'today',
      subtitle: 'Download free and see your real progress.',
    },
    footer: { deleteAccount: 'Delete account', madeWith: 'Made with 💪 for real athletes.' },
    phone: {
      today: 'Today',
      myWorkouts: 'My Workouts',
      exercises: 'exercises',
      thisWeek: 'This week',
      workouts: 'workouts',
      sets: 'sets',
    },
    theme: { default: 'Default', purple: 'Purple' },
  },
  'pt-BR': {
    nav: {
      support: 'FAQ / Ajuda',
      privacy: 'Privacidade',
      terms: 'Termos',
      contact: 'Contato',
      reportBug: 'Reportar bug',
      download: 'Baixar Grátis',
    },
    hero: {
      badge: 'App de treino para quem quer evoluir',
      title1: 'Treine com',
      titleHighlight: 'prova',
      title2: 'não no achismo',
      subtitle: 'Registre cada série, veja sua evolução em gráficos reais e',
      subtitleBold1: 'nunca mais esqueça',
      subtitleMid: 'onde parou. Tudo',
      subtitleBold2: '100% offline',
      cta: 'Baixar no Google Play',
      iosSoon: 'iOS em breve',
    },
    stats: { rating: 'AVALIAÇÃO', exercises: 'EXERCÍCIOS', offline: 'OFFLINE' },
    features: {
      title: 'Tudo para',
      titleHighlight: 'evoluir de verdade',
      subtitle: 'Sem complicação. Só o que funciona.',
      items: [
        {
          icon: '📊',
          title: 'Progresso Real',
          desc: 'Gráficos que mostram sua evolução em cada exercício.',
        },
        {
          icon: '⏱️',
          title: 'Timer Inteligente',
          desc: 'Descanso automático entre séries com notificação.',
        },
        { icon: '📱', title: '100% Offline', desc: 'Funciona sem internet. Dados sempre salvos.' },
        { icon: '🏋️', title: '+500 Exercícios', desc: 'Biblioteca completa com GIFs animados.' },
        {
          icon: '📈',
          title: 'Histórico Completo',
          desc: 'Veja treinos passados e compare sessões.',
        },
        { icon: '🎯', title: 'Rotinas Flexíveis', desc: 'Crie treinos do seu jeito.' },
      ],
    },
    pro: {
      badge: 'NEVER DROP PRO',
      title: 'Ferramentas para',
      titleHighlight: 'evoluir de verdade',
      subtitle: 'Dados avançados, visualizações exclusivas e recursos premium.',
      cta: 'Começar agora',
      priceLabel: 'a partir de',
      perMonth: '/mês',
      features: [
        { icon: '📸', title: 'Shape Timeline', desc: 'Fotos antes/depois' },
        { icon: '🔥', title: 'Heatmap Muscular', desc: 'Músculos negligenciados' },
        { icon: '📈', title: '1RM Analytics', desc: 'Estimativa de força' },
        { icon: '📤', title: 'Share Cards', desc: 'Compartilhe recordes' },
        { icon: '☁️', title: 'Backup Cloud', desc: 'Sincronize dispositivos' },
        { icon: '🚫', title: 'Sem Anúncios', desc: 'Experiência limpa' },
        { icon: '🎨', title: 'Temas Exclusivos', desc: 'Personalize o visual' },
        { icon: '💎', title: 'Ícones PRO', desc: 'Ícone único' },
      ],
    },
    reviews: {
      title: 'O que dizem sobre o',
      items: [
        {
          name: 'Lucas M.',
          text: 'Finalmente um app que funciona offline na academia! Simples e direto.',
        },
        {
          name: 'Gabriel S.',
          text: 'O gráfico de evolução é incrível. Vejo meu progresso claramente.',
        },
        { name: 'Pedro H.', text: 'Usei vários apps. Esse é o único que não me faz perder tempo.' },
      ],
    },
    cta: {
      title: 'Comece a treinar com',
      titleHighlight: 'prova',
      titleEnd: 'hoje',
      subtitle: 'Baixe grátis e veja sua evolução real.',
    },
    footer: { deleteAccount: 'Excluir conta', madeWith: 'Feito com 💪 para atletas de verdade.' },
    phone: {
      today: 'Hoje',
      myWorkouts: 'Meus Treinos',
      exercises: 'exercícios',
      thisWeek: 'Esta semana',
      workouts: 'treinos',
      sets: 'séries',
    },
    theme: { default: 'Padrão', purple: 'Roxo' },
  },
  es: {
    nav: {
      support: 'FAQ / Ayuda',
      privacy: 'Privacidad',
      terms: 'Términos',
      contact: 'Contacto',
      reportBug: 'Reportar un error',
      download: 'Descargar Gratis',
    },
    hero: {
      badge: 'App de entrenamiento para quienes quieren evolucionar',
      title1: 'Entrena con',
      titleHighlight: 'pruebas',
      title2: 'no suposiciones',
      subtitle: 'Registra cada serie, ve tu evolución en gráficos reales y',
      subtitleBold1: 'nunca olvides',
      subtitleMid: 'dónde paraste. Todo',
      subtitleBold2: '100% offline',
      cta: 'Descargar en Google Play',
      iosSoon: 'iOS próximamente',
    },
    stats: { rating: 'VALORACIÓN', exercises: 'EJERCICIOS', offline: 'OFFLINE' },
    features: {
      title: 'Todo para',
      titleHighlight: 'evolucionar de verdad',
      subtitle: 'Sin complicaciones. Solo lo que funciona.',
      items: [
        { icon: '📊', title: 'Progreso Real', desc: 'Gráficos que muestran tu evolución.' },
        { icon: '⏱️', title: 'Timer Inteligente', desc: 'Descanso automático con notificación.' },
        {
          icon: '📱',
          title: '100% Offline',
          desc: 'Funciona sin internet. Datos siempre guardados.',
        },
        { icon: '🏋️', title: '+500 Ejercicios', desc: 'Biblioteca completa con GIFs.' },
        { icon: '📈', title: 'Historial Completo', desc: 'Ve entrenamientos pasados.' },
        { icon: '🎯', title: 'Rutinas Flexibles', desc: 'Crea entrenamientos a tu manera.' },
      ],
    },
    pro: {
      badge: 'NEVER DROP PRO',
      title: 'Herramientas para',
      titleHighlight: 'evolucionar de verdad',
      subtitle: 'Datos avanzados, visualizaciones exclusivas y funciones premium.',
      cta: 'Comenzar ahora',
      priceLabel: 'desde',
      perMonth: '/mes',
      features: [
        { icon: '📸', title: 'Shape Timeline', desc: 'Fotos antes/después' },
        { icon: '🔥', title: 'Mapa de Calor', desc: 'Músculos olvidados' },
        { icon: '📈', title: '1RM Analytics', desc: 'Estimación de fuerza' },
        { icon: '📤', title: 'Share Cards', desc: 'Comparte récords' },
        { icon: '☁️', title: 'Backup Cloud', desc: 'Sincroniza dispositivos' },
        { icon: '🚫', title: 'Sin Anuncios', desc: 'Experiencia limpia' },
        { icon: '🎨', title: 'Temas Exclusivos', desc: 'Personaliza el look' },
        { icon: '💎', title: 'Íconos PRO', desc: 'Ícono único' },
      ],
    },
    reviews: {
      title: 'Lo que dicen sobre',
      items: [
        {
          name: 'Lucas M.',
          text: '¡Por fin una app que funciona offline en el gym! Simple y directa.',
        },
        {
          name: 'Gabriel S.',
          text: 'El gráfico de progreso es increíble. Veo mi evolución claramente.',
        },
        {
          name: 'Pedro H.',
          text: 'Usé muchas apps. Esta es la única que no me hace perder tiempo.',
        },
      ],
    },
    cta: {
      title: 'Empieza a entrenar con',
      titleHighlight: 'pruebas',
      titleEnd: 'hoy',
      subtitle: 'Descarga gratis y ve tu progreso real.',
    },
    footer: { deleteAccount: 'Eliminar cuenta', madeWith: 'Hecho con 💪 para atletas de verdad.' },
    phone: {
      today: 'Hoy',
      myWorkouts: 'Mis Entrenos',
      exercises: 'ejercicios',
      thisWeek: 'Esta semana',
      workouts: 'entrenos',
      sets: 'series',
    },
    theme: { default: 'Normal', purple: 'Morado' },
  },
  fr: {
    nav: {
      support: 'FAQ / Aide',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      contact: 'Contact',
      reportBug: 'Signaler un bug',
      download: 'Télécharger Gratuit',
    },
    hero: {
      badge: "App d'entraînement pour ceux qui veulent évoluer",
      title1: 'Entraînez-vous avec',
      titleHighlight: 'preuves',
      title2: 'pas de suppositions',
      subtitle: 'Enregistrez chaque série, voyez votre évolution en graphiques réels et',
      subtitleBold1: "n'oubliez jamais",
      subtitleMid: 'où vous vous êtes arrêté. Tout',
      subtitleBold2: '100% hors ligne',
      cta: 'Télécharger sur Google Play',
      iosSoon: 'iOS bientôt',
    },
    stats: { rating: 'NOTE', exercises: 'EXERCICES', offline: 'HORS LIGNE' },
    features: {
      title: 'Tout pour',
      titleHighlight: 'vraiment évoluer',
      subtitle: 'Sans complications. Juste ce qui fonctionne.',
      items: [
        { icon: '📊', title: 'Progrès Réel', desc: 'Graphiques montrant votre évolution.' },
        { icon: '⏱️', title: 'Timer Intelligent', desc: 'Repos automatique avec notification.' },
        { icon: '📱', title: '100% Hors Ligne', desc: 'Fonctionne sans internet.' },
        { icon: '🏋️', title: '+500 Exercices', desc: 'Bibliothèque complète avec GIFs.' },
        { icon: '📈', title: 'Historique Complet', desc: 'Voir les entraînements passés.' },
        { icon: '🎯', title: 'Routines Flexibles', desc: 'Créez vos entraînements.' },
      ],
    },
    pro: {
      badge: 'NEVER DROP PRO',
      title: 'Outils pour',
      titleHighlight: 'vraiment évoluer',
      subtitle: 'Données avancées, visualisations exclusives et fonctionnalités premium.',
      cta: 'Commencer',
      priceLabel: 'à partir de',
      perMonth: '/mois',
      features: [
        { icon: '📸', title: 'Shape Timeline', desc: 'Photos avant/après' },
        { icon: '🔥', title: 'Carte Musculaire', desc: 'Muscles négligés' },
        { icon: '📈', title: '1RM Analytics', desc: 'Estimation de force' },
        { icon: '📤', title: 'Share Cards', desc: 'Partagez vos records' },
        { icon: '☁️', title: 'Backup Cloud', desc: 'Synchronisez appareils' },
        { icon: '🚫', title: 'Sans Publicités', desc: 'Expérience propre' },
        { icon: '🎨', title: 'Thèmes Exclusifs', desc: 'Personnalisez le look' },
        { icon: '💎', title: 'Icônes PRO', desc: 'Icône unique' },
      ],
    },
    reviews: {
      title: "Ce qu'ils disent de",
      items: [
        {
          name: 'Lucas M.',
          text: 'Enfin une app qui fonctionne hors ligne à la salle! Simple et directe.',
        },
        {
          name: 'Gabriel S.',
          text: 'Le graphique de progression est incroyable. Je vois clairement mes gains.',
        },
        {
          name: 'Pedro H.',
          text: "J'ai utilisé beaucoup d'apps. C'est la seule qui ne me fait pas perdre de temps.",
        },
      ],
    },
    cta: {
      title: 'Commencez à vous entraîner avec',
      titleHighlight: 'preuves',
      titleEnd: "aujourd'hui",
      subtitle: 'Téléchargez gratuitement et voyez votre vrai progrès.',
    },
    footer: { deleteAccount: 'Supprimer compte', madeWith: 'Fait avec 💪 pour de vrais athlètes.' },
    phone: {
      today: "Aujourd'hui",
      myWorkouts: 'Mes Entraînements',
      exercises: 'exercices',
      thisWeek: 'Cette semaine',
      workouts: 'entraînements',
      sets: 'séries',
    },
    theme: { default: 'Classique', purple: 'Violet' },
  },
  de: {
    nav: {
      support: 'FAQ / Hilfe',
      privacy: 'Datenschutz',
      terms: 'AGB',
      contact: 'Kontakt',
      reportBug: 'Bug melden',
      download: 'Kostenlos Laden',
    },
    hero: {
      badge: 'Trainings-App für echten Fortschritt',
      title1: 'Trainiere mit',
      titleHighlight: 'Beweis',
      title2: 'nicht Vermutung',
      subtitle: 'Protokolliere jedes Set, sieh deinen Fortschritt in echten Grafiken und',
      subtitleBold1: 'vergiss nie',
      subtitleMid: 'wo du aufgehört hast. Alles',
      subtitleBold2: '100% offline',
      cta: 'Auf Google Play Laden',
      iosSoon: 'iOS bald verfügbar',
    },
    stats: { rating: 'BEWERTUNG', exercises: 'ÜBUNGEN', offline: 'OFFLINE' },
    features: {
      title: 'Alles um',
      titleHighlight: 'wirklich zu wachsen',
      subtitle: 'Keine Komplikationen. Nur was funktioniert.',
      items: [
        { icon: '📊', title: 'Echter Fortschritt', desc: 'Grafiken zeigen deine Entwicklung.' },
        { icon: '⏱️', title: 'Smarter Timer', desc: 'Auto-Pause mit Benachrichtigung.' },
        { icon: '📱', title: '100% Offline', desc: 'Funktioniert ohne Internet.' },
        { icon: '🏋️', title: '+500 Übungen', desc: 'Komplette Bibliothek mit GIFs.' },
        { icon: '📈', title: 'Voller Verlauf', desc: 'Vergangene Trainings ansehen.' },
        { icon: '🎯', title: 'Flexible Routinen', desc: 'Erstelle dein Training.' },
      ],
    },
    pro: {
      badge: 'NEVER DROP PRO',
      title: 'Werkzeuge um',
      titleHighlight: 'wirklich zu wachsen',
      subtitle: 'Erweiterte Daten, exklusive Visualisierungen und Premium-Funktionen.',
      cta: 'Jetzt starten',
      priceLabel: 'ab',
      perMonth: '/Monat',
      features: [
        { icon: '📸', title: 'Shape Timeline', desc: 'Vorher/Nachher Fotos' },
        { icon: '🔥', title: 'Muskel-Heatmap', desc: 'Vernachlässigte Muskeln' },
        { icon: '📈', title: '1RM Analytics', desc: 'Kraftschätzung' },
        { icon: '📤', title: 'Share Cards', desc: 'Rekorde teilen' },
        { icon: '☁️', title: 'Cloud Backup', desc: 'Geräte synchronisieren' },
        { icon: '🚫', title: 'Keine Werbung', desc: 'Saubere Erfahrung' },
        { icon: '🎨', title: 'Exklusive Themes', desc: 'Look anpassen' },
        { icon: '💎', title: 'PRO Icons', desc: 'Einzigartiges Icon' },
      ],
    },
    reviews: {
      title: 'Was sie über',
      titleSuffix: 'sagen',
      items: [
        {
          name: 'Lucas M.',
          text: 'Endlich eine App die offline im Gym funktioniert! Einfach und direkt.',
        },
        {
          name: 'Gabriel S.',
          text: 'Das Fortschritts-Diagramm ist erstaunlich. Ich sehe meine Gewinne klar.',
        },
        {
          name: 'Pedro H.',
          text: 'Habe viele Apps benutzt. Diese ist die einzige die meine Zeit nicht verschwendet.',
        },
      ],
    },
    cta: {
      title: 'Beginne heute mit',
      titleHighlight: 'Beweis',
      titleEnd: 'zu trainieren',
      subtitle: 'Lade kostenlos herunter und sieh deinen echten Fortschritt.',
    },
    footer: { deleteAccount: 'Konto löschen', madeWith: 'Gemacht mit 💪 für echte Athleten.' },
    phone: {
      today: 'Heute',
      myWorkouts: 'Meine Workouts',
      exercises: 'Übungen',
      thisWeek: 'Diese Woche',
      workouts: 'Workouts',
      sets: 'Sätze',
    },
    theme: { default: 'Standard', purple: 'Violett' },
  },
};

// ═══════════════════════════════════════════════════════════════════
// PRICING BY COUNTRY - Based on purchasing power parity
// ═══════════════════════════════════════════════════════════════════
const pricing: Record<
  string,
  { monthly: string; annual: string; lifetime: string; currency: string }
> = {
  // Base: USD $5.99 (to allow promos up to 20% and keep margin)
  en: { monthly: '$5.99', annual: '$39.99', lifetime: '$99.99', currency: 'USD' },
  // Brazil: keep accessible
  'pt-BR': { monthly: 'R$12,90', annual: 'R$99,90', lifetime: 'R$199,90', currency: 'BRL' },
  // Rule-of-three based on the previous relationship to USD pricing (excluding Brazil)
  es: { monthly: '€5,99', annual: '€39,99', lifetime: '€99,99', currency: 'EUR' },
  fr: { monthly: '€5,99', annual: '€39,99', lifetime: '€99,99', currency: 'EUR' },
  de: { monthly: '€5,99', annual: '€39,99', lifetime: '€99,99', currency: 'EUR' },
};

type Lang = keyof typeof translations;

const SITE_LANG_COOKIE = 'site_lang';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1));
}

function setCookie(name: string, value: string) {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 365; // 1 year
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
}

function detectLanguage(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  const lang = navigator.language || 'en';
  if (lang.startsWith('pt')) return 'pt-BR';
  if (lang.startsWith('es')) return 'es';
  if (lang.startsWith('fr')) return 'fr';
  if (lang.startsWith('de')) return 'de';
  return 'en';
}

export default function Home() {
  const [lang, setLang] = useState<Lang>('en');
  const [previewTheme, setPreviewTheme] = useState<'default' | 'purple'>('default');
  const t = translations[lang];
  const price = pricing[lang];

  const previewSrc = previewTheme === 'default' ? iphoneNeverDrop : iphonePurpleTheme;

  useEffect(() => {
    const cookieLang = getCookie(SITE_LANG_COOKIE) as Lang | null;
    if (cookieLang && cookieLang in translations) {
      setLang(cookieLang);
      return;
    }
    const detected = detectLanguage();
    setLang(detected);
    setCookie(SITE_LANG_COOKIE, detected);
  }, []);

  useEffect(() => {
    setCookie(SITE_LANG_COOKIE, lang);
  }, [lang]);

  return (
    <main className="min-h-screen bg-[#0a0a0f] overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Image
                src="/icon.png"
                alt="NeverDrop"
                width={40}
                height={40}
                className="rounded-xl shrink-0"
              />
              <span className="font-black text-base sm:text-xl tracking-[0.12em] sm:tracking-[0.2em] text-white truncate">
                NEVERDROP
              </span>
            </div>

            {/* Mobile controls */}
            <div className="flex md:hidden items-center gap-2 shrink-0">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="bg-white/5 text-gray-200 text-xs border border-white/10 rounded-xl px-2 h-9 w-[52px] focus:outline-none focus:border-[#06b6d4]"
              >
                <option value="en">🇺🇸</option>
                <option value="pt-BR">🇧🇷</option>
                <option value="es">🇪🇸</option>
                <option value="fr">🇫🇷</option>
                <option value="de">🇩🇪</option>
              </select>

              <a
                href="https://play.google.com/store/apps/details?id=com.neverdrop.app"
                className="bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-3 h-9 rounded-xl font-bold text-xs flex items-center justify-center"
              >
                {t.nav.download}
              </a>
            </div>

            {/* Desktop controls (same row as logo) */}
            <div className="hidden md:flex items-center justify-end gap-6 shrink-0">
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="bg-white/5 hover:bg-white/10 text-gray-200 text-sm border border-white/10 rounded-xl px-3 h-10 w-[96px] shrink-0 focus:outline-none focus:border-[#06b6d4] transition-colors"
              >
                <option value="en">🇺🇸 EN</option>
                <option value="pt-BR">🇧🇷 PT</option>
                <option value="es">🇪🇸 ES</option>
                <option value="fr">🇫🇷 FR</option>
                <option value="de">🇩🇪 DE</option>
              </select>
              <Link
                href="/support"
                className="text-gray-400 hover:text-white transition-colors text-sm whitespace-nowrap"
              >
                {t.nav.support}
              </Link>
              <Link
                href="/privacy"
                className="text-gray-400 hover:text-white transition-colors text-sm whitespace-nowrap"
              >
                {t.nav.privacy}
              </Link>
              <Link
                href="/terms"
                className="text-gray-400 hover:text-white transition-colors text-sm whitespace-nowrap"
              >
                {t.nav.terms}
              </Link>
              <Link
                href="/contact"
                className="text-gray-400 hover:text-white transition-colors text-sm whitespace-nowrap"
              >
                {t.nav.contact}
              </Link>
              <a
                href="https://play.google.com/store/apps/details?id=com.neverdrop.app"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-5 h-10 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity whitespace-nowrap min-w-[164px] flex items-center justify-center shrink-0"
              >
                {t.nav.download}
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 px-4 relative">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#06b6d4]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-[#3b82f6]/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-[#06b6d4]/10 border border-[#06b6d4]/30 rounded-full px-4 py-2 mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#06b6d4] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#06b6d4]"></span>
                </span>
                <span className="text-[#06b6d4] text-sm font-semibold">{t.hero.badge}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.1] mb-6 text-white">
                {t.hero.title1}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06b6d4] to-[#3b82f6]">
                  {t.hero.titleHighlight}
                </span>
                ,<br />
                {t.hero.title2}
              </h1>

              <p className="text-gray-400 text-lg md:text-xl mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {t.hero.subtitle}
                <strong className="text-white"> {t.hero.subtitleBold1}</strong> {t.hero.subtitleMid}
                <strong className="text-white"> {t.hero.subtitleBold2}</strong>.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
                <a
                  href="https://play.google.com/store/apps/details?id=com.neverdrop.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-2xl font-black text-lg hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-lg shadow-[#06b6d4]/20 whitespace-nowrap w-full sm:w-auto sm:min-w-[260px]"
                >
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
                  </svg>
                  {t.hero.cta}
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </a>
                <div className="flex items-center justify-center gap-2 text-gray-500 px-6 py-4">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.71,19.5C17.88,20.74 17,21.95 15.66,21.97C14.32,22 13.89,21.18 12.37,21.18C10.84,21.18 10.37,21.95 9.1,22C7.79,22.05 6.8,20.68 5.96,19.47C4.25,17 2.94,12.45 4.7,9.39C5.57,7.87 7.13,6.91 8.82,6.88C10.1,6.86 11.32,7.75 12.11,7.75C12.89,7.75 14.37,6.68 15.92,6.84C16.57,6.87 18.39,7.1 19.56,8.82C19.47,8.88 17.39,10.1 17.41,12.63C17.44,15.65 20.06,16.66 20.09,16.67C20.06,16.74 19.67,18.11 18.71,19.5M13,3.5C13.73,2.67 14.94,2.04 15.94,2C16.07,3.17 15.6,4.35 14.9,5.19C14.21,6.04 13.07,6.7 11.95,6.61C11.8,5.46 12.36,4.26 13,3.5Z" />
                  </svg>
                  <span className="font-medium">{t.hero.iosSoon}</span>
                </div>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-8 lg:gap-12">
                <div className="text-center">
                  <div className="text-3xl font-black text-white">
                    4.9<span className="text-[#06b6d4]">★</span>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">{t.stats.rating}</div>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div className="text-center">
                  <div className="text-3xl font-black text-white">
                    500<span className="text-[#06b6d4]">+</span>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">{t.stats.exercises}</div>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div className="text-center">
                  <div className="text-3xl font-black text-white">
                    100<span className="text-[#06b6d4]">%</span>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">{t.stats.offline}</div>
                </div>
              </div>
            </div>

            {/* iPhone mockups (already mocked) */}
            <div className="relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[936px] pb-10">
                <div className="absolute -inset-6 bg-gradient-to-br from-[#06b6d4]/20 to-[#3b82f6]/20 blur-3xl rounded-full opacity-60 pointer-events-none" />

                {/* Theme switcher (kept in normal flow to avoid overlaps on mobile) */}
                <div className="relative z-10 mb-4 flex justify-center">
                  <div className="flex flex-wrap items-center justify-center gap-1 bg-white/5 border border-white/10 rounded-2xl p-1 backdrop-blur-xl">
                    <button
                      type="button"
                      onClick={() => setPreviewTheme('default')}
                      className={
                        previewTheme === 'default'
                          ? 'px-4 h-9 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#06b6d4] to-[#3b82f6]'
                          : 'px-4 h-9 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-colors'
                      }
                    >
                      {t.theme.default}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTheme('purple')}
                      className={
                        previewTheme === 'purple'
                          ? 'px-4 h-9 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#a855f7] to-[#ec4899]'
                          : 'px-4 h-9 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-colors'
                      }
                    >
                      {t.theme.purple}
                    </button>
                  </div>
                </div>

                <div className="relative z-10 flex justify-center -mx-4 sm:mx-0">
                  <Image
                    src={previewSrc}
                    alt={
                      previewTheme === 'default'
                        ? 'NeverDrop iPhone mockup (default theme)'
                        : 'NeverDrop iPhone mockup (purple theme)'
                    }
                    priority
                    quality={100}
                    className="h-auto w-full max-w-none sm:max-w-[936px]"
                    sizes="(max-width: 640px) 100vw, 936px"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#12121a]/50 to-transparent pointer-events-none" />

        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-16">
            <span className="text-[#06b6d4] font-bold text-sm tracking-widest mb-4 block">
              FEATURES
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-4 text-white">
              {t.features.title}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06b6d4] to-[#3b82f6]">
                {t.features.titleHighlight}
              </span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">{t.features.subtitle}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.features.items.map((feature, i) => {
              const gradients = [
                'from-[#06b6d4]/20 to-[#06b6d4]/5 border-[#06b6d4]/20',
                'from-[#a855f7]/20 to-[#a855f7]/5 border-[#a855f7]/20',
                'from-[#10b981]/20 to-[#10b981]/5 border-[#10b981]/20',
                'from-[#f97316]/20 to-[#f97316]/5 border-[#f97316]/20',
                'from-[#ec4899]/20 to-[#ec4899]/5 border-[#ec4899]/20',
                'from-[#3b82f6]/20 to-[#3b82f6]/5 border-[#3b82f6]/20',
              ];
              return (
                <div
                  key={i}
                  className={`group bg-gradient-to-br ${gradients[i]} border rounded-3xl p-6 hover:scale-[1.02] transition-all duration-300`}
                >
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-white">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRO Section */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="relative bg-gradient-to-br from-[#12121a] to-[#1a1a24] border border-[#06b6d4]/20 rounded-[2.5rem] p-8 md:p-12 lg:p-16 overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#06b6d4]/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-[#3b82f6]/10 blur-[80px] rounded-full pointer-events-none" />

            <div className="relative grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-[#06b6d4]/10 border border-[#06b6d4]/30 rounded-full px-4 py-2 mb-6">
                  <span className="text-[#06b6d4]">⚡</span>
                  <span className="text-[#06b6d4] font-bold text-sm tracking-wider">
                    {t.pro.badge}
                  </span>
                </div>

                <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-6 text-white leading-tight">
                  {t.pro.title}{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06b6d4] to-[#3b82f6]">
                    {t.pro.titleHighlight}
                  </span>
                </h2>

                <p className="text-gray-400 text-lg mb-8 leading-relaxed">{t.pro.subtitle}</p>

                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-8">
                  <span className="text-gray-500 text-sm">{t.pro.priceLabel}</span>
                  <span className="text-5xl font-black text-white whitespace-nowrap">
                    {price.monthly}
                  </span>
                  <span className="text-gray-500 whitespace-nowrap">{t.pro.perMonth}</span>
                </div>

                <a
                  href="https://play.google.com/store/apps/details?id=com.neverdrop.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-8 py-4 rounded-2xl font-black text-lg hover:opacity-90 transition-all shadow-lg shadow-[#06b6d4]/20 whitespace-nowrap min-w-[220px]"
                >
                  {t.pro.cta} <span>→</span>
                </a>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {t.pro.features.map((feature, i) => (
                  <div
                    key={i}
                    className="bg-white/5 border border-white/5 rounded-2xl p-4 hover:border-[#06b6d4]/30 transition-colors"
                  >
                    <span className="text-3xl mb-2 block">{feature.icon}</span>
                    <h4 className="text-white font-bold text-sm">{feature.title}</h4>
                    <p className="text-gray-500 text-xs">{feature.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-20 px-4 bg-[#12121a]/30">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-[#06b6d4] font-bold text-sm tracking-widest mb-4 block">
            REVIEWS
          </span>
          <h2 className="text-3xl md:text-4xl font-black mb-12 text-white">
            {t.reviews.title} <span className="text-[#06b6d4]">NeverDrop</span>
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {t.reviews.items.map((review, i) => (
              <div key={i} className="bg-[#1a1a24] border border-white/5 rounded-2xl p-6 text-left">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <span key={j} className="text-[#06b6d4]">
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-gray-300 mb-4 leading-relaxed">&quot;{review.text}&quot;</p>
                <p className="text-white font-bold">{review.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#06b6d4]/5 to-transparent pointer-events-none" />

        <div className="max-w-3xl mx-auto text-center relative">
          <Image
            src="/icon.png"
            alt="NeverDrop"
            width={80}
            height={80}
            className="mx-auto mb-8 rounded-2xl shadow-2xl shadow-[#06b6d4]/20"
          />

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-6 text-white">
            {t.cta.title}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06b6d4] to-[#3b82f6]">
              {t.cta.titleHighlight}
            </span>{' '}
            {t.cta.titleEnd}
          </h2>

          <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">{t.cta.subtitle}</p>

          <a
            href="https://play.google.com/store/apps/details?id=com.neverdrop.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-[#06b6d4] to-[#3b82f6] text-white px-10 py-5 rounded-2xl font-black text-xl hover:opacity-90 transition-all shadow-lg shadow-[#06b6d4]/20 whitespace-nowrap w-full sm:w-auto sm:min-w-[280px]"
          >
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
            </svg>
            {t.hero.cta}
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <Image
                src="/icon.png"
                alt="NeverDrop"
                width={40}
                height={40}
                className="rounded-xl"
              />
              <span className="font-black text-base sm:text-lg tracking-[0.12em] sm:tracking-[0.2em] text-white">
                NEVERDROP
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              <Link
                href="/privacy"
                className="text-gray-500 hover:text-white transition-colors text-sm"
              >
                {t.nav.privacy}
              </Link>
              <Link
                href="/terms"
                className="text-gray-500 hover:text-white transition-colors text-sm"
              >
                {t.nav.terms}
              </Link>
              <Link
                href="/support"
                className="text-gray-500 hover:text-white transition-colors text-sm"
              >
                {t.nav.support}
              </Link>
              <Link
                href="/contact"
                className="text-gray-500 hover:text-white transition-colors text-sm"
              >
                {t.nav.contact}
              </Link>
              <Link
                href="/report-bug"
                className="text-gray-500 hover:text-white transition-colors text-sm"
              >
                {t.nav.reportBug}
              </Link>
              <Link
                href="/delete-account"
                className="text-gray-500 hover:text-white transition-colors text-sm"
              >
                {t.footer.deleteAccount}
              </Link>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-gray-600 text-sm">
              © {new Date().getFullYear()} NeverDrop. {t.footer.madeWith}
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
