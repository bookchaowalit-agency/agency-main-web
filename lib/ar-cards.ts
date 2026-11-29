// Browser-safe helpers for the iPhone AR Quick Look cards on /ar (the fingerprint used to detect stale
// models lives in lib/ar-card-fingerprint.ts, which needs node:crypto).
import type { VrPanel } from './vr.ts';

/**
 * The AR Quick Look link for a card: the model plus the banner Quick Look shows under it. Tapping the
 * banner button sends the page a message (components/quick-look-cards.tsx), which then opens the
 * card's first action: the LINE quote for build offers, the THB payment for SEO plans.
 */
export function quickLookHref(panel: VrPanel): string {
  const banner = new URLSearchParams({
    callToAction: panel.actions[0].label, // Apple's parameter name (callToActionText is ignored)
    checkoutTitle: panel.title,
    checkoutSubtitle: panel.price,
  });
  // Quick Look reads the fragment with %20 for spaces, not "+".
  return `/ar/${panel.id}.usdz#${banner.toString().replace(/\+/g, '%20')}`;
}

export const QUICK_LOOK_TAPPED = '_apple_ar_quicklook_button_tapped';
