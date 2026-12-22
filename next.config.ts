import type { NextConfig } from 'next';

const api = process.env.NEXT_PUBLIC_API_LINK;

const nextConfig: NextConfig = {
    output: 'standalone',
    distDir: 'dist',
    images: {
        remotePatterns: api ? [new URL('/media/**', api)] : [],
        dangerouslyAllowLocalIP: true,
    },
};

export default nextConfig;
