import { Archivo, Montserrat } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AgeGate from '@/components/layout/AgeGate';
import { company } from '@/data/products';
import WebMcpTools from '@/components/layout/WebMcpTools';
import RouteTheme from '@/components/layout/RouteTheme';
import MotionProvider from '@/components/layout/MotionProvider';
import { jsonLd } from '@/lib/format';

/**
 * Archivo is loaded WITH the wdth axis. The previous CSS @import served
 * no width axis, so `font-stretch: 125%` silently no-opped and the brand's
 * "Wide SemiBold" display look never actually rendered.
 */
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  weight: 'variable',
  variable: '--font-archivo',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL('https://baesafe.in'),
  title: {
    default: 'Baesafe — Be Safe With Baesafe',
    template: '%s · Baesafe',
  },
  description:
    'Ultra-thin, flavoured and delay condoms designed for couples. Easy-peel packaging, a hygienic disposal bag in every pack, and 100% discreet delivery.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Baesafe',
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0e1852' },
  ],
};

/** Organization + WebSite JSON-LD, server-rendered. */
function OrganizationSchema() {
  const json = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://baesafe.in/#organization',
        name: company.legalName,
        alternateName: 'Baesafe',
        url: 'https://baesafe.in',
        logo: 'https://baesafe.in/logos/logo-blue.webp',
        sameAs: company.sameAs,
        email: company.email,
        telephone: company.phones[0],
        address: {
          '@type': 'PostalAddress',
          streetAddress: '18/1232, Sai Nagar, Devendra Nagar, Fafadih',
          addressLocality: 'Raipur',
          addressRegion: 'Chhattisgarh',
          postalCode: '492009',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://baesafe.in/#website',
        url: 'https://baesafe.in',
        name: 'Baesafe',
        publisher: { '@id': 'https://baesafe.in/#organization' },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://baesafe.in/shop?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(json) }}
    />
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${montserrat.variable}`}>
      <body>
        <RouteTheme />
        <OrganizationSchema />
        <WebMcpTools />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-cobalt focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        {/*
          Age gate is a non-blocking overlay OVER fully-rendered SSR HTML.
          Never a redirect, never conditional server rendering — a badly
          built gate can silently de-index the entire site.
        */}
        <MotionProvider>
          <AgeGate />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
