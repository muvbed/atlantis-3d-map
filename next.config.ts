import type { NextConfig } from 'next';

const api = process.env.NEXT_PUBLIC_API_LINK;
const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
    output: isGitHubPages ? 'export' : 'standalone',
    distDir: isGitHubPages ? '.next' : 'dist',
    basePath: isGitHubPages ? '/Atlantis-3D-map' : '',
    env: {
        SITE_URL: isGitHubPages
            ? 'https://muvbed.github.io'
            : 'https://atlantis.devgolive.online',
    },
    images: {
        unoptimized: isGitHubPages,
        remotePatterns: api ? [new URL('/media/**', api)] : [],
        dangerouslyAllowLocalIP: true,
    },
};

export default nextConfig;
