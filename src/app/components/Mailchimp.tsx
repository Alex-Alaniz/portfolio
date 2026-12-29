"use client";

import { Button, Flex, Heading, Input, Text } from '@/once-ui/components';
import { useState } from 'react';

import styles from '@/app/components/Mailchimp.module.scss';

function debounce<T extends (...args: any[]) => void>(func: T, delay: number): T {
    let timeout: ReturnType<typeof setTimeout>;
    return ((...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    }) as T;
}

// Its texts come from the page that shows it, not from src/app/resources: an import here would send those files,
// with every page's texts in them, to every visitor.
interface MailchimpProps {
    action: string; // Where the form is sent: mailchimp.action in config.js
    title: React.ReactNode;
    description: React.ReactNode;
}

export const Mailchimp = ({ action, title, description }: MailchimpProps) => {
    const [email, setEmail] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [touched, setTouched] = useState<boolean>(false);

    const validateEmail = (email: string): boolean => {
        if (email === '') {
            return true;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setEmail(value);

        if (!validateEmail(value)) {
            setError('Please enter a valid email address.');
        } else {
            setError('');
        }
    };

    const debouncedHandleChange = debounce(handleChange, 2000);

    const handleBlur = () => {
        setTouched(true);
        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
        }
    };

    return (
        <Flex
            fillWidth padding="l" gap="l" marginBottom="m"
            mobileDirection="column" alignItems="center"
            className={styles.panel}>
            <Flex
                fillWidth direction="column" gap="12">
                <Heading as="h2" className={styles.title}>
                    {title}
                </Heading>
                <Text as="p" className={styles.description}>
                    {description}
                </Text>
            </Flex>
            <form
                className={styles.form}
                action={action}
                method="post"
                id="mc-embedded-subscribe-form"
                name="mc-embedded-subscribe-form">
                <Flex id="mc_embed_signup_scroll"
                    fillWidth gap="8">
                    <Input
                        formNoValidate
                        labelAsPlaceholder
                        id="mce-EMAIL"
                        name="EMAIL"
                        type="email"
                        label="Email"
                        aria-label="Email"
                        required
                        onChange={(e) => {
                            if (error) {
                                handleChange(e);
                            } else {
                                debouncedHandleChange(e);
                            }
                        }}
                        onBlur={handleBlur}
                        error={error}/>
                    <div style={{display: 'none'}}>
                        <input type="checkbox" readOnly name="group[3492][1]" id="mce-group[3492]-3492-0" value="" checked/>
                    </div>
                    <div id="mce-responses" className="clearfalse">
                        <div className="response" id="mce-error-response" style={{display: 'none'}}></div>
                        <div className="response" id="mce-success-response" style={{display: 'none'}}></div>
                    </div>
                    <div aria-hidden="true" style={{position: 'absolute', left: '-5000px'}}>
                        <input type="text" readOnly name="b_c1a5a210340eb6c7bff33b2ba_0462d244aa" tabIndex={-1} value=""/>
                    </div>
                    <div className="clear">
                        <Flex
                            height="48" alignItems="center">
                            <Button
                                id="mc-embedded-subscribe"
                                value="Subscribe"
                                size="m"
                                fillWidth>
                                Sign up
                            </Button>
                        </Flex>
                    </div>
                </Flex>
            </form>
        </Flex>
    )
}