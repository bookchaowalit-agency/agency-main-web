import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ConsolePage, { metadata } from '@/app/console/page';
import { pressed, REPEAT_DELAY_MS, REPEAT_EVERY_MS, step, type PadState } from '@/lib/gamepad';
import { seoPlans } from '@/lib/offers';
import { CONSOLE_REF } from '@/lib/tv';
import { vrPanels } from '@/lib/vr';

const btn = (...down: number[]) => Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i) }));

describe('gamepad mapping (standard layout)', () => {
  it('A/Cross selects, B/Circle goes back, D-pad and left stick move', () => {
    expect([...pressed(btn(0), [0, 0])]).toEqual(['select']);
    expect([...pressed(btn(1), [0, 0])]).toEqual(['back']);
    expect([...pressed(btn(12, 15), [0, 0])].sort()).toEqual(['ArrowRight', 'ArrowUp']);
    expect([...pressed(btn(), [-0.9, 0.8])].sort()).toEqual(['ArrowDown', 'ArrowLeft']);
    expect([...pressed(btn(), [0.3, -0.3])]).toEqual([]); // dead zone
    expect([...pressed([], [])]).toEqual([]);
  });

  it('a press fires once; a held direction repeats after a delay; A/B never repeat; release resets', () => {
    const s: PadState = { held: {} };
    const down = new Set(['ArrowDown', 'select'] as const);
    expect(step(s, new Set(down), 0)).toEqual(['ArrowDown', 'select']);
    expect(step(s, new Set(down), 100)).toEqual([]);
    expect(step(s, new Set(down), REPEAT_DELAY_MS)).toEqual(['ArrowDown']);
    expect(step(s, new Set(down), REPEAT_DELAY_MS + REPEAT_EVERY_MS - 1)).toEqual([]);
    expect(step(s, new Set(down), REPEAT_DELAY_MS + REPEAT_EVERY_MS)).toEqual(['ArrowDown']);
    expect(step(s, new Set(), REPEAT_DELAY_MS + 200)).toEqual([]);
    expect(s.held).toEqual({});
    expect(step(s, new Set(['select'] as const), 1000)).toEqual(['select']);
  });
});

describe('/console', () => {
  it('controller hints, the TV grid with QR screens, links tagged console_x, in sitemap and footer', async () => {
    const html = renderToString(await ConsolePage()).replace(/<!-- -->/g, '');
    expect(String(metadata.title)).toContain('เครื่องเกม');
    expect(html).toContain('A (✕) เปิด QR');
    expect(html).toContain('>กลับ (ปุ่ม B)</a>');
    for (const p of vrPanels()) expect(html).toContain(`href="#qr-${p.id}"`);
    for (const plan of seoPlans) expect(html).toContain(`${plan.thbUrl}?client_reference_id=console_${CONSOLE_REF}`);
    expect(readFileSync('app/sitemap.ts', 'utf8')).toContain("'/console',");
    expect(readFileSync('components/site-links.tsx', 'utf8')).toContain('href="/console"');
  });
});
