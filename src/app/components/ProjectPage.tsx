import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AvatarGroup, Button, Flex, Tag, Text } from '@/once-ui/components';
import { isEnabled } from '@/app/access';
import { CustomMDX } from '@/app/components/mdx';
import { closedMetadata, isOpen } from '@/app/components/RouteGuard';
import { SectionHeader } from '@/app/components/SectionHeader';
import { baseURL, experiments, person, work } from '@/app/resources';
import { formatDate, getProjects, Project, Section } from '@/app/utils';

const sections = { work, experiments };

function findProject(section: Section, slug: string): Project | undefined {
	return getProjects(section).find((project) => project.hasPage && project.slug === slug);
}

export async function projectMetadata(section: Section, slug: string): Promise<Metadata> {
	const project = findProject(section, slug);

	if (!project || !await isOpen(project.href)) {
		return closedMetadata;
	}

	const { title, summary: description, publishedAt: publishedTime } = project.metadata;
	const ogImage = `${baseURL}${person.avatar}`;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			type: 'article',
			publishedTime,
			url: `${baseURL}${project.href}`,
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

interface ProjectPageProps {
	section: Section;
	slug: string;
}

// For inside a RouteGuard: it is the guard that decides whether any of this may be looked up.
export function ProjectPage({ section, slug }: ProjectPageProps) {
	const project = findProject(section, slug);

	if (!project) {
		notFound();
	}

	const { title, summary, publishedAt, label, tags, link, team } = project.metadata;

	return (
		<Flex as="section"
			fillWidth maxWidth="xs"
			direction="column" gap="l">
			<script
				type="application/ld+json"
				suppressHydrationWarning
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'BlogPosting',
						headline: title,
						datePublished: publishedAt,
						dateModified: publishedAt,
						description: summary,
						image: `${baseURL}/og?title=${encodeURIComponent(title)}`,
						url: `${baseURL}${project.href}`,
						author: {
							'@type': 'Person',
							name: person.name,
						},
					}),
				}}
			/>
			{/* A page can be on while its section is switched off: then there is nothing to go back to */}
			{isEnabled(`/${section}`) && (
				<Button
					href={`/${section}`}
					variant="tertiary"
					size="s"
					prefixIcon="chevronLeft">
					{sections[section].label}
				</Button>
			)}
			<Flex
				fillWidth gap="16"
				direction="column">
				<SectionHeader as="h1" label={label} title={title}/>
				<Text
					variant="body-default-l"
					onBackground="neutral-weak">
					{summary}
				</Text>
				{tags.length > 0 && (
					<Flex wrap gap="8">
						{tags.map((tag) => (
							<Tag key={tag} label={tag}/>
						))}
					</Flex>
				)}
				{link && (
					<Button
						href={link}
						size="m"
						suffixIcon="arrowUpRight">
						Visit site
					</Button>
				)}
			</Flex>
			<Flex as="article"
				fillWidth
				direction="column">
				<Flex
					gap="12" marginBottom="24"
					alignItems="center">
					<AvatarGroup
						reverseOrder
						avatars={team.map((member) => ({ src: member.avatar }))}
						size="m"/>
					<Text
						variant="body-default-s"
						onBackground="neutral-weak">
						{formatDate(publishedAt)}
					</Text>
				</Flex>
				<CustomMDX source={project.content} />
			</Flex>
		</Flex>
	);
}
