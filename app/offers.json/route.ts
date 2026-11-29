// Machine-readable copy of the /pricing offers, built from lib/offers.ts at export time.
// The LINE OA sales bot (platform-webhooks-worker /line) reads this file, so LINE and the web
// always show the same prices and the same live Stripe Payment Links.
import { buildOffers, seoPlans } from '@/lib/offers';

export const dynamic = 'force-static';

export function GET() {
  return Response.json({
    version: 1,
    pricing_url: 'https://agency.bookchaowalit.com/pricing/',
    terms_url: 'https://agency.bookchaowalit.com/terms/',
    build_offers: buildOffers,
    seo_plans: seoPlans,
  });
}
