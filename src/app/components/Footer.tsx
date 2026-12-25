import { Flex, IconButton, SmartLink, Text } from "@/once-ui/components"
import { person, social } from '@/app/resources'

import styles from '@/app/components/Footer.module.scss';

export const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <Flex
            as="footer"
            position="relative"
            fillWidth paddingX="l"
            justifyContent="center"
            className={styles.footer}>
            <Flex
                fillWidth maxWidth="m" paddingY="24" gap="16"
                mobileDirection="column"
                justifyContent="space-between" alignItems="center"
                className={styles.line}>
                <Text
                    className={styles.text}
                    onBackground="neutral-weak">
                    © {currentYear} / <Text onBackground="neutral-strong">{person.name}</Text> / <SmartLink style={{margin: 0, padding: 0}} href="https://pump.fun/coin/FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump">$BEARCO</SmartLink>
                </Text>
                <Flex
                    gap="16">
                    {social.map((item) => (
                        item.link && (
                            <IconButton
                                key={item.name}
                                href={item.link}
                                icon={item.icon}
                                tooltip={item.name}
                                size="s"
                                variant="ghost"/>
                        )
                    ))}
                </Flex>
            </Flex>
        </Flex>
    )
}
