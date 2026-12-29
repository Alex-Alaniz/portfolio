import { ProjectPage, projectMetadata } from '@/app/components/ProjectPage';
import { RouteGuard } from '@/app/components/RouteGuard';
import { getProjects } from '@/app/utils';

interface ProjectParams {
	params: Promise<{
		slug: string;
	}>;
}

// Only the addresses listed below exist: anything else is a 404. That holds while no project here is locked. A locked
// page is made anew on every visit, and then Next.js asks this file for any address: so ProjectPage answers 404 itself
// for a project that it doesn't have.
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

	// ProjectPage gets the address alone and looks the project up itself. What a page hands to a component is part of
	// the page's data even while the guard shows the password form in its place: `next dev` sends it to the browser.
	return (
		<RouteGuard path={`/experiments/${slug}`}>
			<ProjectPage section="experiments" slug={slug}/>
		</RouteGuard>
	);
}
