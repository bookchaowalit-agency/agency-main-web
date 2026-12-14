import Link from 'next/link';
import { NavScroller } from '@/components/nav-scroller';

export function PublicHeader() {
  return (
    <header className="site-header">
      <Link className="site-brand" href="/">
        <span className="brand-mark" aria-hidden="true">K</span>
        <span><strong>Kinetik</strong><small>Automation studio · Bangkok</small></span>
      </Link>
      <NavScroller label="Public website">
        <Link href="/#work">บริการ</Link>
        <Link href="/#how">ขั้นตอน</Link>
        {/* Plain link: prices live in the HTML, so a full load (through the service worker) beats a next/link prefetch. */}
        <a href="/pricing/">Pricing</a>
        <a href="/about/">ใครทำ</a>
      </NavScroller>
    </header>
  );
}
