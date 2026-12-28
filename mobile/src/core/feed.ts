import { bundledOffers, type Offers, parseOffers } from './offers';

export const FEED_URL = 'https://agency.bookchaowalit.com/offers.json';
const CACHE_KEY = 'offers.v1';
const TIMEOUT_MS = 8000;

export type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
};

export type LoadedOffers = { offers: Offers; source: 'live' | 'saved' | 'bundled' };

let started = 0;
let savedBy = 0;

/** Live prices first, then the last ones this phone saw, then the copy built into the app. Never rejects. */
export async function loadOffers(storage: Storage, fetcher: typeof fetch = fetch): Promise<LoadedOffers> {
  started += 1;
  const request = started;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetcher(FEED_URL, { signal: controller.signal });
    if (response.ok) {
      const raw: unknown = await response.json();
      const offers = parseOffers(raw);
      if (offers) {
        // A slow earlier request must not overwrite what a newer one saved.
        if (request > savedBy) {
          savedBy = request;
          await storage.setItem(CACHE_KEY, JSON.stringify(raw)).catch(() => undefined);
        }
        return { offers, source: 'live' };
      }
    }
  } catch {
    // Offline or timed out: fall through to the saved copy.
  } finally {
    clearTimeout(timer);
  }

  try {
    const saved = await storage.getItem(CACHE_KEY);
    const offers = saved ? parseOffers(JSON.parse(saved)) : null;
    if (offers) return { offers, source: 'saved' };
  } catch {
    // An unreadable saved copy is the same as none.
  }
  return { offers: bundledOffers, source: 'bundled' };
}
