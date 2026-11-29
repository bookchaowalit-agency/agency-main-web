// Writes public/offers.json from lib/offers.ts (run with: npm run offers:json).
import { writeFileSync } from 'node:fs';
import { offersFeed } from '../lib/offers-feed.ts';

writeFileSync(new URL('../public/offers.json', import.meta.url), `${JSON.stringify(offersFeed(), null, 2)}\n`);
console.log('wrote public/offers.json');
