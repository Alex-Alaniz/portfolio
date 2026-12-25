"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import classNames from 'classnames';

import { Flex, Icon, ToggleButton } from "@/once-ui/components"
import styles from '@/app/components/Header.module.scss'

import { routes, display } from '@/app/resources'
import { person, home, about, blog, work, experiments, gallery } from '@/app/resources'

const menu = [
    { href: '/',            icon: 'home',        label: home.label },
    { href: '/about',       icon: 'person',      label: about.label },
    { href: '/work',        icon: 'grid',        label: work.label },
    { href: '/experiments', icon: 'experiments', label: experiments.label },
    { href: '/blog',        icon: 'book',        label: blog.label },
    { href: '/gallery',     icon: 'gallery',     label: gallery.label },
] as const;

type TimeDisplayProps = {
    timeZone: string;
    locale?: string;  // Optionally allow locale, defaulting to 'en-GB'
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = 'en-GB' }) => {
    const [currentTime, setCurrentTime] = useState('');

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const options: Intl.DateTimeFormatOptions = {
                timeZone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
            };
            const timeString = new Intl.DateTimeFormat(locale, options).format(now);
            setCurrentTime(timeString);
        };

        updateTime();
        const intervalId = setInterval(updateTime, 1000);

        return () => clearInterval(intervalId);
    }, [timeZone, locale]);

    return (
        <>
            {currentTime}
        </>
    );
};

export default TimeDisplay;

export const Header = () => {
    const pathname = usePathname() ?? '';

    return (
        <Flex style={{height: 'fit-content'}}
            className={styles.position}
            as="header"
            zIndex={9}
            fillWidth padding="8"
            justifyContent="center">
            <Flex
                hide="s"
                paddingLeft="12" fillWidth
                alignItems="center"
                className={styles.side}>
                { display.location && (
                    <>{person.location}</>
                )}
            </Flex>
            <Flex
                as="nav" aria-label="Main"
                background="neutral-medium" border="neutral-medium" borderStyle="solid-1"
                padding="4"
                justifyContent="center">
                { menu.filter(({ href }) => routes[href]).map(({ href, icon, label }) => {
                    const selected = href === '/' ? pathname === '/' : pathname.startsWith(href);

                    // Phones show the icons and wider screens show the words, so the name is always given.
                    return (
                        <ToggleButton
                            key={href}
                            href={href}
                            selected={selected}
                            aria-label={label}
                            aria-current={selected ? 'page' : undefined}
                            aria-pressed={undefined}
                            className={classNames(styles.item, selected && styles.selected)}>
                            <Flex show="s"><Icon name={icon} size="s"/></Flex>
                            <Flex hide="s">{label}</Flex>
                        </ToggleButton>
                    );
                })}
            </Flex>
            <Flex
                hide="s"
                paddingRight="12" fillWidth
                justifyContent="flex-end" alignItems="center"
                className={styles.side}>
                { display.time && (
                    <TimeDisplay timeZone="America/New_York"/>
                )}
            </Flex>
        </Flex>
    )
}
