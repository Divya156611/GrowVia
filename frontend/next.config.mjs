/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '**',
      }
    ],
  },
  // Allow better-sqlite3 (native module) to run in Next.js API routes
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Don't bundle native modules — let Node.js require them at runtime
      config.externals = [...(config.externals || []), 'better-sqlite3', 'bcryptjs', 'jsonwebtoken'];
    }
    return config;
  },
  // Required for Vercel: exclude native addons from bundling
  experimental: {
    serverComponentsExternalPackages: ['better-sqlite3', 'bcryptjs', 'jsonwebtoken'],
  },
};

export default nextConfig;
