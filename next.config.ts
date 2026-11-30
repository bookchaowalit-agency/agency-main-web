import type { NextConfig } from 'next';
import { writeSwVersion } from './lib/sw-stamp';

// Stamp the service worker for this build (see lib/sw-stamp.ts): runs on every `next build` / `next dev`.
writeSwVersion(new URL('./public/sw-version.js', import.meta.url).pathname);

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
