// Writes public/offers.json from lib/offers.ts (run with: npm run offers:json; npm run build runs it first).
// Plain JavaScript so it runs on every Node the build may use (Node 20 has no --experimental-strip-types):
// the two TypeScript modules are transpiled with the project's own typescript into a temp folder first.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

const lib = new URL('../lib/', import.meta.url);
const out = mkdtempSync(join(tmpdir(), 'offers-feed-'));
try {
  for (const name of ['offers', 'offers-feed']) {
    const source = readFileSync(new URL(`${name}.ts`, lib), 'utf8').replace(/from '\.\/(\w[\w-]*)\.ts'/g, "from './$1.mjs'");
    const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
    writeFileSync(join(out, `${name}.mjs`), outputText);
  }
  const { offersFeed } = await import(pathToFileURL(join(out, 'offers-feed.mjs')).href);
  writeFileSync(new URL('../public/offers.json', import.meta.url), `${JSON.stringify(offersFeed(), null, 2)}\n`);
  console.log('wrote public/offers.json');
} finally {
  rmSync(out, { recursive: true, force: true });
}
