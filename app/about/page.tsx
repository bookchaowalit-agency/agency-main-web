import Link from 'next/link';
import { PublicHeader } from '@/components/public-header';
import { SiteFooter } from '@/components/site-footer';
import { BOOK_CALL_URL } from '@/lib/channels';
import { CONTACT_EMAIL, mailtoFor } from '@/lib/offers';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata(
  'ใครทำงานนี้',
  'Kinetik ทำงานโดยบุ๊ค (Book Chaowalit) นักพัฒนาซอฟต์แวร์ในกรุงเทพฯ คุยกับคนที่ลงมือทำเองตั้งแต่วันแรก นัดคุยฟรี 20 นาทีทาง LINE',
  '/about',
);

// Who builds the work. Standalone brand: the person is named here, but no links to personal sites or other brands.
const ways = [
  'ทำงานคนเดียว ใช้ AI ช่วยเขียนและตรวจโค้ด ทุกงานทดสอบกับงานจริงก่อนส่งมอบ',
  'ก่อนเริ่มงานมีใบเสนอราคาที่ระบุขอบเขต ราคาสุดท้าย และวันส่ง เป็นลายลักษณ์อักษร',
  'อยากเห็นของจริงก่อนตัดสินใจ: เดโมสรุปยอดขายเปิดลองได้เลย บางงานทำตัวอย่างเล็กให้ดูก่อนตกลงได้ คุยกันในวันนัด',
  'รับงานในนามบุคคลธรรมดา ยังไม่ได้จดทะเบียนบริษัท ออกใบเสร็จรับเงินได้ ลูกค้าที่เป็นนิติบุคคลหักภาษี ณ ที่จ่ายได้ตามปกติ',
];

export default function AboutPage() {
  return (
    <div className="site-shell">
      <PublicHeader />
      <main id="main-content" className="public-page pricing-page">
        <section className="hero" aria-labelledby="about-title">
          <div>
            <p className="eyebrow">ABOUT</p>
            <h1 id="about-title">ใครทำงานนี้</h1>
            <p className="lede">Kinetik ทำงานโดยบุ๊ค (Book Chaowalit) นักพัฒนาซอฟต์แวร์ในกรุงเทพฯ คุณคุยกับคนที่ลงมือทำเองตั้งแต่วันแรกจนส่งมอบ ไม่มีคนกลาง</p>
          </div>
          <aside className="hero-aside">
            <p className="eyebrow">เริ่มจากคุยก่อน</p>
            <strong>นัดคุยฟรี 20 นาที</strong>
            <p>เล่างานที่กินเวลาทีมที่สุด แล้วฟังว่าควรเริ่มจากระบบไหน ไม่มีค่าใช้จ่าย ไม่ต้องตัดสินใจในวันนั้น</p>
            <div className="price-actions">
              <a className="button button-dark" href={BOOK_CALL_URL} rel="noopener">นัดคุยทาง LINE</a>
              <a className="text-link" href={mailtoFor('ขอนัดคุยฟรี 20 นาที')}>หรือส่งอีเมล <span aria-hidden="true">→</span></a>
            </div>
          </aside>
        </section>

        <section className="pricing-section" aria-labelledby="ways-title">
          <div className="section-heading"><div><p className="eyebrow">HOW I WORK</p><h2 id="ways-title">ทำงานแบบไหน</h2></div><p>สิ่งที่คุณจะได้เจอ ตั้งแต่วันนัดคุยจนส่งมอบ</p></div>
          <ol className="pseo-steps">
            {ways.map((way, index) => <li key={way}><span>{index + 1}</span><p>{way}</p></li>)}
          </ol>
          <p className="pricing-note">ลอง <a href="/demos/sales-summary.html">เดโมสรุปยอดขาย</a> ดู <a href="/pricing/">ราคาทุกงาน</a> หรือติดต่อทางอีเมล <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> อ่าน <Link href="/terms">เงื่อนไขการให้บริการ</Link> ก่อนจ้างงาน</p>
        </section>

        <SiteFooter label="about" />
      </main>
    </div>
  );
}
