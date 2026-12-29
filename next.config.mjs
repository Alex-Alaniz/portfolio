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

// This post is now part of an experiment's page. Links to its old address lead to where its text is.
const movedPosts = {
    'tokenizing-software-agency': '/experiments/bearco-token#why-i-tokenized-my-software-agency-on-solana',
};

/** @type {import('next').NextConfig} */
const nextConfig = {
    pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
    images: {
        // A photo opened in a tab of its own is shown, not downloaded. Take this out before allowing SVGs or other sites' pictures here.
        contentDispositionType: 'inline',
    },
    async redirects() {
        return [
            ...movedProjects.map((slug) => ({
                source: `/work/${slug}`,
                destination: `/experiments/${slug}`,
                permanent: true,
            })),
            ...Object.entries(movedPosts).map(([slug, destination]) => ({
                source: `/blog/${slug}`,
                destination,
                permanent: true,
            })),
        ];
    },
};

export default withMDX(nextConfig);