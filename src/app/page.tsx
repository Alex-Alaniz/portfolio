import React from 'react';

import { Button, Flex, Heading, Text } from '@/once-ui/components';
import { Livestream, Mailchimp } from '@/app/components';
import { ProjectCards } from '@/app/components/ProjectCards';
import { RouteGuard } from '@/app/components/RouteGuard';
import { SectionHeader } from '@/app/components/SectionHeader';
import { SplitFlap } from '@/app/components/SplitFlap';
import { Posts } from '@/app/blog/components/Posts';
import { baseURL, bearco, blog, experiments, home, livestream, newsletter, person, routes, work } from '@/app/resources'

import styles from '@/app/page.module.scss';

export function generateMetadata() {
	const title = home.title;
	const description = home.description;
	const ogImage = `https://raw.githubusercontent.com/Alex-Alaniz/portfolio/refs/heads/main/public/images/avatar.jpg`;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			type: 'website',
			url: baseURL,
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
		<RouteGuard path="/">
			<Home/>
		</RouteGuard>
	);
}

function Home() {
	return (
		<Flex
			maxWidth="m" fillWidth gap="xl"
			direction="column" alignItems="center">
			<script
				type="application/ld+json"
				suppressHydrationWarning
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'WebPage',
						name: home.title,
						description: home.description,
						url: baseURL,
						image: `${baseURL}/og?title=${encodeURIComponent(home.title)}`,
						publisher: {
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
				fillWidth gap="32"
				direction="column"
				className={styles.hero}>
				<SplitFlap text={person.name} label={person.name}/>
				<Flex direction="column" gap="24">
					<Heading className={styles.headline}>
						{home.headline}
					</Heading>
					<Text as="p" className={styles.subline}>
						{home.subline}
					</Text>
				</Flex>
				<Flex wrap className={styles.buttons}>
					<Button
						href="/about"
						variant="tertiary"
						suffixIcon="bitmapChevron"
						className={styles.button}>
						About me
					</Button>
					<Button
						href={bearco.pumpFunUrl}
						variant="tertiary"
						suffixIcon="bitmapChevron"
						className={styles.button}>
						$BEARCO token
					</Button>
				</Flex>
			</Flex>

			<Flex as="section" fillWidth direction="column" gap="32">
				<SectionHeader index="01" label={work.kicker} title={work.title} note={work.note}/>
				<ProjectCards section="work"/>
			</Flex>

			<Flex as="section" fillWidth direction="column" gap="32">
				<SectionHeader index="02" label={livestream.kicker} title={livestream.title} note={livestream.note}/>
				<Livestream/>
			</Flex>

			<Flex as="section" fillWidth direction="column" gap="32">
				<SectionHeader index="03" label={experiments.kicker} title={experiments.title} note={experiments.note}/>
				<ProjectCards section="experiments"/>
			</Flex>

			{routes['/blog'] && (
				<Flex as="section" fillWidth direction="column" gap="32">
					<SectionHeader index="04" label={blog.kicker} title={blog.label} note={blog.note}/>
					<Posts range={[1,2]} columns="2"/>
				</Flex>
			)}

			{ newsletter.display &&
				<Mailchimp/>
			}
		</Flex>
	);
}
