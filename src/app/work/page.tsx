import { ProjectListPage, projectListMetadata } from '@/app/components/ProjectListPage';

export function generateMetadata() {
	return projectListMetadata('work');
}

export default function Work() {
	return <ProjectListPage section="work"/>;
}
