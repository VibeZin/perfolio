// app/layout.tsx
import type { Metadata } from 'next';
import Script from 'next/script';
import { Syne, DM_Sans, Mona_Sans, Cormorant_Garamond } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { LineWavesColorProvider } from '@/context/LineWavesColorContext';

import WebsiteBackground from '@/components/layout/WebsiteBackground';
import SmoothScrollProvider from '@/components/providers/SmoothScrollProvider';
import AdaptiveFavicon from '@/components/layout/AdaptiveFavicon';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const monaSans = Mona_Sans({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-mona-sans',
  display: 'swap',
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

const SITE_URL = 'https://www.shababahmedtzn.me';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding, AI & Web Developer',
    template: '%s | Shabab Ahmed (Shabab Ahmed Tazin)',
  },
  description:
    'Official portfolio of Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding builder in Dhaka, Bangladesh. AI-driven professional web developer, website maker & Android app creator.',
  keywords: [
    'Shabab Ahmed',
    'Shabab Ahmed Tazin',
    'shababahmedtzn',
    'shababahmedtzn.me',
    'Shabab Ahmed portfolio',
    'Shabab Ahmed Bangladesh',
    'Shabab Ahmed Dhaka',
    'Shabab Ahmed UAP',
    'VibeZin',
    'Vibe Coding',
    'Vibecoding',
    'Vibe',
    'Coding',
    'Vibe Coding Bangladesh',
    'Vibe Coding Dhaka',
    'AI',
    'AI Bangladesh',
    'AI Dhaka',
    'AI Developer Bangladesh',
    'AI Product Builder',
    'Professional Web Developer',
    'Web Developer Bangladesh',
    'Web Developer Dhaka',
    'Website Maker',
    'Website Maker Bangladesh',
    'Website Builder',
    'Website Builder Dhaka',
    'Next.js Developer Bangladesh',
    'Android App Developer Dhaka',
    'Android App Developer Bangladesh',
    'Kotlin Android Developer Dhaka',
    'Jetpack Compose Developer',
    'University of Asia Pacific',
  ],
  authors: [
    { name: 'Shabab Ahmed', url: SITE_URL },
    { name: 'Shabab Ahmed Tazin', url: SITE_URL },
  ],
  creator: 'Shabab Ahmed (Shabab Ahmed Tazin)',
  publisher: 'Shabab Ahmed',
  category: 'technology',
  alternates: {
    canonical: `${SITE_URL}/`,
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
  openGraph: {
    type: 'profile',
    firstName: 'Shabab',
    lastName: 'Ahmed',
    username: 'shababahmedtzn',
    locale: 'en_US',
    url: `${SITE_URL}/`,
    siteName: 'Shabab Ahmed — Shabab Ahmed Tazin',
    title: 'Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding, AI & Web Developer',
    description:
      'Official portfolio of Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding pioneer in Dhaka, Bangladesh. AI-driven web developer, website maker & Android app builder.',
    images: [
      {
        url: '/logo-dark.png',
        width: 512,
        height: 512,
        alt: 'Shabab Ahmed (Shabab Ahmed Tazin) — Signature Monogram',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding, AI & Web Developer',
    description:
      'Official portfolio of Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding, AI, Professional Web Developer & Android App Developer in Dhaka, Bangladesh.',
    images: ['/logo-dark.png'],
  },
  icons: {
    icon: [
      { url: '/favicon-dark-32x32.png?v=5', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-dark.png?v=5', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=5',
    apple: '/apple-touch-icon.png?v=5',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Shabab Ahmed — Shabab Ahmed Tazin',
      alternateName: [
        'Shabab Ahmed Portfolio',
        'Shabab Ahmed Tazin Portfolio',
        'shababahmedtzn',
      ],
      description:
        'Official portfolio of Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding, AI, Professional Web Developer, Website Builder & Android App Developer in Dhaka, Bangladesh.',
      inLanguage: 'en',
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: 'Shabab Ahmed (Shabab Ahmed Tazin) — Official Portfolio',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#person` },
      mainEntity: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Shabab Ahmed',
      alternateName: ['Shabab Ahmed Tazin', 'shababahmedtzn', 'VibeZin'],
      givenName: 'Shabab',
      familyName: 'Ahmed',
      url: `${SITE_URL}/`,
      email: 'mailto:shababahmedtazin2021@gmail.com',
      image: `${SITE_URL}/logo-dark.png`,
      jobTitle: 'Vibe Coding Builder, AI Web Developer & Android App Developer',
      description:
        'Shabab Ahmed (Shabab Ahmed Tazin) is a BBA student at the University of Asia Pacific in Dhaka, Bangladesh, building websites, AI-powered products, and Android apps through Vibe Coding.',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Dhaka',
        addressCountry: 'BD',
      },
      nationality: {
        '@type': 'Country',
        name: 'Bangladesh',
      },
      alumniOf: [
        {
          '@type': 'CollegeOrUniversity',
          name: 'University of Asia Pacific',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Dhaka',
            addressCountry: 'BD',
          },
        },
        {
          '@type': 'EducationalOrganization',
          name: 'Udayan Uccha Madhyamik Bidyalaya',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Dhaka',
            addressCountry: 'BD',
          },
        },
      ],
      knowsAbout: [
        'Vibe Coding',
        'Vibecoding',
        'Vibe Coding Bangladesh',
        'Artificial Intelligence',
        'AI Bangladesh',
        'Web Development',
        'Website Maker',
        'Website Builder',
        'Next.js',
        'React',
        'TypeScript',
        'Android App Development',
        'Android App Developer Dhaka',
        'Kotlin',
        'Jetpack Compose',
      ],
      sameAs: [
        'https://www.instagram.com/shababahmedtzn/',
        'https://www.facebook.com/shababahmedtzn/',
        'https://github.com/VibeZin',
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html 
      lang="en" 
      className={`${syne.variable} ${dmSans.variable} ${monaSans.variable} ${cormorantGaramond.variable} bg-void dark`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="adaptive-favicon-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var link = document.createElement('link');
                  link.rel = 'icon';
                  link.type = 'image/png';
                  link.sizes = '32x32';
                  link.href = isDark ? '/favicon-dark-32x32.png?v=5' : '/favicon-light-32x32.png?v=5';
                  document.head.appendChild(link);
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen text-ink transition-colors duration-300 font-dmSans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AdaptiveFavicon />
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" enableSystem={false}>
          <SmoothScrollProvider>
            <LineWavesColorProvider>
              <WebsiteBackground />
              {children}
            </LineWavesColorProvider>
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
