import { notFound } from 'next/navigation'
import { CustomMDX } from '@/app/components/mdx'
import { isOpen, RouteGuard } from '@/app/components/RouteGuard'
import { formatDate, getPosts } from '@/app/utils'
import { Avatar, Button, Flex, Heading, Text } from '@/once-ui/components'

import { person, baseURL } from '@/app/resources'

interface BlogParams {
    params: { 
        slug: string;
    };
}

// Only the addresses listed below exist. Anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
	let posts = getPosts(['src', 'app', 'blog', 'posts'])

	return posts.map((post) => ({
		slug: post.slug,
	}))
}

export function generateMetadata({ params }: BlogParams) {
	let post = getPosts(['src', 'app', 'blog', 'posts']).find((post) => post.slug === params.slug)

	if (!post || !isOpen(`/blog/${post.slug}`)) {
		return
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
	
export default function Page({ params }: BlogParams) {
	return (
		<RouteGuard path={`/blog/${params.slug}`}>
			<Blog params={params}/>
		</RouteGuard>
	);
}

function Blog({ params }: BlogParams) {
	let post = getPosts(['src', 'app', 'blog', 'posts']).find((post) => post.slug === params.slug)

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
			<Button
				href="/blog"
				variant="tertiary"
				size="s"
				prefixIcon="chevronLeft">
				Posts
			</Button>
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