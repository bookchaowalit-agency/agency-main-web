// Build stamp for public/sw.js. A real build overwrites out/sw-version.js with the Next.js build id
// (scripts/write-sw-version.mjs, run by postbuild), so every deploy changes the worker and refreshes its offline pages.
self.SW_BUILD = 'dev';
