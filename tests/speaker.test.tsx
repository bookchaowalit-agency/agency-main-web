import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import SpeakerPage, { metadata } from '@/app/speaker/page';
import { seoPlans } from '@/lib/offers';
import { SPEAKER_REF } from '@/lib/tv';
import { vrPanels } from '@/lib/vr';

describe('/speaker (smart display screen)', () => {
  it('touch grid with a QR screen per card, links tagged speaker_s, site links, in sitemap and footer', async () => {
    const html = renderToString(await SpeakerPage()).replace(/<!-- -->/g, '');
    expect(String(metadata.title)).toContain('ลำโพง');
    for (const p of vrPanels()) expect(html).toContain(`href="#qr-${p.id}"`);
    for (const plan of seoPlans) expect(html).toContain(`${plan.thbUrl}?client_reference_id=speaker_${SPEAKER_REF}`);
    expect(html).toContain('>กลับ</a>');
    expect(html).toContain('href="/terms/"');
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/speaker',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/speaker"');
  });
});
