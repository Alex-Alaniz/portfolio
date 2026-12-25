import { ProjectListPage, projectListMetadata } from '@/app/components/ProjectListPage';

export function generateMetadata() {
	return projectListMetadata('experiments');
}

export default function Experiments() {
	return <ProjectListPage section="experiments"/>;
}
