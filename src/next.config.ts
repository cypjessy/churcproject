
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // output: 'export', // Removed for server-based deployment
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'i.postimg.cc',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
    ],
  },
  // async redirects() {
  //   return [
  //     {
  //       source: '/favicon.ico',
  //       destination: '/icon.svg',
  //       permanent: true,
  //     },
  //   ]
  // },
};

export default nextConfig;
