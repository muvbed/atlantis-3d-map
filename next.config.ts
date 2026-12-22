import type { NextConfig } from 'next';

const api = process.env.NEXT_PUBLIC_API_LINK;
const [owner, repo] = process.env.GITHUB_REPOSITORY?.split('/') ?? [];
const isGitHubPages = Boolean(repo);

const nextConfig: NextConfig = {
    output: isGitHubPages ? 'export' : 'standalone',
    distDir: isGitHubPages ? '.next' : 'dist',
    basePath: isGitHubPages ? `/${repo}` : '',
    env: {
        SITE_URL: isGitHubPages
            ? `https://${owner}.github.io`
            : 'https://atlantis.devgolive.online',
    },
    images: {
        unoptimized: isGitHubPages,
        remotePatterns: api ? [new URL('/media/**', api)] : [],
        dangerouslyAllowLocalIP: true,
    },
};

export default nextConfig;
