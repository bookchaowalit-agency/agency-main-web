// Step 1 of 2: draws every showroom card to public/ar/<id>.png with the same drawPanel() the 3D scene uses,
// in headless Chromium (the Thai font needs a real canvas), and writes public/ar/cards.json.
// Run locally (Playwright is not a dependency of this site):
//   PLAYWRIGHT=/path/to/node_modules/playwright/index.js node scripts/ar-cards/render-cards.mjs
// Then step 2: blender -b --python scripts/ar-cards/make-usdz.py
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const root = new URL('../../', import.meta.url);
const { chromium } = (await import(process.env.PLAYWRIGHT ?? 'playwright')).default;
const { vrPanels } = await import(new URL('lib/vr.ts', root));
const { cardFingerprint } = await import(new URL('lib/ar-card-fingerprint.ts', root));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route('http://cards.local/**', (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><style>@font-face{font-family:Noto;src:url(/font.woff2)}</style><body>' });
  if (path === '/font.woff2') return route.fulfill({ contentType: 'font/woff2', body: readFileSync(new URL('app/fonts/NotoSansThai-Variable.woff2', root)) });
  const source = readFileSync(new URL(`lib${path}`, root), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, rewriteRelativeImportExtensions: false } }).outputText;
  return route.fulfill({ contentType: 'text/javascript', body: js });
});
await page.goto('http://cards.local/');
const cards = [];
for (const panel of vrPanels()) {
  const data = await page.evaluate(async (id) => {
    await document.fonts.load('700 44px Noto', 'ราคา');
    const { vrPanels: panels, drawPanel, PANEL_PX } = await import('/vr.ts');
    const canvas = document.createElement('canvas');
    canvas.width = PANEL_PX.width;
    canvas.height = PANEL_PX.height;
    drawPanel(canvas.getContext('2d'), panels().find((p) => p.id === id), 'Noto', -1);
    return canvas.toDataURL('image/png');
  }, panel.id);
  writeFileSync(new URL(`public/ar/${panel.id}.png`, root), Buffer.from(data.split(',')[1], 'base64'));
  cards.push({ id: panel.id, fingerprint: cardFingerprint(panel) });
}
writeFileSync(new URL('public/ar/cards.json', root), `${JSON.stringify({ cards }, null, 2)}\n`);
await browser.close();
console.log(`rendered ${cards.length} cards`);
