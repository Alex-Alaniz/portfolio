'use client';

import React from 'react';
import { Flex } from '@/once-ui/components';
import styles from '@/app/about/about.module.scss';

interface TableOfContentsProps {
    structure: {
        title: string;
        display: boolean;
        items: string[];
    }[];
    about: {
        tableOfContent: {
            display: boolean;
            subItems: boolean;
        };
    };
}

const TableOfContents: React.FC<TableOfContentsProps> = ({ structure, about }) => {
    const scrollTo = (id: string, offset: number) => {
        const element = document.getElementById(id);
        if (element) {
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - offset;
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            window.scrollTo({
                top: offsetPosition,
                behavior: reducedMotion ? 'auto' : 'smooth',
            });
        }
    };

    if (!about.tableOfContent.display) return null;

    return (
        <Flex
            as="nav" aria-label="On this page"
            direction="column" gap="24"
            className={styles.contents}>
            {structure
                .filter(section => section.display)
                .map((section) => (
                <Flex key={section.title} direction="column" gap="12">
                    <button
                        type="button"
                        className={styles.entry}
                        onClick={() => scrollTo(section.title, 80)}>
                        {section.title}
                    </button>
                    {about.tableOfContent.subItems && section.items.length > 0 && (
                        <Flex direction="column" gap="12" className={styles.items}>
                            {section.items.map((item) => (
                                <button
                                    type="button"
                                    key={item}
                                    className={styles.entry}
                                    onClick={() => scrollTo(item, 80)}>
                                    {item}
                                </button>
                            ))}
                        </Flex>
                    )}
                </Flex>
            ))}
        </Flex>
    );
};

export default TableOfContents;
