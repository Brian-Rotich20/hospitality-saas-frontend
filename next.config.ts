/** @type {import('next').NextConfig} */
// Browser API calls stay on this origin and are proxied by the rewrite below.
// This avoids CORS and preserves frontend session cookies.
// BACKEND_URL is the backend origin; a trailing `/api` (older documented form) is tolerated
// and stripped so requests never go to `/api/api/...`.
const backendUrl = (
  process.env.BACKEND_URL ||
  'https://hospitality-saas-platform.onrender.com'
).trim().replace(/\/+$/, '').replace(/\/api$/, '');

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com'    },
      { protocol: 'https', hostname: '*.cloudinary.com'      },
      { protocol: 'https', hostname: 'images.unsplash.com'   },
    ],
    formats:     ['image/avif', 'image/webp'],
    deviceSizes: [480, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes:  [16, 32, 48, 64, 96, 128, 256, 384],
  },

  async redirects() {
    return [{ source: '/', destination: '/store', permanent: true }];
  },

  async rewrites() {
    return [
      {
        source:      '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },

  // Security headers on every page, not just /api: sign-in and account pages must not be
  // framed by other sites (clickjacking), and browsers get strict referrer and feature rules.
  // HSTS is set for production (Vercel serves HTTPS only).
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options',  value: 'nosniff' },
          { key: 'X-Frame-Options',         value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: 'Referrer-Policy',         value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',      value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          ...(process.env.NODE_ENV === 'production'
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }]
            : []),
        ],
      },
    ];
  },
};

module.exports = nextConfig;
