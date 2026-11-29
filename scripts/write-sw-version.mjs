// postbuild: stamps out/sw-version.js with this build's id. Browsers re-check scripts a service worker
// imports, so a new deploy installs a new worker, which re-caches the offline pages (/pricing, /terms, /app)
// under a new cache name and drops the old one.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const buildId = readFileSync(new URL('.next/BUILD_ID', root), 'utf8').trim();
if (!/^[\w-]+$/.test(buildId)) throw new Error(`unexpected build id: ${buildId}`);
writeFileSync(new URL('out/sw-version.js', root), `self.SW_BUILD = '${buildId}';\n`);
console.log(`wrote out/sw-version.js (${buildId})`);
