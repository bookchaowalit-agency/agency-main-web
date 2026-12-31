import { ChatDemo } from '@/components/demos/chat-demo';
import { DemoNext } from '@/components/demos/demo-next';
import { SiteShell } from '@/components/site-shell';
import { pageMetadata } from '@/lib/site-config';
import '../demos.css';

export const metadata = pageMetadata(
  'ลองคุยกับแชตบอทร้านค้า',
  'กดถามหรือพิมพ์เองกับแชตบอทของร้านเสื้อสมมติ ถามสี ไซซ์ ค่าส่ง สั่งของ แล้วดูว่าออเดอร์ไปขึ้นที่ฝั่งร้านยังไง ลองได้เลย ไม่ต้องสมัคร',
  '/demos/chat',
);

const differences = [
  ['ลูกค้าทักทาง', 'หน้าเว็บนี้', 'LINE OA ของร้าน'],
  ['คำตอบ', 'ของร้านสมมติ มีสินค้า 3 แบบ', 'สินค้า ราคา และคำตอบของร้านคุณ'],
  ['เรื่องที่บอทไม่รู้', 'ขึ้นว่ารอคนตอบ', 'ส่งต่อให้พนักงานของร้าน'],
  ['ออเดอร์', 'หายเมื่อปิดหน้า', 'ลงในที่ที่ร้านใช้อยู่ ตามที่ตกลงกันในใบเสนอราคา'],
] as const;

export default function ChatDemoPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page demo-page">
        <ChatDemo>
          <h1>ลองคุยกับ<span className="keep">แชตบอท</span></h1>
          <p className="lede">สมมติว่าคุณเป็นลูกค้าร้านเสื้อ กดคำถามหรือพิมพ์เอง แล้วดูว่าร้านเห็นอะไร</p>
          <p className="demo-label"><b>ตัวอย่าง ข้อมูลสมมติ</b> บอทตอบตามคำตอบที่ร้านเตรียมไว้ ไม่ใช้ AI ข้อความที่พิมพ์ไม่ถูกส่งหรือเก็บ</p>
        </ChatDemo>
        <DemoNext offerId="line-chatbot-sme-v1" path="/demos/chat/" differences={differences} />
      </main>
    </SiteShell>
  );
}
