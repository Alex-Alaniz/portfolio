import { ProjectListPage, projectListMetadata } from '@/app/components/ProjectListPage';
import { RouteGuard } from '@/app/components/RouteGuard';

export function generateMetadata() {
	return projectListMetadata('work');
}

export default function Work() {
	return (
		<RouteGuard path="/work">
			<ProjectListPage section="work"/>
		</RouteGuard>
	);
}
