import Link from 'next/link';
import { BookCallLink, BookCallNote } from '@/components/book-call';
import { SiteShell } from '@/components/site-shell';

export default function NotFound() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page state-page">
        <h1>ไม่พบหน้านี้</h1>
        <p>ลิงก์อาจเก่าหรือพิมพ์ผิด กลับไปหน้าแรก ดูราคา หรือทัก LINE มาถามได้เลย</p>
        <div className="actions">
          <BookCallLink />
          <Link className="btn btn-line" href="/">หน้าแรก</Link>
          <a className="btn btn-line" href="/pricing/">ดูราคา</a>
        </div>
        <BookCallNote />
      </main>
    </SiteShell>
  );
}
