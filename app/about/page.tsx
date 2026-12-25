import Link from 'next/link';
import { BookCallLink, BookCallNote } from '@/components/book-call';
import { SiteShell } from '@/components/site-shell';
import { makerIntro, makerWays } from '@/lib/maker';
import { CONTACT_EMAIL, mailtoFor } from '@/lib/offers';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata(
  'ใครทำงานนี้',
  'Kinetik ทำงานโดยบุ๊ค (Book Chaowalit) นักพัฒนาซอฟต์แวร์ในกรุงเทพฯ คุยกับคนที่ลงมือทำเองตั้งแต่วันแรก นัดคุยฟรี 20 นาทีทาง LINE',
  '/about',
);

// Who builds the work. Standalone brand: the person is named here, but no links to personal sites or other brands.
export default function AboutPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page pricing-page">
        <section className="hero" aria-labelledby="about-title">
          <div>
            <h1 id="about-title">ใครทำงานนี้</h1>
            <p className="lede">{makerIntro}</p>
          </div>
          <aside className="hero-aside hero-aside-call">
            <strong>เริ่มจากคุยก่อน</strong>
            <p>เล่างานที่กินเวลาทีมที่สุด แล้วฟังว่าควรเริ่มจากระบบไหน ไม่มีค่าใช้จ่าย ไม่ต้องตัดสินใจในวันนั้น</p>
            <div className="price-actions">
              <BookCallLink />
              <a className="text-link" href={mailtoFor('ขอนัดคุยฟรี 20 นาที')}>หรือส่งอีเมล</a>
            </div>
            <BookCallNote />
          </aside>
        </section>

        <section className="pricing-section" aria-labelledby="ways-title">
          <div className="section-heading"><h2 id="ways-title">ทำงานแบบไหน</h2><p>สิ่งที่คุณจะได้เจอ ตั้งแต่วันนัดคุยจนส่งมอบ</p></div>
          <ol className="pseo-steps">
            {makerWays.map((way, index) => <li key={way}><span>{index + 1}</span><p>{way}</p></li>)}
          </ol>
          <p className="pricing-note">ลอง <a href="/demos/chat/">คุยกับแชตบอท</a> <a href="/demos/booking/">จองคิว</a> หรือ <a href="/demos/sales-summary/">สรุปยอดขาย</a> ดู <a href="/pricing/">ราคาทุกงาน</a> หรือติดต่อทางอีเมล <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> อ่าน <Link href="/terms">เงื่อนไขการให้บริการ</Link> ก่อนจ้างงาน</p>
        </section>
      </main>
    </SiteShell>
  );
}
