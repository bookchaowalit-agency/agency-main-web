import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import GlassesPage, { metadata } from '@/app/glasses/page';
import { LINE_OA_URL } from '@/lib/channels';
import { buildOffers, seoPlans } from '@/lib/offers';
import { GLASSES_REF } from '@/lib/tv';
import { vrPanels } from '@/lib/vr';

describe('/glasses (see-through displays)', () => {
  it('lists every offer with its actions, quote-first, links tagged glasses_g, no JavaScript needed', () => {
    const html = renderToString(<GlassesPage />).replace(/<!-- -->/g, '');
    expect(String(metadata.title)).toContain('แว่น');
    expect(html.match(/class="glasses-offer"/g)).toHaveLength(vrPanels().length);
    for (const o of buildOffers) {
      expect(html.indexOf(`href="${LINE_OA_URL}"`, html.indexOf(o.thaiName))).toBeLessThan(html.indexOf(`${o.depositUrl}?client_reference_id=glasses_${GLASSES_REF}`));
    }
    for (const p of seoPlans) expect(html).toContain(`${p.thbUrl}?client_reference_id=glasses_${GLASSES_REF}`);
    expect(html).toContain('href="/ar/"');
    expect(html).toContain('href="/terms/"');
  });

  it('is dark with outlines only (no white fills that glare on additive displays), big targets; in sitemap and footer', () => {
    const css = readFileSync('app/globals.css', 'utf8');
    const rules = css.slice(css.indexOf('.glasses-page {'));
    expect(rules).toMatch(/\.glasses-page \{[^}]*background: #000/);
    expect(rules).not.toMatch(/\.glasses-page \{[^}]*max-width/); // full width, so no light body shows at the sides
    expect(rules).not.toMatch(/\.glasses-[a-z-]+ \{[^}]*background: #(fff|f5f5f7)/i);
    expect(rules).toMatch(/\.glasses-action \{[^}]*min-height: 56px/);
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/glasses',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/glasses"');
  });
});
