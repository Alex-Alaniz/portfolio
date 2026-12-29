import { mayBeNamedOn } from '@/app/access'
import { postsOn, projectsOn } from '@/app/utils'
import { baseURL } from '@/app/resources'

// Only pages that everybody can open: none that is switched off, and none that asks for a password.
const here = '/sitemap.xml'

export default async function sitemap() {
    let blogs = postsOn(here)
        .map((post) => ({
            url: `${baseURL}/blog/${post.slug}`,
            lastModified: post.metadata.publishedAt,
        }))

    let projects = [...projectsOn(here, 'work'), ...projectsOn(here, 'experiments')]
        .filter((project) => project.hasPage)
        .map((project) => ({
            url: `${baseURL}${project.href}`,
            lastModified: project.metadata.publishedAt,
        }))

    let routes = ['/', '/about', '/work', '/experiments', '/blog', '/gallery']
        .filter((route) => mayBeNamedOn(here, route))
        .map((route) => ({
            url: `${baseURL}${route === '/' ? '' : route}`,
            lastModified: new Date().toISOString().split('T')[0],
        }))

    return [...routes, ...blogs, ...projects]
}
