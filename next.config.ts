import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  const isDevServer = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    distDir: isDevServer ? '.next-dev' : '.next',
    reactStrictMode: true,
    onDemandEntries: {
      maxInactiveAge: 25 * 1000,
      pagesBufferLength: 2,
    },
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: true,
    },
    experimental: {
      webpackMemoryOptimizations: true,
      optimizePackageImports: ['lucide-react', 'motion'],
      cpus: 1,
    },
    productionBrowserSourceMaps: false,
    // Allow access to remote image placeholder.
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: 'picsum.photos',
          port: '',
          pathname: '/**', // This allows any path under the hostname
        },
        {
          protocol: 'https',
          hostname: '*.supabase.co',
          port: '',
          pathname: '/storage/v1/object/public/**',
        },
      ],
    },
    output: 'standalone',
    outputFileTracingExcludes: {
      '*': [
        'public/assets/aistudio/**',
        '.next-dev/**',
        'node_modules/firebase-tools/**',
        'node_modules/eslint/**',
        'node_modules/eslint-config-next/**',
        'node_modules/typescript/**',
        'node_modules/@swc/core-linux-x64-gnu/**',
        'node_modules/@swc/core-linux-x64-musl/**',
      ],
    },
    webpack: (config, { dev }) => {
      // Prevent webpack PackFileCacheStrategy ENOENT errors and avoid filling in-memory tmpfs with cache files
      config.cache = false;
      config.parallelism = dev ? 1 : 4;
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      if (dev && process.env.DISABLE_HMR === 'true') {
        config.watchOptions = {
          ignored: /.*/,
        };
      }
      return config;
    },
  };
}
