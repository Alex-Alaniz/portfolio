import type { Metadata } from 'next';

import { Flex } from '@/once-ui/components';
import { ProjectCards } from '@/app/components/ProjectCards';
import { isOpen } from '@/app/components/RouteGuard';
import { SectionHeader } from '@/app/components/SectionHeader';
import { baseURL, experiments, person, work } from '@/app/resources';
import { projectsOn, Section } from '@/app/utils';

// The Work and Experiments pages share everything but their text and their projects.
const sections = { work, experiments };

export async function projectListMetadata(section: Section): Promise<Metadata> {
	if (!await isOpen(`/${section}`)) {
		return {}; // The site's own title and summary
	}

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
	const { kicker, title, note, description } = sections[section];

	return (
		<Flex
			fillWidth maxWidth="m"
			direction="column" gap="l">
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
						hasPart: projectsOn(`/${section}`, section).map((project) => ({
							'@type': 'CreativeWork',
							headline: project.metadata.title,
							description: project.metadata.summary,
							url: new URL(project.href, baseURL).href,
							image: `${baseURL}/og?title=${encodeURIComponent(project.metadata.title)}`,
						})),
					}),
				}}
			/>
			<SectionHeader as="h1" label={kicker} title={title} note={note}/>
			<ProjectCards section={section} shownOn={`/${section}`}/>
		</Flex>
	);
}
