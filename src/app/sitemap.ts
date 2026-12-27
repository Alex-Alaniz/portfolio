import { getPosts, getProjects } from '@/app/utils'
import { baseURL } from '@/app/resources'

export default async function sitemap() {
    let blogs = getPosts().map((post) => ({
        url: `${baseURL}/blog/${post.slug}`,
        lastModified: post.metadata.publishedAt,
    }))

    let projects = [...getProjects('work'), ...getProjects('experiments')]
        .filter((project) => project.hasPage)
        .map((project) => ({
            url: `${baseURL}${project.href}`,
            lastModified: project.metadata.publishedAt,
        }))

    let routes = ['', '/about', '/work', '/experiments', '/blog', '/gallery'].map((route) => ({
        url: `${baseURL}${route}`,
        lastModified: new Date().toISOString().split('T')[0],
    }))

    return [...routes, ...blogs, ...projects]
}
