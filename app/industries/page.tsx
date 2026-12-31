import Link from 'next/link';
import { SiteShell } from '@/components/site-shell';
import { pseoIndustries, pseoService } from '@/lib/pseo';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata('งานอัตโนมัติตามประเภทธุรกิจ', 'ตัวอย่างการเริ่มทำงานอัตโนมัติใน 6 ประเภทธุรกิจ พร้อมจุดที่ต้องให้คนตรวจ', '/industries');

export default function IndustriesPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page pseo-directory">
        <section className="hero" aria-labelledby="industries-title">
          <div><h1 id="industries-title">งานแบบเดียวกัน<br /><em>แต่ละธุรกิจไม่เหมือนกัน</em></h1><p className="lede">แต่ละหน้าเริ่มจากขั้นตอนงานและความเสี่ยงของธุรกิจนั้น</p></div>
          <aside className="hero-aside"><p className="eyebrow">บริการที่ใช้</p><strong>{pseoService.name}</strong><p>กำลังเตรียมเปิดให้บริการ เริ่มจากงานเดียวที่มีคนรับผิดชอบ และมีข้อมูลตัวอย่างที่ใช้ได้</p></aside>
        </section>
        <section className="pseo-directory-section" aria-labelledby="industry-list-title"><div className="section-heading"><h2 id="industry-list-title">เลือกประเภทธุรกิจ</h2><p>แต่ละหน้าบอกว่าเหมาะกับใคร เริ่มงานอย่างไร และจะได้อะไร</p></div><div className="pseo-directory-grid">{pseoIndustries.map((item) => <Link className="pseo-directory-card" key={item.slug} href={`/industries/${item.slug}/${item.serviceSlug}`}><div><h3>{item.title}</h3><p>{item.intent}</p></div><span aria-hidden="true">→</span></Link>)}</div></section>
      </main>
    </SiteShell>
  );
}
