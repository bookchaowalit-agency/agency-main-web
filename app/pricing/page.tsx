import Link from 'next/link';
import { BookCallLink, BookCallNote } from '@/components/book-call';
import { JobSize } from '@/components/job-size';
import { SiteShell } from '@/components/site-shell';
import { buildOffers, formatThb, mailtoFor, seoPlans } from '@/lib/offers';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata(
  'ราคาและการชำระเงิน',
  'ราคาเริ่มต้นของงาน LINE OA, ระบบจองคิว, เว็บไซต์, แดชบอร์ดยอดขาย, ระบบอัตโนมัติ และรายงาน SEO พร้อมชำระมัดจำออนไลน์ผ่าน Stripe (บัตร / PromptPay)',
  '/pricing',
);

const steps = [
  'นัดคุยฟรี 20 นาทีทาง LINE หรือส่งอีเมลเล่าโจทย์และงานที่อยากให้ระบบช่วย',
  'คุยขอบเขต แล้วได้ใบเสนอราคาที่ระบุราคาสุดท้าย งานใหญ่อยู่ในช่วงราคาที่แสดงไว้ งานเล็กเสนอราคาแยก',
  'ชำระมัดจำผ่าน Stripe เพื่อเริ่มงาน ยอดมัดจำงานใหญ่คงที่ตามลิงก์บนการ์ด แม้ราคาสุดท้ายสูงกว่าราคาเริ่มต้น งานเล็กจ่ายตามใบเสนอราคา',
  'ส่งมอบงาน ชำระส่วนที่เหลือตามใบเสนอราคา แล้วเลือกได้ว่าจะใช้บริการดูแลรายเดือนหรือไม่',
];

// Every build offer shares one monthly care price (tests/offers.test.tsx), so the page states it once.
const careThb = buildOffers[0].maintenanceThb;

// Thai headings for the page only: plan.name is the name the buyer sees on Stripe and in the chat bots, so the card
// shows it too.
// Same content as `detail` in lib/offers.ts, in words a shop owner uses.
const seoDetails: Record<string, string> = {
  'seo-focused-start': 'ตัวเลขสำคัญ 1 ตัว พร้อมบอกว่าควรแก้อะไรก่อน จากไฟล์ข้อมูล Search Console ของคุณ ส่งงาน 3–5 วันทำการหลังได้ข้อมูลครบ',
  'seo-monthly-report': 'ตัวเลขสำคัญของเดือน แยกตามคำค้น หน้าเว็บ และอุปกรณ์ พร้อมจุดที่ควรแก้ทางเทคนิคและรายการสิ่งที่ควรทำ ส่งงาน 5–7 วันทำการหลังได้ข้อมูลครบ',
  'seo-report-action-review': 'รายงานทุกเดือน พร้อมดูว่ารอบก่อนลงมือทำอะไรไปแล้วบ้าง รายการสิ่งที่ต้องวัดผลต่อ และคุยทบทวนงานเดือนละ 1 ครั้ง',
};
const seoTitles: Record<string, string> = {
  'seo-focused-start': 'รายงานครั้งเดียว',
  'seo-monthly-report': 'รายงานทุกเดือน',
  'seo-report-action-review': 'รายงานทุกเดือน + คุยทบทวนงาน',
};

// Offers a visitor can try on this site before talking to us.
const demos: Record<string, readonly [string, string]> = {
  'line-chatbot-sme-v1': ['/demos/chat/', 'ลองคุยกับแชตบอท'],
  'appointment-booking-line-v1': ['/demos/booking/', 'ลองจองคิว'],
  'sales-dashboard-line-v1': ['/demos/sales-summary/', 'ลองสรุปยอดขาย'],
};

export default function PricingPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page pricing-page">
        <section className="hero" aria-labelledby="pricing-title">
          <div>
            <h1 id="pricing-title">ราคาชัดเจน<br /><em>คุยก่อน แล้วค่อยจ่าย</em></h1>
            <p className="lede">ราคาด้านล่างเป็นราคาเริ่มต้นจริง ชำระผ่าน Stripe ด้วยบัตรหรือ PromptPay ส่วนรายการรายเดือนตัดผ่านบัตรเท่านั้น</p>
          </div>
          <aside className="hero-aside hero-aside-call">
            <strong>คุยขอบเขตก่อน</strong>
            <p>มัดจำใช้เมื่อตกลงใบเสนอราคาแล้วเท่านั้น ถ้ายังไม่แน่ใจ นัดคุยก่อนได้เลย ไม่มีค่าใช้จ่าย</p>
            <div className="price-actions">
              <BookCallLink />
              <a className="text-link" href={mailtoFor('สอบถามงาน / ขอใบเสนอราคา')}>หรือส่งอีเมลสอบถาม</a>
            </div>
            <BookCallNote />
          </aside>
        </section>

        <section className="pricing-section" aria-labelledby="build-title">
          <div className="section-heading"><h2 id="build-title">งานระบบสำหรับธุรกิจ</h2><p>มัดจำคือครึ่งหนึ่งของราคาเริ่มต้น ลิงก์มัดจำใช้กับงานใหญ่เท่านั้น <a href="#job-size-title">ดูว่างานเล็กหรือใหญ่</a> ราคาสุดท้ายอยู่ในใบเสนอราคาก่อนเริ่มงานเสมอ หลังส่งมอบเลือกสมัครดูแลระบบได้ {formatThb(careThb)} ต่อเดือนทุกงานในกลุ่มนี้ ไม่บังคับ</p></div>
          <div className="pricing-grid">
            {buildOffers.map((offer) => (
              <article className="price-card" key={offer.id} aria-labelledby={`${offer.id}-name`}>
                <h3 id={`${offer.id}-name`}>{offer.thaiName}</h3>
                <p className="price-summary">{offer.summary}</p>
                <p className="price-main"><span>เริ่มต้น</span> {formatThb(offer.fromThb)}</p>
                <p className="price-range">สูงสุดราว {formatThb(offer.toThb)} ตามขอบเขต</p>
                <div className="price-actions"><BookCallLink />{demos[offer.id] && <a className="text-link" href={demos[offer.id][0]}>{demos[offer.id][1]}</a>}</div>
                <div className="price-later">
                  <p>ได้ใบเสนอราคางานใหญ่แล้ว: <a href={offer.depositUrl} rel="noopener">ชำระมัดจำ {formatThb(offer.depositThb)}</a></p>
                  <p>ส่งมอบงานแล้ว: <a href={offer.maintenanceUrl} rel="noopener">สมัครดูแลรายเดือน</a></p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <JobSize careThb={careThb} />

        <section className="pricing-section" aria-labelledby="seo-title">
          <div className="section-heading"><h2 id="seo-title">รายงาน SEO จากข้อมูลจริง</h2><p>ใช้ข้อมูลจาก Google Search Console ของคุณ ไม่การันตีอันดับหรือจำนวนคนเข้าเว็บ หลังชำระเงิน ส่งไฟล์ข้อมูลจาก Search Console มาให้เรา ระยะเวลาส่งงานนับจากวันที่ได้ข้อมูลครบ</p></div>
          <div className="pricing-grid pricing-grid-3">
            {seoPlans.map((plan) => (
              <article className="price-card" key={plan.id} aria-labelledby={`${plan.id}-name`}>
                <h3 id={`${plan.id}-name`}>{seoTitles[plan.id] ?? plan.name}</h3>
                <p className="price-range">{plan.monthly ? 'รายเดือน' : 'จ่ายครั้งเดียว'} · ชื่อบนหน้าชำระเงิน: <span lang="en">{plan.name}</span></p>
                <p className="price-summary">{seoDetails[plan.id] ?? plan.detail}</p>
                <p className="price-main">{formatThb(plan.thb)}{plan.monthly ? <span>/เดือน</span> : null}</p>
                <div className="price-actions"><BookCallLink /></div>
                <div className="price-later">
                  <p>พร้อมเริ่มเลย: <a href={plan.thbUrl} rel="noopener">ชำระเป็นเงินบาท</a></p>
                  <p>จ่ายจากต่างประเทศ: <a href={plan.usdUrl} rel="noopener" lang="en">Pay in USD (${plan.usd})</a></p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="pricing-section" aria-labelledby="steps-title">
          <div className="section-heading"><h2 id="steps-title">ขั้นตอนการจ้างงาน</h2><p>ทุกงานมีใบเสนอราคาที่ระบุขอบเขตและกำหนดส่งก่อนเริ่ม</p></div>
          <ol className="pseo-steps">
            {steps.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}
          </ol>
          <p className="pricing-note">การชำระเงินทำบนหน้าของ Stripe เว็บไซต์นี้ไม่เก็บข้อมูลบัตร ยอดที่จ่ายเท่ากับราคาที่แสดงบนหน้านี้ ไม่มีค่าธรรมเนียมเพิ่ม ดู <Link href="/terms">เงื่อนไขการให้บริการและการคืนเงิน</Link> ก่อนชำระ</p>
        </section>
      </main>
    </SiteShell>
  );
}
