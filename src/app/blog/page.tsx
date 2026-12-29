import { Flex } from '@/once-ui/components';
import { Mailchimp } from '@/app/components';
import { isOpen, RouteGuard } from '@/app/components/RouteGuard';
import { SectionHeader } from '@/app/components/SectionHeader';
import { Posts } from '@/app/blog/components/Posts';

import { blog, newsletter, person } from '@/app/resources'
import { baseURL, mailchimp } from '@/app/resources'

export async function generateMetadata() {
	if (!await isOpen('/blog')) {
		return {}; // The site's own title and summary
	}

	const title = blog.title;
	const description = blog.description;
	const ogImage = `${baseURL}${person.avatar}`;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			type: 'website',
			url: `${baseURL}/blog`,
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

export default function Page() {
    return (
        <RouteGuard path="/blog">
            <Blog/>
        </RouteGuard>
    );
}

function Blog() {
    return (
        <Flex
			fillWidth maxWidth="m"
			direction="column" gap="xl">
            <script
				type="application/ld+json"
				suppressHydrationWarning
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'Blog',
						headline: blog.title,
						description: blog.description,
						url: `${baseURL}/blog`,
						image: `${baseURL}/og?title=${encodeURIComponent(blog.title)}`,
						author: {
							'@type': 'Person',
							name: person.name,
                            image: {
								'@type': 'ImageObject',
								url: `${baseURL}${person.avatar}`,
							},
						},
					}),
				}}
			/>
			<Flex
				fillWidth
				direction="column" gap="l">
				<SectionHeader as="h1" label={blog.kicker} title={blog.title} note={blog.note}/>
				<Posts columns="3" shownOn="/blog"/>
			</Flex>
            {newsletter.display && (
                <Mailchimp action={mailchimp.action} title={newsletter.title} description={newsletter.description}/>
            )}
        </Flex>
    );
}