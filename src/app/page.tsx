import React from 'react';

import { Button, Flex, Heading, Text } from '@/once-ui/components';
import { isEnabled, mayBeNamedOn } from '@/app/access';
import { Mailchimp } from '@/app/components';
import { ProjectCards } from '@/app/components/ProjectCards';
import { closedMetadata, isOpen, RouteGuard } from '@/app/components/RouteGuard';
import { SectionHeader } from '@/app/components/SectionHeader';
import { SplitFlap } from '@/app/components/SplitFlap';
import { Posts } from '@/app/blog/components/Posts';
import { baseURL, blog, experiments, home, mailchimp, newsletter, person, work } from '@/app/resources'
import { postsOn, projectsOn } from '@/app/utils';

import styles from '@/app/page.module.scss';

export async function generateMetadata() {
	if (!await isOpen('/')) {
		return closedMetadata;
	}

	const title = home.title;
	const description = home.description;
	const ogImage = `${baseURL}${person.avatar}`;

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
	// A section whose projects or posts are all switched off or locked is left out, and the others are numbered
	// as they come. The cards themselves leave out what this page may not show.
	const sections = [
		{
			...work,
			list: '/work',
			shown: projectsOn('/', 'work').length > 0,
			cards: <ProjectCards section="work" shownOn="/"/>,
		},
		{
			...experiments,
			list: '/experiments',
			shown: projectsOn('/', 'experiments').length > 0,
			cards: <ProjectCards section="experiments" shownOn="/"/>,
		},
		{
			...blog,
			title: blog.label,
			list: '/blog',
			shown: postsOn('/').length > 0,
			cards: <Posts range={[1,2]} columns="2" shownOn="/"/>,
		},
	].filter((section) => section.shown);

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
				{isEnabled('/about') && (
					<Flex wrap className={styles.buttons}>
						<Button
							href="/about"
							variant="tertiary"
							suffixIcon="bitmapChevron"
							className={styles.button}>
							About me
						</Button>
					</Flex>
				)}
			</Flex>

			{sections.map(({ list, label, kicker, title, note, cards }, index) => {
				// A page can be open while its section's list is switched off or locked. Its card shows here all the
				// same, but under the section's name alone: the kicker, the title and the note head that list too.
				const named = mayBeNamedOn('/', list);

				return (
					<Flex as="section" key={list} fillWidth direction="column" gap="32">
						<SectionHeader
							index={String(index + 1).padStart(2, '0')}
							label={named ? kicker : undefined}
							title={named ? title : label}
							note={named ? note : undefined}/>
						{cards}
					</Flex>
				);
			})}

			{ newsletter.display &&
				<Mailchimp action={mailchimp.action} title={newsletter.title} description={newsletter.description}/>
			}
		</Flex>
	);
}
