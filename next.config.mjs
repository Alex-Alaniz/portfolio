import mdx from '@next/mdx';

const withMDX = mdx({
    extension: /\.mdx?$/,
    options: { },
});

// These projects moved from Work to Experiments. Links to their old addresses keep working.
const movedProjects = [
    'bearo',
    'openclaws',
    'bearcrawl',
    'chimpanion',
    'bearco-token',
    'bearified-artifacts',
    'design-system',
];

/** @type {import('next').NextConfig} */
const nextConfig = {
    pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
    async redirects() {
        return movedProjects.map((slug) => ({
            source: `/work/${slug}`,
            destination: `/experiments/${slug}`,
            permanent: true,
        }));
    },
};

export default withMDX(nextConfig);