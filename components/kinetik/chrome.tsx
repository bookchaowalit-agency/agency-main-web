import Link from 'next/link';
import { BookCallLink } from '@/components/book-call';
import { NavScroller } from '@/components/nav-scroller';
import { CONTACT_EMAIL } from '@/lib/offers';

// The one Kinetik header and footer, on the home page and (through components/site-shell.tsx) on every other page.
// Styles: .site-header and .site-footer in app/globals.css. Standalone brand: no links to other agency brands or
// personal sites here. The two small links that are allowed sit in app/page.tsx and app/agencies/page.tsx.

export function KinetikMark({ size = 34 }: Readonly<{ size?: number }>) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <rect width="36" height="36" rx="18" fill="#121212" />
      <path d="M12 9V27M12 18L24 9M15 16L25 27" stroke="#ff6b2c" strokeWidth="3.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function KinetikHeader() {
  return (
    <header className="site-header">
      <Link className="site-brand" href="/">
        <KinetikMark />
        <span>Kinetik</span>
      </Link>
      <NavScroller label="หลัก">
        <Link href="/#work">บริการ</Link>
        <Link href="/#work-demo">เดโม</Link>
        <Link href="/#how">ขั้นตอน</Link>
        {/* Plain link: prices live in the HTML, so a full load (through the service worker) beats a next/link prefetch. */}
        <a href="/pricing/">ราคา</a>
        <a href="/about/">ใครทำ</a>
      </NavScroller>
      <BookCallLink />
    </header>
  );
}

export function KinetikFooter() {
  return (
    <footer className="site-footer">
      <span><strong>Kinetik</strong> · ทำระบบให้ธุรกิจไทย กรุงเทพฯ</span>
      <nav aria-label="ท้ายหน้า">
        <Link href="/#work">บริการ</Link>
        <a href="/pricing/">ราคา</a>
        <a href="/about/">ใครทำงานนี้</a>
        <a href="/app">แอป</a>
        <a href="/privacy">ความเป็นส่วนตัว</a>
        <a href="/terms">เงื่อนไข</a>
        <a href={`mailto:${CONTACT_EMAIL}`}>ติดต่อ</a>
      </nav>
    </footer>
  );
}
