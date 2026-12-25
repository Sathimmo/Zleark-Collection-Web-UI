import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // The dev log would print the arguments of server actions, and so the login password.
  logging: { serverFunctions: false },
  // Product photos go through a server action.
  experimental: { agentUpgrade: false, serverActions: { bodySizeLimit: '10mb' } },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
