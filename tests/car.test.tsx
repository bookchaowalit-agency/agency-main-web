import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import CarPage, { metadata } from '@/app/car/page';
import { buildOffers } from '@/lib/offers';
import { CAR_REF } from '@/lib/tv';
import { vrPanels } from '@/lib/vr';

describe('/car', () => {
  it('says parked only, lists every card as a link to its QR screen, links tagged car_c, site links present', async () => {
    const html = renderToString(await CarPage()).replace(/<!-- -->/g, '');
    expect(String(metadata.title)).toContain('รถยนต์');
    expect(html).toContain('ใช้งานเมื่อจอดรถเท่านั้น');
    expect(html).toContain('>กลับ</a>'); // a car has no remote Back button
    expect(html).not.toContain('ปุ่ม Back');
    expect(html).toContain('class="tv-page car-page"');
    for (const p of vrPanels()) {
      expect(html).toContain(`href="#qr-${p.id}"`);
      expect(html).toContain(`id="qr-${p.id}"`);
    }
    for (const offer of buildOffers) expect(html).toContain(`${offer.depositUrl}?client_reference_id=car_${CAR_REF}`);
    expect(html).not.toContain('client_reference_id=tv_');
    for (const href of ['/terms/', 'https://bookchaowalit.com/privacy', 'mailto:']) expect(html).toContain(`href="${href}`);
  });

  it('is in the sitemap and footer, with car-size tap targets', () => {
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/car',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/car"');
    const css = readFileSync('app/globals.css', 'utf8');
    expect(css).toMatch(/\.car-page \.tv-close \{[^}]*min-height: 64px/);
    expect(css).toMatch(/\.car-page \.tv-qr figcaption a \{[^}]*min-height: 56px/);
  });
});
