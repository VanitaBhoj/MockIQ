import type { NextConfig } from 'next';

const defaultDistDir = process.env.NODE_ENV === 'development' ? '.next-dev' : '.next';

const nextConfig: NextConfig = {
  // Never let `next build` replace manifests/assets used by a running dev server.
  // NEXT_DIST_DIR remains available for CI or multi-instance overrides.
  distDir: process.env.NEXT_DIST_DIR ?? defaultDistDir,
  reactStrictMode: true,
  typedRoutes: true,
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
