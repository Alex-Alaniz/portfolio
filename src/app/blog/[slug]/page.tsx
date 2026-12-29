import { notFound } from 'next/navigation'
import { isEnabled } from '@/app/access'
import { CustomMDX } from '@/app/components/mdx'
import { closedMetadata, isOpen, RouteGuard } from '@/app/components/RouteGuard'
import { formatDate, getPosts } from '@/app/utils'
import { Avatar, Button, Flex, Heading, Text } from '@/once-ui/components'

import { person, baseURL } from '@/app/resources'

interface BlogParams {
    params: Promise<{
        slug: string;
    }>;
}

// Only the addresses listed below exist: anything else is a 404. That holds while no post is locked. A locked page is
// made anew on every visit, and then Next.js asks this file for any address: so Blog answers 404 itself for a post
// that it doesn't have.
export const dynamicParams = false;

export async function generateStaticParams() {
	let posts = getPosts()

	return posts.map((post) => ({
		slug: post.slug,
	}))
}

export async function generateMetadata({ params }: BlogParams) {
	const { slug } = await params
	let post = getPosts().find((post) => post.slug === slug)

	if (!post || !await isOpen(`/blog/${post.slug}`)) {
		return closedMetadata
	}

	let {
		title,
		publishedAt: publishedTime,
		summary: description,
		image,
	} = post.metadata;
	let ogImage = image
		? `${baseURL}${image}`
		: `${baseURL}/og?title=${encodeURIComponent(title)}`;

		return {
			title,
			description,
			openGraph: {
				title,
				description,
				type: 'website',
				url: `${baseURL}/blog/${post.slug}`,
				images: [
					{
						url: ogImage,
						alt: title,
					},
				],
			},
			twitter: {
				card: 'summary_large_image',
				title,
				description,
				images: [ogImage],
			},
		};
	}
	
export default async function Page({ params }: BlogParams) {
	const { slug } = await params

	return (
		<RouteGuard path={`/blog/${slug}`}>
			<Blog slug={slug}/>
		</RouteGuard>
	);
}

function Blog({ slug }: { slug: string }) {
	let post = getPosts().find((post) => post.slug === slug)

	if (!post) {
		notFound()
	}

	return (
		<Flex as="section"
			fillWidth maxWidth="xs"
			direction="column"
			gap="m">
			<script
				type="application/ld+json"
				suppressHydrationWarning
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'BlogPosting',
						headline: post.metadata.title,
						datePublished: post.metadata.publishedAt,
						dateModified: post.metadata.publishedAt,
						description: post.metadata.summary,
						image: post.metadata.image
							? `${baseURL}${post.metadata.image}`
							: `${baseURL}/og?title=${encodeURIComponent(post.metadata.title)}`,
							url: `${baseURL}/blog/${post.slug}`,
						author: {
							'@type': 'Person',
							name: person.name,
						},
					}),
				}}
			/>
			{/* A post can be on while the blog is switched off: then there is nothing to go back to */}
			{isEnabled('/blog') && (
				<Button
					href="/blog"
					variant="tertiary"
					size="s"
					prefixIcon="chevronLeft">
					Posts
				</Button>
			)}
			<Heading
				variant="display-strong-s">
				{post.metadata.title}
			</Heading>
			<Flex
				gap="12"
				alignItems="center">
				{ person.avatar && (
					<Avatar
						size="s"
						src={person.avatar}/>
				)}
				<Text
					variant="body-default-s"
					onBackground="neutral-weak">
					{formatDate(post.metadata.publishedAt)}
				</Text>
			</Flex>
			<Flex
				as="article"
				direction="column"
				fillWidth>
				<CustomMDX source={post.content} />
			</Flex>
		</Flex>
	)
}