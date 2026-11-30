import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { writeFileSync } from 'node:fs';
import { offersFeed } from './lib/offers-feed';
import { offersJsonText } from './lib/offers-version';
import { writeSwVersion } from './lib/sw-stamp';

// Regenerate /offers.json from lib/offers.ts on every `next build` / `next dev` (a host may skip npm's
// prebuild), so the bots' feed, the pages and their offers-version stamp always come from the same data.
writeFileSync(fileURLToPath(new URL('./public/offers.json', import.meta.url)), offersJsonText(offersFeed()));

// Stamp the service worker for this build (see lib/sw-stamp.ts).
writeSwVersion(fileURLToPath(new URL('./public/sw-version.js', import.meta.url))); // decoded path (spaces, %)

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
