import { notFound } from 'next/navigation';

import { findProject, ProjectPage, projectMetadata } from '@/app/components/ProjectPage';
import { RouteGuard } from '@/app/components/RouteGuard';
import { getProjects } from '@/app/utils';

interface ProjectParams {
	params: Promise<{
		slug: string;
	}>;
}

// Only the addresses listed below exist. Anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
	return getProjects('experiments')
		.filter((project) => project.hasPage)
		.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectParams) {
	const { slug } = await params;

	return projectMetadata('experiments', slug);
}

export default async function Page({ params }: ProjectParams) {
	const { slug } = await params;
	const project = findProject('experiments', slug);

	if (!project) {
		notFound();
	}

	return (
		<RouteGuard path={project.href}>
			<ProjectPage project={project} section="experiments"/>
		</RouteGuard>
	);
}
