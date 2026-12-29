import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

import { mayBeNamedOn } from '@/app/access';

type Team = {
    name: string;
    role: string;
    avatar: string;
    linkedIn: string;
};

type Metadata = {
    title: string;
    publishedAt: string;
    summary: string;
    image?: string;
    images: string[];
    team: Team[];
    label: string;
    tags: string[];
    link?: string;
    order: number;
};

export type Section = 'work' | 'experiments';

export type Project = {
    slug: string;
    metadata: Metadata;
    content: string;
    hasPage: boolean;
    href: string;
};

function getMDXFiles(dir: string) {
    if (!fs.existsSync(dir)) {
        throw new Error(`Directory not found: ${dir}`);
    }

    return fs.readdirSync(dir).filter((file) => path.extname(file) === '.mdx');
}

function readMDXFile(filePath: string) {
    if (!fs.existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
    }

    const rawContent = fs.readFileSync(filePath, 'utf-8');
    const { data, content } = matter(rawContent);

    const metadata: Metadata = {
        title: data.title || '',
        publishedAt: data.publishedAt,
        summary: data.summary || '',
        images: data.images || [],
        team: data.team || [],
        label: data.label || '',
        tags: data.tags || [],
        link: data.link,
        order: data.order ?? 999,
    };

    return { metadata, content };
}

function getMDXData(dir: string) {
    const mdxFiles = getMDXFiles(dir);
    return mdxFiles.map((file) => {
        const { metadata, content } = readMDXFile(path.join(dir, file));
        const slug = path.basename(file, path.extname(file));

        return {
            metadata,
            slug,
            content,
        };
    });
}

// Next.js looks for paths like these to find out which files the server needs, so each is written out in full.
const folders = {
    blog: path.join(process.cwd(), 'src/app/blog/posts'),
    work: path.join(process.cwd(), 'src/app/work/projects'),
    experiments: path.join(process.cwd(), 'src/app/experiments/projects'),
};

export function getPosts(section: Section | 'blog' = 'blog') {
    return getMDXData(folders[section]);
}

// The folder a project file sits in decides which page the project appears on.
// A file with only a header gets no page of its own: its card opens `link` instead.
export function getProjects(section: Section): Project[] {
    return getPosts(section)
        .map((post) => {
            const hasPage = post.content.trim() !== '';
            const href = hasPage ? `/${section}/${post.slug}` : post.metadata.link;

            if (!href) {
                throw new Error(`${section}/projects/${post.slug}.mdx needs a link, or some text for its own page`);
            }

            return { ...post, hasPage, href };
        })
        .sort((a, b) => a.metadata.order - b.metadata.order);
}

/*
 * What the page at `on` may show of a list: nothing that is switched off, and nothing that is locked unless that
 * page is locked too (mayBeNamedOn in src/app/access.ts). Cards, the data for search engines and the sitemap take
 * their lists from here. getPosts and getProjects give everything, for a page's own content behind its RouteGuard.
 */
export function postsOn(on: string) {
    return getPosts().filter((post) => mayBeNamedOn(on, `/blog/${post.slug}`));
}

// A project's settings go by `/${section}/${slug}`, also when it has no page of its own and its card leads elsewhere.
export function projectsOn(on: string, section: Section) {
    return getProjects(section).filter((project) => mayBeNamedOn(on, `/${section}/${project.slug}`));
}

export function formatDate(date: string, includeRelative = false) {
    const currentDate = new Date();

    if (!date.includes('T')) {
        date = `${date}T00:00:00`;
    }

    const targetDate = new Date(date);
    const yearsAgo = currentDate.getFullYear() - targetDate.getFullYear();
    const monthsAgo = currentDate.getMonth() - targetDate.getMonth();
    const daysAgo = currentDate.getDate() - targetDate.getDate();

    let formattedDate = '';

    if (yearsAgo > 0) {
        formattedDate = `${yearsAgo}y ago`;
    } else if (monthsAgo > 0) {
        formattedDate = `${monthsAgo}mo ago`;
    } else if (daysAgo > 0) {
        formattedDate = `${daysAgo}d ago`;
    } else {
        formattedDate = 'Today';
    }

    const fullDate = targetDate.toLocaleString('en-us', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    if (!includeRelative) {
        return fullDate;
    }

    return `${fullDate} (${formattedDate})`;
}