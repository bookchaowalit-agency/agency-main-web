// Privacy, public status and contact links for every public page (interface coverage, ADR-0015 §1.2).
// Kinetik is a standalone brand (house of brands, 2026-11-30): no links to other brands or personal sites.
import { CONTACT_EMAIL } from '@/lib/offers';

export default function SiteLinks({ showPricing = false }: { showPricing?: boolean } = {}) {
  return (
    <nav className="site-links" aria-label="Site">
      <a href="/about/">About</a>
      <a href="/privacy">Privacy</a>
      <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
      <a href="/terms">Terms</a>
      <a href="/app">App</a>
      <a href="/vr">VR</a>
      <a href="/ar">AR</a>
      <a href="/tv">TV</a>
      <a href="/watch">Watch</a>
      <a href="/car">Car</a>
      <a href="/speaker">Speaker</a>
      <a href="/glasses">Glasses</a>
      <a href="/console">Console</a>
      {showPricing && <a href="/pricing/">ดูราคาบนเว็บ</a>}
    </nav>
  );
}
