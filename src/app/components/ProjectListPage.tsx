import type { Metadata } from 'next';

import { Flex, Heading } from '@/once-ui/components';
import { ProjectCards } from '@/app/components/ProjectCards';
import { baseURL, experiments, person, work } from '@/app/resources';
import { getProjects, Section } from '@/app/utils';

// The Work and Experiments pages share everything but their text and their projects.
const sections = { work, experiments };

export function projectListMetadata(section: Section): Metadata {
	const { title, description } = sections[section];
	const ogImage = `${baseURL}${person.avatar}`;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			type: 'website',
			url: `${baseURL}/${section}`,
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

interface ProjectListPageProps {
	section: Section;
}

export function ProjectListPage({ section }: ProjectListPageProps) {
	const { title, description } = sections[section];

	return (
		<Flex
			fillWidth maxWidth="m"
			direction="column">
			<script
				type="application/ld+json"
				suppressHydrationWarning
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'CollectionPage',
						headline: title,
						description,
						url: `${baseURL}/${section}`,
						image: `${baseURL}/og?title=${encodeURIComponent(title)}`,
						author: {
							'@type': 'Person',
							name: person.name,
						},
						hasPart: getProjects(section).map((project) => ({
							'@type': 'CreativeWork',
							headline: project.metadata.title,
							description: project.metadata.summary,
							url: new URL(project.href, baseURL).href,
							image: `${baseURL}/og?title=${encodeURIComponent(project.metadata.title)}`,
						})),
					}),
				}}
			/>
			<Heading variant="display-strong-s" marginBottom="24">
				{title}
			</Heading>
			<ProjectCards section={section}/>
		</Flex>
	);
}
