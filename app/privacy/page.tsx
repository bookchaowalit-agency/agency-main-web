import { PublicHeader } from '@/components/public-header';
import { SiteFooter } from '@/components/site-footer';
import { CONTACT_EMAIL, mailtoFor } from '@/lib/offers';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata('นโยบายความเป็นส่วนตัว', 'ข้อมูลที่ Kinetik ได้รับเมื่อคุณใช้เว็บไซต์ ติดต่อ หรือชำระเงิน และสิทธิของคุณ', '/privacy');

// Owner review needed before launch: name the legal entity (data controller) here once decided.
// Facts below match the code: no forms or lead collection, payments on Stripe, browser error reports only when
// NEXT_PUBLIC_SENTRY_DSN is set (lib/sentry.ts).
const sections: { title: string; items: string[] }[] = [
  {
    title: 'ข้อมูลที่เราได้รับ',
    items: [
      'เว็บไซต์นี้ไม่มีแบบฟอร์ม ไม่ใช้คุกกี้โฆษณา และไม่เก็บข้อมูลติดต่อของผู้เข้าชม เว้นแต่คุณติดต่อเราเอง',
      'เมื่อคุณส่งอีเมลหรือทักแชต เราได้รับชื่อ ช่องทางติดต่อ และข้อความที่คุณส่งมา',
      'เมื่อชำระเงิน ข้อมูลบัตรและการชำระเงินอยู่กับ Stripe เราเห็นเฉพาะชื่อ อีเมล ยอดที่ชำระ และรหัสอ้างอิงช่องทาง (เช่น tv_qr หรือ vr_ ตามด้วยรหัสสุ่มของการเข้าชมครั้งนั้น) ที่เว็บแนบไปกับลิงก์ชำระเงินเพื่อรู้ว่าคำสั่งซื้อมาจากหน้าไหน รหัสนี้ถูกบันทึกคู่กับรายการชำระเงินนั้นใน Stripe จึงเชื่อมกับชื่อและอีเมลที่คุณกรอกตอนชำระได้',
      'รายงานข้อผิดพลาด: เมื่อเปิดใช้ หากหน้าเว็บเกิดข้อผิดพลาด เบราว์เซอร์ของผู้เข้าชมทุกคนจะส่งข้อมูลทางเทคนิค (ประเภทเบราว์เซอร์ ระบบปฏิบัติการ และรายละเอียดข้อผิดพลาด) ไปยัง Sentry ผู้ให้บริการตรวจจับข้อผิดพลาด ก่อนส่ง ระบบไม่แนบข้อมูลคำขอ (header คุกกี้) ข้อมูลผู้ใช้ และประวัติการคลิก และตัด query string ออกจาก URL ที่อยู่ในรายงาน แต่ข้อความของข้อผิดพลาดยังถูกส่งไปตามที่เกิดขึ้น นอกจากนี้ ระบบส่งสัญญาณเซสชันแบบไม่ระบุตัวตน (เริ่มเซสชันและมีข้อผิดพลาดหรือไม่) เพื่อวัดความเสถียรของเว็บ',
    ],
  },
  {
    title: 'เราใช้ข้อมูลอย่างไร',
    items: [
      'ข้อมูลติดต่อและการชำระเงิน: ใช้ตอบคำถาม ทำใบเสนอราคา ส่งมอบงาน และออกใบเสร็จเท่านั้น',
      'รหัสอ้างอิงช่องทาง: ใช้นับว่ายอดขายมาจากช่องทางไหน (เว็บ แอป ทีวี VR ฯลฯ) เพื่อปรับปรุงช่องทางขาย ไม่ใช้ติดตามคุณข้ามเว็บไซต์',
      'รายงานข้อผิดพลาด: ใช้หาและแก้ปัญหาของเว็บไซต์เท่านั้น',
      'ไม่ขายหรือส่งต่อข้อมูลให้บุคคลอื่นเพื่อการตลาด',
      'เก็บไว้เท่าที่จำเป็นต่องานและตามที่กฎหมายบัญชีและภาษีกำหนด',
      'รายงานข้อผิดพลาดถูกลบอัตโนมัติตามระยะเก็บข้อมูลของบัญชี Sentry (ไม่เกิน 90 วัน)',
    ],
  },
  {
    title: 'สิทธิของคุณ',
    items: [
      'ขอดู แก้ไข หรือลบข้อมูลของคุณ และขอให้หยุดติดต่อได้ทุกเมื่อ ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล',
      'ส่งคำขอทางอีเมล เราตอบภายใน 30 วัน',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="site-shell">
      <PublicHeader />
      <main id="main-content" className="public-page terms-page">
        <section className="detail-hero" aria-labelledby="privacy-title">
          <p className="eyebrow">PRIVACY</p>
          <h1 id="privacy-title">นโยบายความเป็นส่วนตัว</h1>
          <p className="lede">ใช้กับเว็บไซต์และบริการของ Kinetik · ปรับปรุงล่าสุด 30 พฤศจิกายน 2569</p>
        </section>
        {sections.map((section) => (
          <section className="terms-section" key={section.title} aria-label={section.title}>
            <h2>{section.title}</h2>
            <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        ))}
        <section className="terms-section" aria-label="ติดต่อ">
          <h2>ผู้ควบคุมข้อมูลและการติดต่อ</h2>
          <p>เว็บไซต์นี้ดำเนินการโดยบุคคลธรรมดาในประเทศไทย ซึ่งเป็นผู้ควบคุมข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ขอดู แก้ไข ลบ หรือคัดค้านการใช้ข้อมูลของคุณได้ทางอีเมล <a href={mailtoFor('คำขอเรื่องข้อมูลส่วนบุคคล')}>{CONTACT_EMAIL}</a> เราตอบภายใน 30 วัน</p>
        </section>
        <SiteFooter label="privacy" />
      </main>
    </div>
  );
}
