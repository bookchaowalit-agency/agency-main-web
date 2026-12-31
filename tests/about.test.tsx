import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from '@/app/page';
import PricingPage from '@/app/pricing/page';
import AboutPage from '@/app/about/page';
import { BOOK_CALL_LABEL, BOOK_CALL_MESSAGE, BOOK_CALL_URL, bookCallUrlFor } from '@/lib/channels';
import { makerIntro } from '@/lib/maker';

const esc = (text: string) => text.replace(/&/g, '&amp;');

describe('free call and who-builds-it page', () => {
  it('the call link is the LINE OA add-friend link, which also works on desktop (not mobile-only oaMessage)', () => {
    const url = new URL(BOOK_CALL_URL);
    expect(url.origin).toBe('https://line.me');
    expect(url.pathname).toBe('/R/ti/p/@683skcww');
  });

  it('phones get the LINE chat with a message typed in; every other browser keeps the add-friend link', () => {
    const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
    const android = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36';
    for (const phone of [iphone, android]) {
      const url = new URL(bookCallUrlFor(phone));
      expect(url.origin + url.pathname).toBe('https://line.me/R/oaMessage/%40683skcww/');
      expect(decodeURIComponent(url.search.slice(1))).toBe(BOOK_CALL_MESSAGE);
    }
    for (const other of ['', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140.0.0.0 Safari/537.36', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)']) {
      expect(bookCallUrlFor(other)).toBe(BOOK_CALL_URL);
    }
  });

  it('every link to the call has the same name', () => {
    for (const Page of [HomePage, PricingPage, AboutPage]) {
      const names = [...renderToString(<Page />).matchAll(/<a [^>]*href="https:\/\/line\.me[^"]*"[^>]*>(.*?)<\/a>/g)].map((m) => m[1]);
      expect(names.length).toBeGreaterThan(1);
      expect(new Set(names)).toEqual(new Set([BOOK_CALL_LABEL]));
    }
  });

  it('home says who does the work before the prices, in the words of the about page', () => {
    const home = renderToString(<HomePage />);
    expect(renderToString(<AboutPage />)).toContain(makerIntro);
    expect(home.indexOf(makerIntro)).toBeGreaterThan(0);
    expect(home.indexOf(makerIntro)).toBeLessThan(home.indexOf('id="pricing"'));
  });

  it('home, pricing and about offer the free 20-minute call', () => {
    for (const html of [renderToString(<HomePage />), renderToString(<PricingPage />), renderToString(<AboutPage />)]) {
      expect(html).toContain(`href="${esc(BOOK_CALL_URL)}"`);
      expect(html).toContain('20 นาที');
    }
  });

  it('home links the about page', () => {
    expect(renderToString(<HomePage />)).toContain('href="/about/"');
  });

  it('about names the person, says it is an individual business, and links no personal site', () => {
    const html = renderToString(<AboutPage />);
    expect(html).toContain('Book Chaowalit');
    expect(html).toContain('บุคคลธรรมดา');
    expect(html).not.toMatch(/<form/);
    expect(html).not.toMatch(/bookchaowalit\.com|Solo Empire|facebook\.com|tiktok\.com/);
  });
});
