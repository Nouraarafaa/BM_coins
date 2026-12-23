import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.1.134'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

