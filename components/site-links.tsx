// Privacy and contact links (interface coverage, ADR-0015 §1.2) for the full-screen device pages (/tv, /watch, /car ...),
// which have no site header or footer. The device pages do not list each other: they are in the sitemap.
// Kinetik is a standalone brand (house of brands, 2026-11-30): no links to other brands or personal sites.
import { CONTACT_EMAIL } from '@/lib/offers';

export default function SiteLinks({ showPricing = false }: { showPricing?: boolean } = {}) {
  return (
    <nav className="site-links" aria-label="ท้ายหน้า">
      <a href="/about/">ใครทำงานนี้</a>
      <a href="/privacy">ความเป็นส่วนตัว</a>
      <a href={`mailto:${CONTACT_EMAIL}`}>ติดต่อ</a>
      <a href="/terms">เงื่อนไข</a>
      <a href="/app">แอป</a>
      {showPricing && <a href="/pricing/">ดูราคาบนเว็บ</a>}
    </nav>
  );
}
