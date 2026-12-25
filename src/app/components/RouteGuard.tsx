import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';

import { PasswordForm } from '@/app/components/PasswordForm';
import { protectedRoutes, routes } from '@/app/resources';

const enabled = routes as Record<string, boolean | undefined>;
const locked = protectedRoutes as Record<string, boolean | undefined>;

interface RouteGuardProps {
    path: string; // The page's own address
    children: React.ReactNode;
}

/**
 * Every page wraps its content in this, so that `routes` and `protectedRoutes` in config.js apply to it.
 *
 * It has to be in the page. A layout can hide a page, but Next.js still sends the page's content.
 */
export function RouteGuard({ path, children }: RouteGuardProps) {
    const section = `/${path.split('/')[1]}`; // "/blog" for "/blog/a-post"

    if (!(enabled[path] ?? enabled[section] ?? true)) {
        notFound();
    }

    // Reading a cookie makes a page render on every visit, so only locked pages do it.
    if (locked[path] && cookies().get('authToken')?.value !== 'authenticated') {
        return <PasswordForm/>;
    }

    return <>{children}</>;
}
