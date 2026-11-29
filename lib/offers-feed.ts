// The machine-readable copy of /pricing served as the static file public/offers.json. The LINE and
// Telegram sales bots (platform-webhooks-worker) read it, so every channel shows the same prices and
// live Stripe Payment Links. Regenerate after changing lib/offers.ts: npm run offers:json
// (npm run build regenerates it first via prebuild; tests/offers.test.tsx fails while the committed copy is stale).
import { buildOffers, seoPlans } from './offers.ts';

export function offersFeed() {
  return {
    version: 1,
    pricing_url: 'https://agency.bookchaowalit.com/pricing/',
    terms_url: 'https://agency.bookchaowalit.com/terms/',
    build_offers: buildOffers,
    seo_plans: seoPlans,
  };
}
