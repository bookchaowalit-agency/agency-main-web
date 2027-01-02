import Link from 'next/link';
import { SiteShell } from '@/components/site-shell';
import { agencies, sharedCore, statusCopy } from '@/lib/agency-portfolio';
import { pageMetadata } from '@/lib/site-config';

export const metadata = pageMetadata('สายงานที่วางแผนไว้', 'สายงานเฉพาะทาง 14 สายที่ Kinetik วางแผนไว้ พร้อมสถานะของแต่ละสาย ส่วนใหญ่ยังไม่เปิดรับงาน', '/agencies');

export default function AgenciesPage() {
  return (
    <SiteShell>
      <main id="main-content" className="public-page agency-page agency-directory">
        <section className="hero" aria-labelledby="agency-title">
          <div>
            <h1 id="agency-title">สายงานเฉพาะทาง<br /><em>ที่วางแผนไว้</em></h1>
            <p className="lede">แต่ละสายดูแลลูกค้าคนละกลุ่ม แต่ใช้ความรู้และเครื่องมือชุดเดียวกัน ป้ายบนการ์ดบอกว่าสายไหนอยู่ขั้นไหน</p>
            <div className="actions"><a className="btn btn-line" href="#verticals">ดูรายชื่อทั้ง 14 สายงาน</a></div>
          </div>
          <aside className="hero-aside"><strong>14</strong><p>สายงานในแผน<br />ไม่ใช่ 14 ธุรกิจที่เปิดพร้อมกัน</p><p>งานที่รับอยู่ตอนนี้ ดูได้ที่<a href="/pricing/">หน้าราคา</a></p></aside>
        </section>

        <section id="verticals" className="section" aria-labelledby="verticals-title">
          <div className="section-heading"><h2 id="verticals-title">ทุกสายงาน</h2><p>แต่ละหน้าบอกว่าช่วยเรื่องอะไร เริ่มจากงานแบบไหน และเปิดรับงานหรือยัง</p></div>
          <div className="agency-grid">
            {agencies.map((agency) => (
              <Link className="agency-card" href={`/agencies/${agency.slug}`} key={agency.slug}>
                <div className="card-top"><span className={`status status-${agency.status}`}>{statusCopy[agency.status].label}</span></div>
                <div><h3>{agency.name}</h3><p className="card-thai">{agency.thaiName}</p><p className="card-copy">{agency.promise}</p></div>
                <div className="card-footer"><span>{agency.buyer}</span><span aria-hidden="true">→</span></div>
              </Link>
            ))}
          </div>
        </section>

        <section id="shared-core" className="section core-section" aria-labelledby="shared-core-title">
          <div className="section-heading"><h2 id="shared-core-title">งานหลังบ้านที่ใช้ร่วมกัน</h2><p>ทุกสายงานใช้คน ความรู้ และเครื่องมือชุดเดียวกัน</p></div>
          <div className="core-grid">{sharedCore.map((core) => <article className="core-card" key={core.name}><h3>{core.thaiName}</h3><small lang="en">{core.items}</small></article>)}</div>
        </section>

        {/* The only link from this site to the owner's main portfolio. */}
        <p className="end-link"><a href="https://bookchaowalit.com/">กลับพอร์ตหลัก bookchaowalit.com</a></p>
      </main>
    </SiteShell>
  );
}
