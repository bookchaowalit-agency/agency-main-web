import Link from 'next/link';
import { SiteShell } from '@/components/site-shell';
import { pseoProblems, pseoService } from '@/lib/pseo';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata('งานอัตโนมัติตามปัญหา', 'ปัญหางานซ้ำ 6 แบบที่เริ่มแก้ด้วยงานอัตโนมัติได้ โดยยังมีคนตรวจ', '/solutions');

export default function SolutionsPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page pseo-directory">
        <section className="hero" aria-labelledby="solutions-title">
          <div><h1 id="solutions-title">เริ่มจากปัญหา<br /><em>ที่ทีมเจอทุกสัปดาห์</em></h1><p className="lede">หน้าเหล่านี้บอกว่าควรเริ่มตรงไหนก่อนพูดถึงเทคโนโลยี และจุดไหนต้องให้คนตรวจตั้งแต่ต้น</p></div>
          <aside className="hero-aside"><p className="eyebrow">บริการที่ใช้</p><strong>{pseoService.name}</strong><p>กำลังเตรียมเปิดให้บริการ เริ่มจากปัญหาที่มีคนรับผิดชอบ และตกลงกันได้ว่าแบบไหนคือเสร็จ</p></aside>
        </section>
        <section className="pseo-directory-section" aria-labelledby="problem-list-title"><div className="section-heading"><h2 id="problem-list-title">เลือกปัญหา</h2><p>แต่ละหน้าบอกว่าเหมาะกับใคร เริ่มงานอย่างไร และจะได้อะไร</p></div><div className="pseo-directory-grid">{pseoProblems.map((item) => <Link className="pseo-directory-card" key={item.slug} href={`/solutions/${item.slug}/${item.serviceSlug}`}><div><h3>{item.title}</h3><p>{item.intent}</p></div><span aria-hidden="true">→</span></Link>)}</div></section>
      </main>
    </SiteShell>
  );
}
