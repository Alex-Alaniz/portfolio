import { notFound } from 'next/navigation';

import { findProject, ProjectPage, projectMetadata } from '@/app/components/ProjectPage';
import { getProjects } from '@/app/utils';

interface ProjectParams {
	params: {
		slug: string;
	};
}

// Only the addresses listed below exist. Anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
	return getProjects('work')
		.filter((project) => project.hasPage)
		.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: ProjectParams) {
	return projectMetadata('work', params.slug);
}

export default function Page({ params }: ProjectParams) {
	const project = findProject('work', params.slug);

	if (!project) {
		notFound();
	}

	return <ProjectPage project={project} section="work"/>;
}
