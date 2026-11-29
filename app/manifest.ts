import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding & Web Developer',
    short_name: 'Shabab Ahmed',
    description:
      'Official portfolio of Shabab Ahmed (Shabab Ahmed Tazin) — Vibe Coding, AI, Web Developer & Android App Developer in Dhaka, Bangladesh.',
    start_url: '/',
    display: 'standalone',
    background_color: '#06080E',
    theme_color: '#06080E',
    icons: [
      {
        src: '/favicon-dark-32x32.png?v=5',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/favicon-dark.png?v=5',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/apple-touch-icon.png?v=5',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
