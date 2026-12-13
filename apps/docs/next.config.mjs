import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  // The workspace packages ship ESM + CJS; Next compiles them like app code so HMR works in dev.
  transpilePackages: ['@keo/ui', '@keo/utils', '@keo/tokens'],
  reactStrictMode: true,
  // Linting runs as its own step (`pnpm lint`, CI) with the workspace ESLint config; Next's built-in run does not use it.
  eslint: { ignoreDuringBuilds: true },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    // Plugins are given by name (strings) so they also work with Turbopack.
    remarkPlugins: ['remark-gfm'],
    rehypePlugins: ['rehype-slug'],
  },
});

export default withMDX(nextConfig);
