import { formatThb } from '@/lib/offers';

// Where a small job ends and a job on this page starts. The owner's own service page sells the small ones at lower
// prices; without this section the two price lists look like the same work at two prices. No small-job price or link
// here on purpose: this brand does not link to personal sites (app/about/page.tsx).
export const jobSizes: readonly { id: string; name: string; small: string; large: string }[] = [
  {
    id: 'bot',
    name: 'แชตบอท',
    small: 'ตอบคำถามที่เตรียมไว้อย่างเดียว ถ้าตอบไม่ได้ก็ส่งต่อให้คน',
    large: 'รับออเดอร์ เก็บข้อมูลลูกค้า หรือต่อกับชีตและระบบของร้าน',
  },
  {
    id: 'website',
    name: 'เว็บไซต์',
    small: 'เว็บให้ข้อมูล มีปุ่มติดต่อหรือฟอร์ม ไม่มีระบบข้างหลัง',
    large: 'เว็บที่ทำงานต่อให้ เช่น มีสมาชิก รับเงิน หรือส่งข้อมูลเข้างานหลังบ้าน',
  },
  {
    id: 'automation',
    name: 'งานอัตโนมัติ',
    small: 'งานซ้ำงานเดียว ไม่กี่ขั้นตอน ผลออกมาในชีตหรือแอปที่ร้านใช้อยู่แล้ว',
    large: 'หลายงานหรือหลายฝ่ายต่อกันเป็นระบบเดียว หรือมีหน้าจอใหม่ให้ร้านใช้',
  },
];

export function JobSize({ careThb }: { careThb: number }) {
  return (
    <section className="pricing-section" aria-labelledby="job-size-title">
      <div className="section-heading"><h2 id="job-size-title">งานเล็กหรืองานใหญ่ ดูตรงไหน</h2><p>ราคางานระบบข้างบนเป็นของงานใหญ่ แต่ละงานแบ่งกันตามนี้</p></div>
      <div className="pricing-grid pricing-grid-3">
        {jobSizes.map((job) => (
          <div className="price-card" key={job.id}>
            <h3>{job.name}</h3>
            <p className="price-summary"><strong>งานเล็ก:</strong> {job.small}</p>
            <p className="price-summary"><strong>งานใหญ่:</strong> {job.large}</p>
          </div>
        ))}
      </div>
      <p className="pricing-note">ระบบจองคิวและแดชบอร์ดยอดขายเป็นงานใหญ่ทุกงาน เพราะมีหน้าจอใหม่ให้ร้านใช้ทุกวัน ถ้าเป็นงานเล็ก คุยกับเราก่อน เราเสนอราคาและมัดจำแยกให้ ไม่ใช้ลิงก์มัดจำข้างบน ส่วนค่าดูแล {formatThb(careThb)} ต่อเดือนใช้กับงานใหญ่ งานเล็กตกลงค่าดูแลแยกกัน</p>
    </section>
  );
}
