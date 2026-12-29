import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

import { isEnabled, isLocked, isValidPass, passCookie } from '@/app/access';
import { PasswordForm } from '@/app/components/PasswordForm';

/**
 * Whether this visitor may see the page at this address: it is switched on, and if it is locked, the visitor's
 * cookie holds a pass that the password has signed and that hasn't ended (src/app/access.ts).
 *
 * A page's title and summary say what is on it, so generateMetadata asks this too. Don't forget to await it:
 * without that, the answer always counts as yes, and nothing warns about it.
 */
export async function isOpen(path: string) {
    if (!isEnabled(path)) {
        return false;
    }

    // Reading a cookie makes a page render on every visit, so only locked pages do it.
    return !isLocked(path) || isValidPass((await cookies()).get(passCookie)?.value);
}

/**
 * What generateMetadata gives for a page that isn't open: nothing of the page's own, so the site's title and
 * summary show, and a note that keeps search engines from listing the address.
 */
export const closedMetadata: Metadata = {
    robots: { index: false, follow: false },
};

interface RouteGuardProps {
    path: string; // The page's own address
    children: React.ReactNode;
}

/**
 * Every page wraps its content in this, so that `routes` and `protectedRoutes` in config.js apply to it.
 *
 * It has to be in the page. A layout can hide a page, but Next.js still sends the page's content.
 */
export async function RouteGuard({ path, children }: RouteGuardProps) {
    if (!isEnabled(path)) {
        notFound();
    }

    return await isOpen(path) ? <>{children}</> : <PasswordForm/>;
}
