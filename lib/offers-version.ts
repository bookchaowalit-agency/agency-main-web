// A short fingerprint of public/offers.json. The build stamps it into every page (<meta name="offers-version">,
// app/layout.tsx), so a page brought back from the back/forward cache or a long pause can ask "did prices or
// Stripe links change since I was rendered?" and reload only then (lib/pwa.ts reloadWhenStale).

/** FNV-1a 32-bit over the UTF-16 code units, as 8 hex digits (same result on the server and in browsers). */
export function offersVersion(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** The exact text scripts/write-offers-json.mjs writes to public/offers.json. */
export const offersJsonText = (feed: unknown) => `${JSON.stringify(feed, null, 2)}\n`;
