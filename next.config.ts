import { fileURLToPath } from 'node:url';
import type { NextConfig } from 'next';
import { writeSwVersion } from './lib/sw-stamp';

// Stamp the service worker for this build (see lib/sw-stamp.ts): runs on every `next build` / `next dev`.
writeSwVersion(fileURLToPath(new URL('./public/sw-version.js', import.meta.url))); // decoded path (spaces, %)

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
