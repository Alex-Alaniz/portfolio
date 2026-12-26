import Link from 'next/link';
import classNames from 'classnames';

import { Flex, Heading, Icon, Tag, Text } from '@/once-ui/components';
import { getProjects, Section } from '@/app/utils';

import styles from '@/app/components/ProjectCards.module.scss';

interface ProjectCardsProps {
	section: Section;
}

export function ProjectCards({ section }: ProjectCardsProps) {
	return (
		<div className={classNames(styles.cards, styles[section])}>
			{getProjects(section).map(({ slug, metadata, hasPage, href }, index) => (
				<article key={slug} className={styles.card}>
					<Flex direction="column" gap="12">
						<Text className={styles.label}>
							{metadata.label}
						</Text>
						<Heading as="h3" className={styles.title}>
							{hasPage ? (
								<Link href={href} className={styles.link}>
									{metadata.title}
								</Link>
							) : (
								<a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
									{metadata.title}
									<span className={styles.hidden}> (opens in a new tab)</span>
									<Icon name="arrowUpRight" size="s"/>
								</a>
							)}
						</Heading>
					</Flex>
					<Flex direction="column" gap="16">
						<Text as="p" className={styles.summary}>
							{metadata.summary}
						</Text>
						{metadata.tags.length > 0 && (
							<Flex wrap gap="8" className={styles.tags}>
								{metadata.tags.map((tag) => (
									<Tag key={tag} label={tag}/>
								))}
							</Flex>
						)}
					</Flex>
					<span aria-hidden="true" className={styles.index}>
						{String(index + 1).padStart(2, '0')}
					</span>
				</article>
			))}
		</div>
	);
}
