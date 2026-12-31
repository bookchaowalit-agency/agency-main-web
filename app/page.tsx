import type { CSSProperties } from 'react';
import Image from 'next/image';
import { kinetikSceneMarkup } from '@/components/kinetik/scene-markup';
import { BookCallLink, BookCallNote } from '@/components/book-call';
import { KinetikFooter, KinetikHeader } from '@/components/kinetik/chrome';
import { MotionToggle } from '@/components/kinetik/motion-toggle';
import { PointerParallax } from '@/components/pointer-parallax';
import { CONTACT_EMAIL, buildOffers, formatThb } from '@/lib/offers';
import { agencies } from '@/lib/agency-portfolio';
import { intakeLinks } from '@/lib/intake';
import { MAKER_SITE_URL, makerIntro, makerWaysShort } from '@/lib/maker';
import { Bot, Headset, MessageCircle, Receipt, Reply, ShoppingCart, Users, Zap } from '@lucide/icons';
import { siLine } from 'simple-icons';
import { FlowDiagram, type FlowSpec } from '@bookchaowalit/ui-flow-diagram';
import '@bookchaowalit/ui-flow-diagram/styles.css';
import './kinetik.css';

// Kinetik brand home: approved design "Kinetik-Home" on the brand canvas (2026-11-30).
// Prices come from lib/offers.ts (the live Stripe Payment Links live on /pricing/).

const services = [
  { num: '01', title: 'แชตบอท LINE OA', copy: 'ตอบคำถามซ้ำ รับออเดอร์ ส่งต่อคนเมื่อจำเป็น', tone: '', demo: ['/demos/chat/', 'ลองคุยกับบอท'] },
  { num: '02', title: 'ระบบจองคิว', copy: 'ลูกค้าจองเอง ร้านเห็นคิวที่เดียว เตือนก่อนนัด', tone: 'dark', demo: ['/demos/booking/', 'ลองจองคิว'] },
  { num: '03', title: 'แดชบอร์ดยอดขาย', copy: 'ทุกช่องทางในหน้าเดียว สรุปเข้า LINE ทุกเช้า', tone: 'orange', demo: ['/demos/sales-summary/', 'ลองสรุปยอดขาย'] },
  { num: '04', title: 'เว็บไซต์ + อัตโนมัติ', copy: 'เร็วบนมือถือ ค้นเจอบน Google ต่อกับงานหลังบ้าน', tone: '', demo: null },
  { num: '05', title: 'งานอัตโนมัติเฉพาะธุรกิจ', copy: 'ใบเสนอราคา รายงาน หรือเชื่อมหลายระบบ', tone: 'dark', demo: null },
] as const;

// The three demos; pictures are their own screens at phone width (390x487 at 2x), taken after the change that is shown.
// \u2060 keeps ช่องทาง on one line.
const demos = [
  { href: '/demos/chat/', image: '/demos/chat-preview.jpg', title: 'คุยกับแชตบอทร้านเสื้อ', copy: 'ถามสี ไซซ์ ค่าส่ง สั่งของ แล้วดูออเดอร์ขึ้นที่ฝั่งร้าน', alt: 'หน้าแชตตัวอย่าง บอทสรุปออเดอร์เสื้อยืดให้ลูกค้ายืนยัน' },
  { href: '/demos/booking/', image: '/demos/booking-preview.jpg', title: 'จองคิวร้านทำผม', copy: 'เลือกบริการ วัน เวลา แล้วดูคิวขึ้นในตารางร้าน', alt: 'หน้าจองคิวตัวอย่าง เลือกวันและเวลา เวลาที่จองแล้วกดไม่ได้' },
  { href: '/demos/sales-summary/', image: '/demos/sales-summary-preview.jpg', title: 'สรุปยอดขายสองช่อง\u2060ทาง', copy: 'รวมยอดหน้าร้านกับออนไลน์ แล้วดูข้อความสรุปสำหรับ LINE', alt: 'รายงานตัวอย่าง แสดงยอดสุทธิและยอดแยกตามช่องทาง' },
] as const;

// How the LINE OA chatbot handles one message; wording follows the service card above.
const chatbotFlow: FlowSpec = {
  nodes: [
    { id: 'customer', name: 'ลูกค้า', col: 0, row: 1, icon: Users },
    { id: 'line', name: 'LINE OA', col: 1, row: 1, icon: siLine.path, iconColor: `#${siLine.hex}` },
    { id: 'bot', name: 'แชตบอท', col: 2, row: 1, icon: Bot, shape: 'decision' },
    { id: 'answer', name: 'ตอบทันที', col: 3, row: 0, icon: Zap },
    { id: 'order', name: 'รับออเดอร์', col: 3, row: 1, icon: ShoppingCart },
    { id: 'staff', name: 'ทีมของคุณ', col: 3, row: 2, icon: Headset },
  ],
  steps: [
    { edges: [['customer', 'line']], text: 'ลูกค้าทักเข้า LINE OA ของร้าน เวลาไหนก็ได้', carry: { icon: MessageCircle } },
    { edges: [['line', 'bot']], text: 'แชตบอทอ่านข้อความ แล้วดูว่าเป็นเรื่องอะไร', carry: { icon: MessageCircle } },
    { edges: [['bot', 'answer']], text: 'คำถามซ้ำ ๆ เช่น ราคา สี เวลาเปิด บอทตอบเองทันที', carry: { icon: Reply } },
    { edges: [['bot', 'order']], text: 'ลูกค้าจะสั่งของ บอทรับออเดอร์ให้ครบในแชต', carry: { icon: Receipt } },
    { edges: [['bot', 'staff']], text: 'เรื่องที่ต้องใช้คน บอทส่งต่อให้ทีมของคุณ', carry: { icon: Headset } },
  ],
  // Words on the three lines out of the chatbot, near their arrowheads
  edgeLabels: [
    { from: 'bot', to: 'answer', text: 'คำถามซ้ำ' },
    { from: 'bot', to: 'order', text: 'สั่งซื้อ' },
    { from: 'bot', to: 'staff', text: 'ส่งต่อคน' },
  ],
  // What the bot handles by itself, without your team
  groups: [{ label: 'บอททำเอง', nodes: ['bot', 'answer', 'order'] }],
};

const marquee = ['แชตบอท LINE OA', 'ระบบจองคิว', 'เว็บไซต์ธุรกิจ', 'แดชบอร์ดยอดขาย', 'งานอัตโนมัติเฉพาะธุรกิจ'];

function ServiceArt({ index }: Readonly<{ index: number }>) {
  if (index === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-hidden="true">
        <span className="bub">มีสีอื่นไหมคะ</span>
        <span className="bub me">มี 3 สีค่ะ ส่งรูปให้นะคะ</span>
        <span className="bub">เอาสีดำ 1 ตัวค่ะ</span>
      </div>
    );
  }
  if (index === 1) {
    const on = new Set([1, 6, 12]);
    return <div className="cal" aria-hidden="true">{Array.from({ length: 15 }, (_, i) => <i key={i} className={on.has(i) ? 'on' : undefined} />)}</div>;
  }
  if (index === 2) {
    return <div className="bars" aria-hidden="true">{[40, 65, 50, 85, 100].map((h) => <i key={h} style={{ height: `${h}%` }} />)}</div>;
  }
  const steps = index === 3 ? ['เว็บ', 'ฟอร์ม', 'ทีม'] : ['เอกสาร', 'ระบบ', 'รายงาน'];
  return (
    <div className="flow" aria-hidden="true">
      <b>{steps[0]}</b><em /><b>{steps[1]}</b><em /><b>{steps[2]}</b>
    </div>
  );
}

const steps = [
  { n: '01', title: 'คุยฟรี 20 นาที', copy: 'นัดทาง LINE เล่างานที่กินเวลาทีมที่สุด เราบอกว่าควรเริ่มจากระบบไหน และไม่ควรทำอะไร', style: { background: '#121212', color: '#f3f2ee' }, num: { color: '#ff6b2c' }, muted: '#b8b6ae' },
  { n: '02', title: 'ตกลงขอบเขต + มัดจำ', copy: 'ราคาเป็นลายลักษณ์อักษร มัดจำงานใหญ่ 50% ของราคาเริ่มต้น จ่ายผ่าน Stripe ได้ใบเสร็จทันที งานเล็กจ่ายตามใบเสนอราคา', style: { background: '#ff6b2c', top: 48 }, num: {}, muted: '#121212' },
  { n: '03', title: 'ส่งมอบ + ดูแล', copy: 'ทดสอบกับงานจริงก่อนส่งมอบ หลังส่งมอบเลือกสมัครดูแลรายเดือนได้ ไม่บังคับ', style: { background: '#fff', top: 72 }, num: { WebkitTextStroke: '2px #121212', color: 'transparent' }, muted: '#3f3e3a' },
] as const;

const careThb = buildOffers[0].maintenanceThb;

// Only the verticals that take a brief today (lib/intake.ts); the other ones are not listed on the home page.
const openAgencies = agencies.filter(({ slug }) => intakeLinks(slug).length > 0);

const shortNames: Record<string, string> = {
  'line-chatbot-sme-v1': 'แชตบอท LINE OA',
  'appointment-booking-line-v1': 'ระบบจองคิว',
  'business-website-v1': 'เว็บไซต์ + อัตโนมัติ',
  'sales-dashboard-line-v1': 'แดชบอร์ดยอดขาย',
  'custom-automation-v1': 'อัตโนมัติเฉพาะธุรกิจ',
};

// Short form only when it is exact (e.g. 20000 -> 20k); otherwise the full figure, so it always matches /pricing/.
const kOrFull = (n: number) => (n % 1000 === 0 ? `${n / 1000}k` : n.toLocaleString('en-US'));

export default function HomePage() {
  const lowest = Math.min(...buildOffers.map((offer) => offer.fromThb));
  return (
    <div className="k">
      <KinetikHeader />
      <main id="main-content">
        <section id="top" className="wrap hero">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26, position: 'relative', zIndex: 1 }}>
            <p style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>ทำระบบให้ธุรกิจไทย · กรุงเทพฯ</p>
            <h1>
              ให้ระบบ<br />
              <span className="sr-only">ตอบแชต จองคิว สรุปยอด และทำเอกสาร</span>
              <span className="slot" aria-hidden="true">
                <span><b>ตอบแชต</b><b>จองคิว</b><b>สรุปยอด</b><b>ทำเอกสาร</b><b>ตอบแชต</b></span>
              </span>
              <br />แทนทีมคุณ
            </h1>
            <p style={{ margin: 0, fontSize: 'clamp(17px,1.6cqi,21px)', color: '#3f3e3a', maxWidth: 520 }}>แชตบอท LINE ระบบจองคิว เว็บไซต์ และงานอัตโนมัติสำหรับธุรกิจไทย บอกราคาก่อนเริ่ม จ่ายมัดจำออนไลน์ ได้ระบบที่ทีมใช้จริง</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <BookCallLink />
              <a href="/pricing/" className="btn btn-line">ดูราคา</a>
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('ขอนัดคุยฟรี 20 นาที')}`} className="mono" style={{ fontSize: 15, padding: '12px 4px' }}>หรือส่งอีเมล →</a>
            </div>
            <BookCallNote />
            <p className="mono" style={{ margin: 0, fontSize: 14, color: '#57564f' }}>เริ่ม {formatThb(lowest)} · มัดจำ 50% ของราคาเริ่มต้น · ดูแลรายเดือน {formatThb(careThb)} (ไม่บังคับ)</p>
            <PointerParallax root=".k" />
          </div>
          <div className="stage-wrap">
            {/* Static, build-time SVG layers (no user input): parallax on scroll + idle drift. */}
            <div className="stage" aria-hidden="true" dangerouslySetInnerHTML={{ __html: kinetikSceneMarkup }} />
            <MotionToggle />
          </div>
        </section>

        <div className="marquee-clip" aria-hidden="true">
          <div className="marquee">
            <div>{[...marquee, ...marquee].map((item, i) => <span key={`${item}-${i}`}>{item}</span>)}</div>
          </div>
        </div>

        <section id="work" className="wrap sec sec-work" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', gap: 16 }}>
            <h2>ห้าระบบ<br />ที่เราทำ</h2>
            <div style={{ display: 'grid', gap: 12, maxWidth: 380, justifyItems: 'start' }}>
              <p style={{ margin: 0, color: '#3f3e3a' }}>เลือกหนึ่งอย่างที่กินเวลาทีมมากที่สุด เริ่มจากตรงนั้น แล้วค่อยต่อยอด</p>
              <a href="#work-demo" className="btn btn-line">ลองใช้เดโม 3 ตัว</a>
            </div>
          </div>
          <div className="bento">
            {services.map((service, i) => (
              <article className={`card ${service.tone}`} key={service.title}>
                <span className="num" style={service.tone === 'dark' ? { color: '#ff6b2c' } : undefined}>{service.num}</span>
                <ServiceArt index={i} />
                <div>
                  <h3>{service.title}</h3><p>{service.copy}</p>
                  {service.demo && <a className="card-try" href={service.demo[0]}>{service.demo[1]}</a>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="flow" className="wrap sec" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', gap: 16 }}>
            <h2>แชตบอท<br />ทำงานยังไง</h2>
            <p style={{ margin: 0, color: '#3f3e3a', maxWidth: 380 }}>ข้อความหนึ่งข้อความ เดินทางผ่านระบบแบบนี้</p>
          </div>
          <FlowDiagram spec={chatbotFlow} ariaLabel="ลูกค้าทักเข้า LINE OA แชตบอทอ่านข้อความ แล้วตอบเอง รับออเดอร์ หรือส่งต่อให้ทีม" />
        </section>

        <section id="work-demo" className="wrap demo-feature" aria-labelledby="demo-title">
          <div className="demo-copy">
            <h2 id="demo-title">ลองใช้ก่อน<br />ค่อยคุยกัน</h2>
            <p>กดเล่นได้จริงบนมือถือ ไม่ต้องสมัคร ร้านและตัวเลขในเดโมเป็นข้อมูลสมมติ</p>
          </div>
          <ul className="demo-trio">
            {demos.map((demo) => (
              <li key={demo.href}>
                <Image src={demo.image} width={780} height={975} alt={demo.alt} unoptimized />
                <h3><a href={demo.href}>{demo.title}</a></h3>
                <p>{demo.copy}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="wrap sec">
          <h2 style={{ marginBottom: 16 }}>สามขั้น จบ</h2>
          {/* Step 01 links sit outside the sticky stack so later cards never cover a focused link. */}
          <p style={{ margin: '0 0 32px', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
            <BookCallLink />
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('ขอนัดคุยฟรี 20 นาที')}`} className="mono" style={{ fontSize: 15, padding: '12px 4px' }}>หรือส่งอีเมล →</a>
          </p>
          <div>
            {steps.map((step) => (
              <div className="step" style={step.style as CSSProperties} key={step.n}>
                <span className="big" style={step.num as CSSProperties}>{step.n}</span>
                <div>
                  <h3 style={{ margin: '0 0 8px', fontSize: 30 }}>{step.title}</h3>
                  <p style={{ margin: 0, fontSize: 18, color: step.muted }}>{step.copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="who" className="wrap sec who">
          <h2>ใครทำงานนี้</h2>
          <div className="who-copy">
            <p className="who-lead">{makerIntro}</p>
            <ul>{makerWaysShort.map((way) => <li key={way}>{way}</li>)}</ul>
            <a href="/about/" className="btn btn-line">อ่านต่อว่าทำงานแบบไหน</a>
          </div>
        </section>

        <section id="pricing" className="wrap sec sec-price" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', gap: 16 }}>
            <h2>ราคาเปิดเผย</h2>
            <p style={{ margin: 0, color: '#3f3e3a', maxWidth: 420 }}>ราคาสุดท้ายตามขอบเขต ตกลงก่อนเริ่ม มัดจำเป็นยอดคงที่ 50% ของราคาเริ่มต้น จ่ายผ่าน Stripe</p>
          </div>
          <div className="price">
            {buildOffers.map((offer, i) => {
              const last = i === buildOffers.length - 1;
              return (
                <a className="pc" href="/pricing/" key={offer.id} style={{ textDecoration: 'none', ...(last ? { background: '#121212', color: '#f3f2ee' } : {}) }}>
                  <span>{shortNames[offer.id] ?? offer.thaiName}</span>
                  <strong style={last ? { color: '#ff6b2c' } : undefined}>{`฿${kOrFull(offer.fromThb)}–${kOrFull(offer.toThb)}`}</strong>
                  <span style={{ fontSize: 14, color: last ? '#b8b6ae' : '#57564f' }}>มัดจำ {formatThb(offer.depositThb)}</span>
                </a>
              );
            })}
          </div>
        </section>

        <section id="start" style={{ background: '#ff6b2c' }}>
          <div className="wrap sec-start" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 40 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 760 }}>
              <h2 style={{ fontSize: 'clamp(40px,6cqi,84px)' }}>งานไหนที่อยากให้หายไปจากตารางพรุ่งนี้?</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                <BookCallLink />
                <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('ขอนัดคุยฟรี 20 นาที')}`} className="mono" style={{ fontSize: 15, padding: '12px 4px' }}>หรือส่งอีเมล →</a>
                <a href="/pricing/" className="mono" style={{ fontSize: 15, padding: '12px 4px' }}>ดูราคาทุกงาน →</a>
              </div>
              <BookCallNote />
            </div>
            <div className="badge" aria-hidden="true">
              <svg viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="79" fill="#121212" />
                <circle cx="80" cy="80" r="62" fill="none" stroke="#f3f2ee" strokeWidth="2" strokeDasharray="3 9" strokeLinecap="round" />
              </svg>
              <span>→</span>
            </div>
          </div>
        </section>

        {/* Home page only: the shared footer carries no links to other sites (docs/pseo-indexing-and-links-plan.md). */}
        <section id="more" className="wrap sec sec-work who" aria-labelledby="more-title">
          <h2 id="more-title">ส่งโจทย์<br />สายงานอื่น</h2>
          <div className="who-copy">
            <ul className="more-list">
              {openAgencies.map(({ slug, name }) => (
                <li key={slug}>
                  <strong>{name}</strong>
                  <div className="more-links">{intakeLinks(slug).map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}</div>
                </li>
              ))}
            </ul>
            <a href={MAKER_SITE_URL} className="btn btn-line">เว็บของบุ๊ค คนทำ Kinetik</a>
          </div>
        </section>
      </main>
      <KinetikFooter />
    </div>
  );
}
