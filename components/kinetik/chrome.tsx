import Link from 'next/link';
import { CONTACT_EMAIL } from '@/lib/offers';

// Kinetik brand chrome for the home page. Standalone brand: no links to other agency brands or personal sites.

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
    <header className="wrap" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 18, paddingBottom: 18 }}>
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', minHeight: 44 }}>
        <KinetikMark />
        <span className="mono" style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-.02em' }}>Kinetik</span>
      </Link>
      <nav aria-label="หลัก" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 24px', fontSize: 15, fontWeight: 500 }}>
        <Link href="/#work" style={{ textDecoration: 'none', padding: '12px 0' }}>บริการ</Link>
        <Link href="/#work-demo" style={{ textDecoration: 'none', padding: '12px 0' }}>เดโม</Link>
        <Link href="/#how" style={{ textDecoration: 'none', padding: '12px 0' }}>ขั้นตอน</Link>
        <a href="/pricing/" style={{ textDecoration: 'none', padding: '12px 0' }}>ราคา</a>
        <a href="/about/" style={{ textDecoration: 'none', padding: '12px 0' }}>ใครทำ</a>
        <Link href="/#start" className="btn btn-ink">เริ่มโปรเจกต์</Link>
      </nav>
    </header>
  );
}

export function KinetikFooter() {
  return (
    <footer className="wrap" style={{ paddingTop: 28, paddingBottom: 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px 24px', fontSize: 14, color: '#57564f' }}>
      <span><strong className="mono" style={{ color: '#121212' }}>Kinetik</strong> · Automation studio, Bangkok</span>
      <nav aria-label="ท้ายหน้า" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 22px' }}>
        <a href="/pricing/" style={{ padding: '12px 0' }}>ราคา</a>
        <Link href="/#work" style={{ padding: '12px 0' }}>บริการ</Link>
        <a href="/about/" style={{ padding: '12px 0' }}>ใครทำงานนี้</a>
        <a href="/app" style={{ padding: '12px 0' }}>แอป</a>
        <a href="/privacy" style={{ padding: '12px 0' }}>ความเป็นส่วนตัว</a>
        <a href="/terms" style={{ padding: '12px 0' }}>เงื่อนไข</a>
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ padding: '12px 0' }}>ติดต่อ</a>
      </nav>
    </footer>
  );
}
