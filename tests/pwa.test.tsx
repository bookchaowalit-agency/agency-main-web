import { existsSync, readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import AppPage, { metadata as appMeta } from '@/app/app/page';
import sitemap from '@/app/sitemap';
import { LINE_OA_URL, TELEGRAM_BOT_URL } from '@/lib/channels';

const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
const strip = (html: string) => html.replace(/<!-- -->/g, '');

describe('installable app (PWA)', () => {
  it('manifest is installable: standalone, opens on /pricing, 192 + 512 + maskable icons that exist', () => {
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toMatch(/^\/pricing\//);
    expect(manifest.scope).toBe('/');
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(manifest.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) expect(existsSync(`public${icon.src}`), icon.src).toBe(true);
    expect(existsSync('public/icons/apple-touch-icon.png')).toBe(true);
  });

  // app/layout.tsx cannot be imported under Vitest (next/font), so its source is checked instead.
  it('layout links the manifest, Apple web-app meta, the theme colour and registers the worker', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8');
    expect(layout).toContain("manifest: '/manifest.webmanifest'");
    expect(layout).toContain('appleWebApp: { capable: true');
    expect(layout).toContain(`themeColor: '${manifest.theme_color}'`);
    expect(layout).toContain('<PwaRegister />');
  });

  it('service worker never touches other origins (Stripe checkout) and is network-first', () => {
    const sw = readFileSync('public/sw.js', 'utf8');
    expect(sw).toContain('url.origin !== self.location.origin');
    expect(sw).toMatch(/fetch\(request\)\s*\.then/);
    expect(sw).toContain("'/offers.json'");
  });

  it('/app page shows iPhone and Android steps and the LINE / Telegram channels; listed in the sitemap', () => {
    const html = strip(renderToString(<AppPage />));
    expect(html).toContain('เพิ่มไปยังหน้าจอโฮม');
    expect(html).toContain('Android (Chrome)');
    expect(html).toContain(`href="${LINE_OA_URL}"`);
    expect(html).toContain(`href="${TELEGRAM_BOT_URL}"`);
    expect(appMeta.title).toBe('แอปบนมือถือ');
    const urls = sitemap().map((e) => e.url);
    if (urls.length) expect(urls.some((u) => u.endsWith('/app'))).toBe(true);
  });
});
