import { Flex, Heading, Text } from '@/once-ui/components';

import styles from '@/app/components/SectionHeader.module.scss';

interface SectionHeaderProps {
	index?: string;
	label?: string;
	title: string;
	note?: string;
	as?: 'h1' | 'h2';
}

export function SectionHeader({ index, label, title, note, as = 'h2' }: SectionHeaderProps) {
	return (
		<Flex
			fillWidth gap="16"
			mobileDirection="column"
			justifyContent="space-between"
			className={styles.header}>
			<Flex direction="column" gap="16">
				<Text className={styles.label}>
					{index && (label ? `${index} / ` : index)}{label}
				</Text>
				<Heading as={as} className={styles.title}>
					{title}
				</Heading>
			</Flex>
			{note && (
				<Text as="p" className={styles.note}>
					{note}
				</Text>
			)}
		</Flex>
	);
}
