// Node-only (build script and tests). iPhone has no WebXR AR, so /ar offers each card as an AR Quick Look model (public/ar/<id>.usdz) next
// to its picture (public/ar/<id>.png). Both are generated from vrPanels() by scripts/ar-cards/ and
// committed; public/ar/cards.json records which card text each pair was made from, and
// tests/ar.test.tsx fails when lib/offers.ts changed and the cards were not regenerated.
import { createHash } from 'node:crypto';
import type { VrPanel } from './vr.ts';

/** What is drawn on a card (links are not drawn, so a link change needs no new model). */
export function cardFingerprint(panel: VrPanel): string {
  const drawn = [panel.eyebrow, panel.title, panel.summary, panel.price, panel.note, ...panel.actions.map((a) => a.label)];
  return createHash('sha256').update(JSON.stringify(drawn)).digest('hex').slice(0, 16);
}

