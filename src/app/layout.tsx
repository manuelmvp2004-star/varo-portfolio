import type { Metadata, Viewport } from 'next';
import { Manrope, Playfair_Display } from 'next/font/google';
import { headers } from 'next/headers';
import { themeBootstrap } from '@/components/layout/ThemeToggle/theme';
import { buildHomeIntroBootstrapScript } from '@/components/motion/homeIntro.shared';
import '@/styles/globals.scss';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['500', '600', '700', '800'],
  display: 'swap',
});

export const viewport: Viewport = { themeColor: '#141414' };

export const metadata: Metadata = {
  metadataBase: new URL('https://multiserviciosvaro.com'),
  applicationName: 'Multiservicios Varo',
  title: {
    default: 'Multiservicios Varo | Reformas y Servicios en Lucena',
    template: '%s | Multiservicios Varo',
  },
  description:
    'Pintura, pladur, tejados, fachadas y SATE, electricidad, fontanería, reformas y mantenimiento en Lucena y Córdoba. Presupuesto sin compromiso.',
  keywords: [
    'reformas lucena',
    'pintura cordoba',
    'pladur cordoba',
    'electricidad cordoba',
    'fontanería lucena',
    'tejados cordoba',
    'fachadas SATE',
    'reformas interiores',
    'mantenimiento hogar',
    'aislamiento térmico',
    'multiservicios varo',
  ],
  authors: [{ name: 'Multiservicios Varo' }],
  creator: 'Multiservicios Varo',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: 'https://multiserviciosvaro.com',
    siteName: 'Multiservicios Varo',
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html
      lang="es"
      className={`${manrope.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Run while parsing the HTML, before the first paint or any Next.js chunks. */}
        <script id="varo-prepaint" nonce={nonce} dangerouslySetInnerHTML={{ __html:
          `document.documentElement.setAttribute('data-js', '1');${themeBootstrap}
          if (location.pathname === '/') { ${buildHomeIntroBootstrapScript()} }` }} />
      </head>
      <body className="app-root">
        {children}
      </body>
    </html>
  );
}
