import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import AboutPage from '@/app/about/page';
import AgenciesPage from '@/app/agencies/page';
import PricingPage from '@/app/pricing/page';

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

  it('offers a synthetic sales dashboard demo on the studio site', () => {
    const html = renderToString(<HomePage />);
    expect(html).toContain('href="/demos/sales-summary/"');
    expect(readFileSync('public/demos/sales-summary/index.html', 'utf8')).toContain('เดโมข้อมูลสังเคราะห์');
  });

  it('no page links to an .html address: the host serves pages only without it (trailingSlash)', () => {
    const pages = [HomePage, AboutPage, PricingPage, AgenciesPage].map((Page) => renderToString(<Page />)).join('');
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
