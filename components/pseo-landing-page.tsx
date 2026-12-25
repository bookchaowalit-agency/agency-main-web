import Link from 'next/link';
import { getAgency, statusCopy } from '@/lib/agency-portfolio';
import { SiteShell } from '@/components/site-shell';
import { absoluteUrl, siteConfig } from '@/lib/site-config';

// The three directories a landing page can belong to.
const collections = {
  services: { name: 'บริการสำหรับองค์กร', path: '/services' },
  industries: { name: 'ตามประเภทธุรกิจ', path: '/industries' },
  solutions: { name: 'ตามปัญหา', path: '/solutions' },
} as const;

export type PseoLandingPageProps = {
  kind: keyof typeof collections;
  name: string;
  title: string;
  intent: string;
  buyer: string;
  context: string;
  workflow: string[];
  deliverables: string[];
  evidence: string[];
  agencySlug: string;
  canonicalPath: string;
  relatedLinks: Array<{ href: string; label: string }>;
};

export function PseoLandingPage({
  kind,
  name,
  title,
  intent,
  buyer,
  context,
  workflow,
  deliverables,
  evidence,
  agencySlug,
  canonicalPath,
  relatedLinks,
}: PseoLandingPageProps) {
  const status = statusCopy[getAgency(agencySlug)?.status ?? 'locked'];
  const collection = collections[kind];
  const canonical = siteConfig.publicUrl ? absoluteUrl(canonicalPath) : undefined;
  const structuredData = JSON.stringify([
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: title,
      description: context,
      serviceType: name,
      inLanguage: 'th',
      ...(canonical ? { url: canonical } : {}),
      provider: { '@type': 'Organization', name: 'Kinetik' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: collection.name, ...(siteConfig.publicUrl ? { item: absoluteUrl(collection.path) } : {}) },
        { '@type': 'ListItem', position: 2, name: title, ...(canonical ? { item: canonical } : {}) },
      ],
    },
  ]).replace(/</g, '\\u003c');

  return (
    <SiteShell>
      <main id="main-content" className="public-page pseo-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
        <div className="breadcrumb"><Link href={collection.path}>{collection.name}</Link><span>/</span><strong>{title}</strong></div>

        <section className="hero pseo-hero" aria-labelledby="pseo-title">
          <div>
            <p className="eyebrow">{status.label}</p>
            <h1 id="pseo-title">{title}</h1>
            <p className="lede">{context}</p>
            <div className="actions">
              <Link className="btn btn-line" href={`/agencies/${agencySlug}#engagement`}>ดูสายงานนี้</Link>
              <Link className="text-link" href="/services">ดูบริการทั้งหมด</Link>
            </div>
          </div>
          <aside className="hero-aside pseo-aside">
            <p className="eyebrow">เหมาะเมื่อ</p>
            <strong>{intent}</strong>
            <dl>
              <div><dt>เหมาะกับ</dt><dd>{buyer}</dd></div>
              <div><dt>สถานะ</dt><dd>{status.label}</dd></div>
            </dl>
          </aside>
        </section>

        <section className="pseo-section" aria-labelledby="workflow-title">
          <div className="section-heading"><h2 id="workflow-title">เริ่มจากงานเดียว</h2><p>ขอบเขตเล็กพอที่จะวัดผลและตรวจรับได้ ก่อนตัดสินใจขยายระบบ</p></div>
          <ol className="pseo-steps">{workflow.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}</ol>
        </section>

        <section className="pseo-grid" aria-label="สิ่งที่จะได้และข้อจำกัด">
          <article className="pseo-card pseo-card-dark"><h2>สิ่งที่จะได้</h2><ul>{deliverables.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article className="pseo-card"><h2>สิ่งที่เราพูดได้ตรง ๆ</h2><ul>{evidence.map((item) => <li key={item}>{item}</li>)}</ul></article>
        </section>

        <section className="pseo-readiness" aria-labelledby="readiness-title">
          <h2 id="readiness-title">{status.label}</h2>
          <p>{status.note} งานที่รับอยู่ตอนนี้ดูได้ที่<a href="/pricing/">หน้าราคา</a></p>
        </section>

        <section className="pseo-related" aria-labelledby="related-title">
          <div className="section-heading"><h2 id="related-title">หน้าใกล้เคียง</h2></div>
          <div className="pseo-related-grid">{relatedLinks.map((link) => <Link className="pseo-related-link" key={link.href} href={link.href}>{link.label}<span aria-hidden="true">→</span></Link>)}</div>
        </section>
      </main>
    </SiteShell>
  );
}
