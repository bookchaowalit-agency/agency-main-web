import { BookingDemo } from '@/components/demos/booking-demo';
import { DemoNext } from '@/components/demos/demo-next';
import { SiteShell } from '@/components/site-shell';
import { pageMetadata } from '@/lib/site-config';
import '../demos.css';

export const metadata = pageMetadata(
  'ลองจองคิวร้านทำผม',
  'เลือกบริการ วัน และเวลากับร้านทำผมสมมติ เวลาที่มีคนจองแล้วกดไม่ได้ จองเสร็จเห็นข้อความที่ลูกค้าได้ใน LINE และคิวขึ้นในตารางร้าน',
  '/demos/booking',
);

const differences = [
  ['ลูกค้าจองจาก', 'หน้าเว็บนี้', 'LINE ของร้าน'],
  ['บริการและเวลา', 'ของร้านสมมติ มีเก้าอี้เดียว', 'บริการ เวลาเปิดปิด และจำนวนช่างของร้านคุณ'],
  ['ข้อความยืนยันและเตือน', 'แสดงให้ดู ไม่ได้ส่งจริง', 'ส่งเข้า LINE ของลูกค้า'],
  ['ตารางคิว', 'หายเมื่อปิดหน้า', 'ร้านเปิดดูคิวทั้งหมดได้ที่เดียว'],
] as const;

export default function BookingDemoPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page demo-page">
        <BookingDemo>
          <h1>ลองจองคิว<span className="keep">ร้านทำผม</span></h1>
          <p className="lede">เลือกบริการ วัน และเวลาแบบที่ลูกค้าทำ แล้วดูคิวขึ้นในตารางของร้าน</p>
          <p className="demo-label"><b>ตัวอย่าง ข้อมูลสมมติ</b> ทุกอย่างอยู่ในหน้านี้ ไม่มีการจองจริง ไม่ส่งและไม่เก็บข้อมูล</p>
        </BookingDemo>
        <DemoNext offerId="appointment-booking-line-v1" path="/demos/booking/" differences={differences} />
      </main>
    </SiteShell>
  );
}
