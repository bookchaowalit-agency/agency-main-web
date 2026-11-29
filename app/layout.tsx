import type { Metadata, Viewport } from 'next';
import { offersFeed } from '@/lib/offers-feed';
import { offersJsonText, offersVersion } from '@/lib/offers-version';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import './globals.css';
import { PwaRegister } from '@/components/pwa-register';
import { siteConfig, socialCard } from '@/lib/site-config';

const notoSansThai = localFont({
  src: [
    { path: './fonts/NotoSansThai-Variable.woff2', weight: '400', style: 'normal' },
    { path: './fonts/NotoSansThai-Variable.woff2', weight: '500', style: 'normal' },
    { path: './fonts/NotoSansThai-Variable.woff2', weight: '600', style: 'normal' },
    { path: './fonts/NotoSansThai-Variable.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-sans-thai',
  display: 'swap',
});

const notoSerifThai = localFont({
  src: [
    { path: './fonts/NotoSerifThai-Variable.woff2', weight: '400', style: 'normal' },
    { path: './fonts/NotoSerifThai-Variable.woff2', weight: '600', style: 'normal' },
    { path: './fonts/NotoSerifThai-Variable.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-serif-thai',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const siteTitle = 'Solo Empire Group — Specialist Agencies';
const siteDescription = 'Fourteen specialist agency verticals built on one shared core.';
const card = socialCard(siteTitle, siteDescription);

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.metadataUrl),
  title: {
    default: 'Solo Empire Group — Specialist Agencies',
    template: '%s — Solo Empire Group',
  },
  description: 'Fourteen specialist agency verticals built on one shared core.',
  ...card,
  // Installable app (PWA): see app/app/page.tsx.
  manifest: '/manifest.webmanifest',
  // Build stamp of /offers.json: a page restored later reloads only if the offers changed (lib/pwa.ts).
  other: { 'offers-version': offersVersion(offersJsonText(offersFeed())) },
  appleWebApp: { capable: true, title: 'Solo Empire', statusBarStyle: 'default' },
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  openGraph: {
    ...card.openGraph,
    locale: 'th_TH',
    siteName: 'Solo Empire Group',
  },
  ...(siteConfig.publicUrl ? { alternates: { canonical: siteConfig.publicUrl } } : {}),
  ...(siteConfig.isIndexable
    ? { robots: { index: true, follow: true } }
    : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = { themeColor: '#1d1d1f' };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="th" className={`${notoSansThai.variable} ${notoSerifThai.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">ข้ามไปเนื้อหาหลัก</a>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
