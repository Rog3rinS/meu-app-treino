import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import './globals.css';

import { resolveSiteLang, SITE_LANG_COOKIE } from '../lib/lang';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NeverDrop',
  description:
    'App de treino inteligente que ajuda você a evoluir de verdade. Acompanhe séries, veja seu progresso e nunca mais perca um treino.',
  keywords: ['treino', 'academia', 'fitness', 'workout', 'musculação', 'app'],
  authors: [{ name: 'NeverDrop' }],
  icons: {
    icon: [{ url: '/icon.png' }],
    apple: [{ url: '/icon.png' }],
  },
  openGraph: {
    title: 'NeverDrop',
    description: 'App de treino inteligente que ajuda você a evoluir de verdade.',
    type: 'website',
    locale: 'pt_BR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NeverDrop',
    description: 'App de treino inteligente',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = resolveSiteLang({
    acceptLanguageHeader: headers().get('accept-language'),
    cookieLang: cookies().get(SITE_LANG_COOKIE)?.value,
  });

  return (
    <html lang={lang}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
