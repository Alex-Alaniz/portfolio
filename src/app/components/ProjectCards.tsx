import { Flex, SmartLink } from '@/once-ui/components';
import { getProjects, Section } from '@/app/utils';

interface ProjectCardsProps {
	section: Section;
}

export function ProjectCards({ section }: ProjectCardsProps) {
	return (
		<Flex direction="column" gap="16">
			{getProjects(section).map((project) => (
				<SmartLink key={project.slug} href={project.href}>
					{project.metadata.title}
				</SmartLink>
			))}
		</Flex>
	);
}
