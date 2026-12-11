/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 420, 768, 1024, 1280],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  poweredByHeader: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false,
  },
  async redirects() {
    return [
      {
        source: '/news-archive',
        destination: '/articles',
        permanent: true,
      },
      {
        source: '/sectors',
        destination: '/specialties',
        permanent: true,
      },
      {
        source: '/sectors/individuals',
        destination: '/specialties',
        permanent: true,
      },
      {
        source: '/sectors/business',
        destination: '/specialties/business-commercial',
        permanent: true,
      },
      {
        source: '/sectors/investors',
        destination: '/specialties/business-commercial',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
