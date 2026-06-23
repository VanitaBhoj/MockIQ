import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  reactStrictMode: true,
  typedRoutes: true,
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
