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
    images: {
        // A photo opened in a tab of its own is shown, not downloaded. Take this out before allowing SVGs or other sites' pictures here.
        contentDispositionType: 'inline',
    },
    async redirects() {
        return movedProjects.map((slug) => ({
            source: `/work/${slug}`,
            destination: `/experiments/${slug}`,
            permanent: true,
        }));
    },
};

export default withMDX(nextConfig);