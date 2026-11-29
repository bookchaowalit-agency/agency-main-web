import { quickLookHref } from '@/lib/ar-cards';
import type { VrPanel } from '@/lib/vr';

/**
 * Runs as a small inline script, not through the React bundle, so older iPhone Safari that cannot parse the
 * bundle still gets AR Quick Look. Plain ES2015 (no syntax newer Safari-only parsers lack) with every value inside it, because it is serialised with
 * Function.prototype.toString. Where `<a rel="ar">` is supported (iPhone / iPad Safari) it shows the card
 * links and hides the "open in Safari" note; tapping the Quick Look banner button posts
 * "_apple_ar_quicklook_button_tapped" to the link, which then opens its action (Stripe links tagged
 * client_reference_id=ar_<random>). Elsewhere it leaves the note, so no link downloads a .usdz file.
 */
export function quickLookInit(root: HTMLElement | null, win: Window & typeof globalThis): boolean {
  if (!root) return false;
  const probe = win.document.createElement('a');
  if (!(probe.relList && probe.relList.supports && probe.relList.supports('ar'))) return false;
  const list = root.querySelector('[data-ql-list]') as HTMLElement | null;
  const note = root.querySelector('[data-ql-note]') as HTMLElement | null;
  if (!list) return false;
  list.hidden = false;
  if (note) note.hidden = true;
  const bytes = new Uint8Array(16);
  win.crypto.getRandomValues(bytes);
  let ref = '';
  for (let i = 0; i < bytes.length; i++) ref += ('0' + bytes[i].toString(16)).slice(-2);
  const links = list.querySelectorAll('a[rel="ar"]');
  for (let j = 0; j < links.length; j++) {
    links[j].addEventListener('message', function (event: Event) {
      const message = event as MessageEvent;
      if (message.data !== '_apple_ar_quicklook_button_tapped') return;
      const url = (message.target as HTMLElement).getAttribute('data-action');
      if (!url) return;
      try {
        const parsed = new win.URL(url);
        if (parsed.hostname === 'buy.stripe.com') parsed.searchParams.set('client_reference_id', 'ar_' + ref);
        win.location.assign(parsed.toString());
      } catch {
        /* a malformed URL opens nothing */
      }
    }, false);
  }
  return true;
}

const INIT_SCRIPT = `(${quickLookInit.toString()})(document.currentScript && document.currentScript.parentNode, window);`;

/**
 * The card pictures as AR Quick Look links, in the exported HTML from the start (hidden until the inline
 * script confirms Quick Look), plus the note shown everywhere else. No client React needed.
 */
export function QuickLookCards({ panels }: { panels: readonly VrPanel[] }) {
  return (
    <div className="ar-quicklook">
      <p className="vr-status" data-ql-note="" suppressHydrationWarning>
        อุปกรณ์นี้เปิด AR Quick Look ไม่ได้ เปิดหน้านี้ใน Safari บน iPhone หรือ iPad เพื่อดูการ์ดใน AR
      </p>
      <ul className="ar-cards" data-ql-list="" hidden suppressHydrationWarning>
        {panels.map((panel) => (
          <li key={panel.id}>
            <a rel="ar" href={quickLookHref(panel)} data-action={panel.actions[0].url}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export has no image optimizer; Quick Look needs a plain <img> child */}
              <img src={`/ar/${panel.id}.png`} alt={`${panel.title} ${panel.price}`} width={512} height={320} loading="lazy" />
            </a>
          </li>
        ))}
      </ul>
      <script dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }} />
    </div>
  );
}
