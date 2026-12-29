import { mayBeNamedOn } from '@/app/access'
import { getPosts, getProjects } from '@/app/utils'
import { baseURL } from '@/app/resources'

// Only pages that everybody can open: none that is switched off, and none that asks for a password.
const isPublic = (address: string) => mayBeNamedOn('/sitemap.xml', address)

export default async function sitemap() {
    let blogs = getPosts()
        .filter((post) => isPublic(`/blog/${post.slug}`))
        .map((post) => ({
            url: `${baseURL}/blog/${post.slug}`,
            lastModified: post.metadata.publishedAt,
        }))

    let projects = [...getProjects('work'), ...getProjects('experiments')]
        .filter((project) => project.hasPage && isPublic(project.href))
        .map((project) => ({
            url: `${baseURL}${project.href}`,
            lastModified: project.metadata.publishedAt,
        }))

    let routes = ['/', '/about', '/work', '/experiments', '/blog', '/gallery']
        .filter(isPublic)
        .map((route) => ({
            url: `${baseURL}${route === '/' ? '' : route}`,
            lastModified: new Date().toISOString().split('T')[0],
        }))

    return [...routes, ...blogs, ...projects]
}
