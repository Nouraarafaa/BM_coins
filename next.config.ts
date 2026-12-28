import type { NextConfig } from 'next';

const DEV_BACKEND_ORIGIN = (
  process.env.DEV_BACKEND_ORIGIN || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');
const isDev = process.env.NODE_ENV !== 'production';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.1.134'],
  skipTrailingSlashRedirect: true,
  images: {
    unoptimized: true,
  },
  async rewrites() {
    if (!isDev) return [];
    return [
      {
        source: '/api/v1/:path*/',
        destination: `${DEV_BACKEND_ORIGIN}/api/v1/:path*/`,
      },
      {
        source: '/api/v1/:path*',
        destination: `${DEV_BACKEND_ORIGIN}/api/v1/:path*/`,
      },
      {
        source: '/media/:path*',
        destination: `${DEV_BACKEND_ORIGIN}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;

