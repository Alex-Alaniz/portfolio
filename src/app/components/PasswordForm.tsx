"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Flex, Input, Button, Heading } from '@/once-ui/components';

export function PasswordForm() {
    const router = useRouter();
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | undefined>(undefined);

    const handlePasswordSubmit = async () => {
        const response = await fetch('/api/authenticate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password }),
        });

        if (response.ok) {
            // Ask for the page again: the server sends its content now.
            router.refresh();
        } else {
            setError('Incorrect password');
        }
    };

    return (
        <Flex
            fillWidth paddingY="128" maxWidth={24} gap="24"
            justifyContent="center" direction="column" alignItems="center">
            <Heading align="center" wrap="balance">
                This page is password protected
            </Heading>
            <Input
                id="password"
                type="password"
                label="Enter password"
                value={password}
                onChange={(e) => {
                    setPassword(e.target.value);
                    setError(undefined);
                }}
                error={error}/>
            <Button onClick={handlePasswordSubmit} size="l">
                Submit
            </Button>
        </Flex>
    );
}
