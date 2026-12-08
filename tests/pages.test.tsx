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

  it('home stays a standalone brand: no other agency brands, hub or personal-site links', () => {
    const html = renderToString(<HomePage />);
    expect(html).not.toMatch(/Solo Empire|bookchaowalit\.com|href="\/agencies/);
    // Every live offer shows its price range on the home page.
    expect(html).toContain('฿20k–50k');
    expect(html).toContain('฿50k–200k');
  });

  it('connects the sales dashboard offer to a synthetic demo from home and pricing', () => {
    const path = '/demos/sales-summary.html';
    const offer = '/pricing/#sales-dashboard-line-v1-name';
    const home = renderToString(<HomePage />);
    const pricing = renderToString(<PricingPage />);
    const demo = readFileSync(new URL('../public/demos/sales-summary.html', import.meta.url), 'utf8');

    expect(home).toContain('href="/#work-demo"');
    expect(home).toContain('id="work-demo"');
    expect(home).toContain(`href="${path}"`);
    expect(pricing).toContain(`href="${path}"`);
    expect(pricing).toContain('id="sales-dashboard-line-v1-name"');
    expect(demo).toContain(`href="${offer}"`);
    expect(demo).toContain('href="/#work-demo"');
    expect(demo).toContain('เดโมข้อมูลสังเคราะห์');
    expect(demo).toContain('content="noindex,nofollow"');
  });

  it('home lets visitors pause looping motion and says monthly care is optional', () => {
    const html = renderToString(<HomePage />);
    expect(html).toMatch(/<button type="button" class="motion-toggle">/);
    // The label names the action (pause or play), so the button must not also report a pressed state.
    expect(html).not.toContain('aria-pressed');
    expect(html).toContain('หยุดภาพเคลื่อนไหว');
    expect(html).toContain('ไม่บังคับ');
    expect(html).toContain('50% ของราคาเริ่มต้น');
  });

  it('agency directory lists all fourteen verticals', () => {
    const html = renderToString(<AgenciesPage />);
    for (const agency of agencies) expect(html).toContain(esc(agency.name));
  });

  it('pre-renders one page per agency with its readiness label, and 404s an unknown slug', async () => {
    expect(agencyParams()).toEqual(agencies.map(({ slug }) => ({ slug })));
    const legal = agencies.find((agency) => agency.slug === 'legal')!;
    const html = renderToString(await AgencyPage({ params: Promise.resolve({ slug: 'legal' }) }));
    expect(html).toContain(esc(legal.promise));
    expect(html).toContain(esc(statusCopy[legal.status].label));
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

describe('house of brands: no page links the personal site', () => {
  const hub = /href="https:\/\/(?:[a-z]+\.)?bookchaowalit\.com/g;

  it('no page links bookchaowalit.com; every footer keeps Privacy', async () => {
    const service = agencyPseoServices[0];
    const pages = [
      renderToString(<HomePage />),
      renderToString(<ServicesPage />),
      renderToString(<AgenciesPage />),
      renderToString(await AgencyPage({ params: Promise.resolve({ slug: agencies[0].slug }) })),
      renderToString(await ServicePage({ params: Promise.resolve({ slug: service.slug }) })),
      renderToString(<IndustriesPage />),
      renderToString(<SolutionsPage />),
    ];
    for (const html of pages) {
      expect(html).not.toMatch(hub);
      expect(html).toContain('href="/privacy"');
    }
  });
});
