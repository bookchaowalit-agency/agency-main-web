import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import BookingDemoPage from '@/app/demos/booking/page';
import ChatDemoPage from '@/app/demos/chat/page';
import AboutPage from '@/app/about/page';
import AgenciesPage from '@/app/agencies/page';
import PricingPage from '@/app/pricing/page';
import PrivacyPage from '@/app/privacy/page';
import ServicesPage from '@/app/services/page';
import TermsPage from '@/app/terms/page';
import ThankYouPage from '@/app/thank-you/page';
import NotFound from '@/app/not-found';
import SiteLinks from '@/components/site-links';
import { BOOK_CALL_LABEL, BOOK_CALL_URL } from '@/lib/channels';

// Interface coverage (ADR-0015 §1.2, marketing site) and the ADR-0007 12px floor.
const LINKS = ['/privacy', 'mailto:bookchaowalit.work@gmail.com'];

function cssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? cssFiles(p) : p.endsWith('.css') ? [p] : [];
  });
}

describe('site links and text floor', () => {
  it('home and directory pages link privacy and contact', () => {
    for (const html of [renderToString(<HomePage />), renderToString(<AgenciesPage />)]) {
      for (const href of LINKS) expect(html).toContain(`href="${href}"`);
    }
  });

  it('every page has the home page header and footer, with the same main button', () => {
    const part = (html: string, tag: string) => {
      const found = html.match(new RegExp(`<${tag}[ >].*?</${tag}>`, 'g')) ?? [];
      expect(found, tag).toHaveLength(1);
      return found[0];
    };
    const home = renderToString(<HomePage />);
    const button = `<a class="btn btn-ink" href="${BOOK_CALL_URL}" rel="noopener">${BOOK_CALL_LABEL}</a>`;
    expect(part(home, 'header')).toContain(button);
    for (const Page of [AboutPage, AgenciesPage, BookingDemoPage, ChatDemoPage, PricingPage, PrivacyPage, ServicesPage, TermsPage, ThankYouPage, NotFound]) {
      const html = renderToString(<Page />);
      expect(part(html, 'header'), Page.name).toBe(part(home, 'header'));
      expect(part(html, 'footer'), Page.name).toBe(part(home, 'footer'));
    }
  });

  it('no footer lists the device pages; they stay published and in the sitemap', () => {
    const sitemap = readFileSync('app/sitemap.ts', 'utf8');
    const footers = renderToString(<HomePage />) + renderToString(<SiteLinks showPricing />);
    for (const device of ['vr', 'ar', 'tv', 'watch', 'car', 'speaker', 'glasses', 'console']) {
      expect(footers, device).not.toContain(`href="/${device}"`);
      expect(sitemap, device).toContain(`'/${device}',`);
      expect(statSync(`app/${device}/page.tsx`).isFile(), device).toBe(true);
    }
  });

  it('the 404 page sends people to home, prices and LINE', () => {
    const html = renderToString(<NotFound />);
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    for (const href of ['/', '/pricing/', BOOK_CALL_URL]) expect(main).toContain(`href="${href}"`);
  });

  it('offers a synthetic sales dashboard demo on the studio site', () => {
    const html = renderToString(<HomePage />);
    expect(html).toContain('href="/demos/sales-summary/"');
    expect(readFileSync('public/demos/sales-summary/index.html', 'utf8')).toContain('ตัวอย่าง ข้อมูลสมมติ');
  });

  it('no page links to an .html address: the host serves pages only without it (trailingSlash)', () => {
    const pages = [HomePage, AboutPage, BookingDemoPage, ChatDemoPage, PricingPage, AgenciesPage].map((Page) => renderToString(<Page />)).join('');
    expect(pages.match(/href="\/[^"]*\.html[^"]*"/g)).toBeNull();
  });

  it('no stylesheet sets text below 12px', () => {
    const small = cssFiles('app').flatMap((f) =>
      [...readFileSync(f, 'utf8').matchAll(/font-size:\s*(\d*\.?\d+)(px|rem)/g)]
        .filter((m) => (m[2] === 'px' ? Number(m[1]) : Number(m[1]) * 16) < 12)
        .map((m) => `${f}: ${m[0]}`),
    );
    expect(small).toEqual([]);
  });

  it('drops the narrow-screen nav fade while a nav link has keyboard focus', () => {
    const css = readFileSync('app/globals.css', 'utf8');
    expect(css).toMatch(/\.site-header nav\[data-overflow="true"\] \{[^}]*mask-image: linear-gradient/);
    // Same specificity as the fade rule, so it must come after it.
    expect(css.indexOf('.site-header nav:focus-within')).toBeGreaterThan(css.indexOf('.site-header nav[data-overflow="true"] {'));
    expect(css).toMatch(/\.site-header nav:focus-within \{[^}]*-webkit-mask-image: none;[^}]*mask-image: none;/);
  });
});
