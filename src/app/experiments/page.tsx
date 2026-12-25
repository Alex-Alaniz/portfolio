import { ProjectListPage, projectListMetadata } from '@/app/components/ProjectListPage';
import { RouteGuard } from '@/app/components/RouteGuard';

export function generateMetadata() {
	return projectListMetadata('experiments');
}

export default function Experiments() {
	return (
		<RouteGuard path="/experiments">
			<ProjectListPage section="experiments"/>
		</RouteGuard>
	);
}
