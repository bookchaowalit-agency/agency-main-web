import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import AgenciesPage from '@/app/agencies/page';
import AgencyPage, { generateStaticParams as agencyParams } from '@/app/agencies/[slug]/page';
import ServicesPage from '@/app/services/page';
import ServicePage, { generateStaticParams as serviceParams } from '@/app/services/[slug]/page';
import IndustriesPage from '@/app/industries/page';
import IndustryServicePage, { generateStaticParams as industryParams } from '@/app/industries/[industry]/[service]/page';
import SolutionsPage from '@/app/solutions/page';
import ProblemServicePage, { generateStaticParams as problemParams } from '@/app/solutions/[problem]/[service]/page';
import NotFound from '@/app/not-found';
import PricingPage from '@/app/pricing/page';
import { agencies, statusCopy } from '@/lib/agency-portfolio';
import { agencyPseoServices } from '@/lib/agency-pseo';

const esc = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

describe('portfolio pages', () => {
  it('home is the Kinetik brand page: no form, links pricing, its services, terms and privacy', () => {
    const html = renderToString(<HomePage />);
    expect(html).toContain('Kinetik');
    for (const href of ['/pricing/', '/#work', '/terms', '/privacy']) expect(html).toContain(`href="${href}"`);
    expect(html).not.toMatch(/<form/);
  });

  it('home stays a standalone brand: one small link to the agency directory, no other brand or personal-site links', () => {
    const html = renderToString(<HomePage />);
    expect(html).not.toMatch(/Solo Empire|bookchaowalit\.com/);
    expect(html.match(/<a [^>]*href="\/agencies[^>]*>[^<]*<\/a>/g)).toEqual(['<a href="/agencies">ดูพอร์ตเอเจนซีทั้ง 14 สาขา</a>']);
    // At the end of the page: after the last section, before the footer.
    expect(html).toMatch(/<\/section><p class="wrap end-link"><a href="\/agencies">[^<]*<\/a><\/p><\/main><footer/);
    // Every live offer shows its price range on the home page.
    expect(html).toContain('฿20k–50k');
    expect(html).toContain('฿50k–200k');
  });

  it('connects the sales dashboard offer to a synthetic demo from home and pricing', () => {
    const path = '/demos/sales-summary/';
    const offer = '/pricing/#sales-dashboard-line-v1-name';
    const home = renderToString(<HomePage />);
    const pricing = renderToString(<PricingPage />);
    const demo = readFileSync(new URL('../public/demos/sales-summary/index.html', import.meta.url), 'utf8');

    expect(home).toContain('href="/#work-demo"');
    expect(home).toContain('id="work-demo"');
    expect(home).toContain(`href="${path}"`);
    expect(pricing).toContain(`href="${path}"`);
    expect(pricing).toContain('id="sales-dashboard-line-v1-name"');
    expect(demo).toContain(`href="${offer}"`);
    expect(demo).toContain('href="/#work-demo"');
    expect(demo).toContain('ตัวอย่าง ข้อมูลสมมติ');
    expect(demo).toContain('content="noindex,nofollow"');
  });

  it('home lets visitors pause looping motion from a labelled control on the visual, and says monthly care is optional', () => {
    const html = renderToString(<HomePage />);
    // Icon button placed after the hero visual (outside its aria-hidden box), named for screen readers.
    expect(html).toMatch(/<\/div><button type="button" class="motion-toggle" aria-label="หยุดภาพเคลื่อนไหว"/);
    expect(html).toContain('class="stage-wrap"');
    // The label names the action (pause or play), so the button must not also report a pressed state.
    expect(html).not.toContain('aria-pressed');
    expect(html).toContain('ไม่บังคับ');
    expect(html).toContain('50% ของราคาเริ่มต้น');
  });

  it('agency directory lists all fourteen verticals', () => {
    const html = renderToString(<AgenciesPage />);
    const cards = html.match(/<a class="agency-card".*?<\/a>/g) ?? [];
    expect(cards).toHaveLength(14);
    agencies.forEach((agency, i) => {
      for (const text of [`href="/agencies/${agency.slug}"`, `<h3>${esc(agency.name)}</h3>`, `>${statusCopy[agency.status].label}<`]) expect(cards[i]).toContain(text);
    });
  });

  it('pre-renders one page per agency with its name and readiness label, and 404s an unknown slug', async () => {
    expect(agencyParams()).toEqual(agencies.map(({ slug }) => ({ slug })));
    for (const agency of agencies) {
      const html = renderToString(await AgencyPage({ params: Promise.resolve({ slug: agency.slug }) }));
      expect(html, agency.slug).toContain(`<h1 id="detail-title">${esc(agency.name)}<`);
      expect(html, agency.slug).toContain(esc(agency.promise));
      expect(html, agency.slug).toContain(`<p class="eyebrow">${statusCopy[agency.status].label}</p>`);
    }
    await expect(AgencyPage({ params: Promise.resolve({ slug: 'nope' }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
  });

  it('renders the service directory and every pre-rendered service page', async () => {
    expect(renderToString(<ServicesPage />)).not.toMatch(/<form/);
    for (const params of serviceParams()) {
      const html = renderToString(await ServicePage({ params: Promise.resolve(params) }));
      expect(html, params.slug).not.toMatch(/<form/);
    }
    await expect(ServicePage({ params: Promise.resolve({ slug: 'nope' }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
  });
});

describe('pSEO pilot directories', () => {
  it('render every industry and problem page, and 404 a pair that does not exist', async () => {
    expect(renderToString(<IndustriesPage />)).not.toMatch(/<form/);
    expect(renderToString(<SolutionsPage />)).not.toMatch(/<form/);
    for (const params of industryParams()) renderToString(await IndustryServicePage({ params: Promise.resolve(params) }));
    for (const params of problemParams()) renderToString(await ProblemServicePage({ params: Promise.resolve(params) }));
    await expect(IndustryServicePage({ params: Promise.resolve({ industry: 'nope', service: 'nope' }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
    await expect(ProblemServicePage({ params: Promise.resolve({ problem: 'nope', service: 'nope' }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
    expect(renderToString(<NotFound />)).toContain('href="/');
  });
});

describe('pilot pages speak to buyers', () => {
  it('show no internal words and say whether the service is open', async () => {
    const pages = [
      renderToString(<ServicesPage />), renderToString(<IndustriesPage />), renderToString(<SolutionsPage />), renderToString(<AgenciesPage />),
      ...await Promise.all(agencyParams().map(async (p) => renderToString(await AgencyPage({ params: Promise.resolve(p) })))),
      ...await Promise.all(serviceParams().map(async (p) => renderToString(await ServicePage({ params: Promise.resolve(p) })))),
      ...await Promise.all(industryParams().map(async (p) => renderToString(await IndustryServicePage({ params: Promise.resolve(p) })))),
      ...await Promise.all(problemParams().map(async (p) => renderToString(await ProblemServicePage({ params: Promise.resolve(p) })))),
    ];
    for (const html of pages) {
      expect(html.match(/pSEO|PILOT|SEARCH INTENT|EVIDENCE BOUNDARY|READINESS|OWNERSHIP PATH|inquiry|fixture|public (?:repo|website|site|page|content)|future capability|repository-owned|>P[0-3]</g)).toBeNull();
      expect(Object.values(statusCopy).some(({ label }) => html.includes(label)) || html.includes('กำลังเตรียมเปิดให้บริการ')).toBe(true);
    }
  });
});

describe('Wave 1 internal links', () => {
  const service = (agencySlug: string) => agencyPseoServices.find((item) => item.agencySlug === agencySlug)!;

  it('every agency page links to its own pSEO service page', async () => {
    for (const agency of agencies) {
      const html = renderToString(await AgencyPage({ params: Promise.resolve({ slug: agency.slug }) }));
      expect(html, agency.slug).toContain(`href="/services/${service(agency.slug).slug}"`);
    }
  });

  it('related services link to each other so each Wave 1 service has 3+ inbound links', async () => {
    const links: Record<string, string[]> = {
      technology: ['governance-risk', 'cyber-security', 'talent'],
      'governance-risk': ['cyber-security', 'technology'],
      'cyber-security': ['governance-risk', 'technology'],
      talent: ['technology'],
    };
    for (const [from, targets] of Object.entries(links)) {
      const html = renderToString(await ServicePage({ params: Promise.resolve({ slug: service(from).slug }) }));
      for (const to of targets) expect(html, `${from} -> ${to}`).toContain(`href="/services/${service(to).slug}"`);
    }
  });
});

describe('house of brands: one link to the personal site', () => {
  const hub = /href="https:\/\/(?:[a-z]+\.)?bookchaowalit\.com/g;

  it('only the directory links bookchaowalit.com, once; every footer keeps Privacy', async () => {
    const service = agencyPseoServices[0];
    const pages = [
      renderToString(<HomePage />),
      renderToString(<ServicesPage />),
      ...await Promise.all(agencies.map(async ({ slug }) => renderToString(await AgencyPage({ params: Promise.resolve({ slug }) })))),
      renderToString(await ServicePage({ params: Promise.resolve({ slug: service.slug }) })),
      renderToString(<IndustriesPage />),
      renderToString(<SolutionsPage />),
    ];
    for (const html of pages) {
      expect(html).not.toMatch(hub);
      expect(html).toContain('href="/privacy"');
    }
    const directory = renderToString(<AgenciesPage />);
    expect(directory.match(hub)).toHaveLength(1);
    expect(directory).toMatch(/<p class="end-link"><a href="https:\/\/bookchaowalit\.com\/">กลับพอร์ตหลัก bookchaowalit\.com<\/a><\/p><\/main>/);
    expect(directory).toContain('href="/privacy"');
  });
});

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('Kinetik home layout and legibility', () => {
  const css = readFileSync(new URL('../app/kinetik.css', import.meta.url), 'utf8');
  const globals = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');

  it('clips the rotated marquee inside its own box so it does not overflow the viewport', () => {
    const html = renderToString(<HomePage />);
    expect(html).toContain('class="marquee-clip"');
    expect(css).toMatch(/\.marquee-clip\{overflow:hidden/);
  });

  it('keeps the skip link fully above the viewport until it is focused', () => {
    // The link is 44px tall at top 8px; moving it up by its height plus 16px keeps its bottom edge above 0.
    expect(globals).toMatch(/\.skip-link \{[^}]*top: 8px;[^}]*transform: translateY\(calc\(-100% - 16px\)\); \}/);
    expect(globals).toMatch(/\.skip-link:focus \{ transform: translateY\(0\); \}/);
  });

  it('does not stretch the LINE OA card over two rows; the fifth card spans two columns instead', () => {
    expect(css).not.toMatch(/grid-row:\s*span 2/);
    expect(css).toMatch(/\.bento \.card:nth-child\(5\)\{grid-column:span 2\}/);
  });

  it('gives diagram labels 4.5:1 and lines 3:1 contrast on the node box and the page', () => {
    const vars = /\.k \.fd\{([^}]*)\}/.exec(css)?.[1] ?? '';
    const pick = (name: string) => new RegExp(`--${name}:(#[0-9a-f]{6})`, 'i').exec(vars)?.[1] ?? '';
    const mute = pick('fd-mute');
    const line = pick('fd-line');
    const box = pick('fd-box');
    expect(contrast(mute, box)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(mute, '#f3f2ee')).toBeGreaterThanOrEqual(4.5);
    expect(contrast(line, box)).toBeGreaterThanOrEqual(3);
    const selected = /\.k \.fd \.fd-elabel\.on\{fill:(#[0-9a-f]{6})\}/i.exec(css)?.[1] ?? '';
    expect(contrast(selected, box)).toBeGreaterThanOrEqual(4.5);
  });
});
