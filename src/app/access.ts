import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

import { protectedRoutes, routes } from '@/app/resources/config';

/*
 * Which pages are switched off (`routes` in config.js), which ask for a password (`protectedRoutes`),
 * and the pass that the password buys. For the server only: it reads the password.
 */

const enabled = routes as Record<string, boolean | undefined>;
const locked = protectedRoutes as Record<string, boolean | undefined>;

// A page's own entry wins. Without one, its section's entry counts: "/blog" for "/blog/a-post".
function setting(table: Record<string, boolean | undefined>, path: string) {
    return table[path] ?? table[`/${path.split('/')[1]}`];
}

export function isEnabled(path: string) {
    return setting(enabled, path) ?? true;
}

export function isLocked(path: string) {
    return setting(locked, path) ?? false;
}

/**
 * Whether the page at `on` may name the page at `address`: show its card, link to it, or give its title and
 * summary to search engines. A switched-off page is named nowhere. A locked page is named only on locked pages:
 * whoever reads one of those has the password.
 *
 * The settings alone decide, not the visitor's cookie. Reading the cookie would make the homepage and the lists
 * render on every visit.
 */
export function mayBeNamedOn(on: string, address: string) {
    return isEnabled(address) && (!isLocked(address) || isLocked(on));
}

/** The cookie that holds a visitor's pass, and how long a pass lasts, in seconds. */
export const passCookie = 'authToken';
export const passLifetime = 60 * 60;

let warned = false;

/**
 * The password that opens locked pages: PAGE_PASSWORD in the server's settings (.env.example says how to set it).
 * Without it there is no password, and nothing opens them.
 */
export function pagePassword() {
    const password = process.env.PAGE_PASSWORD || undefined;

    if (!password && !warned) {
        warned = true;
        console.warn('PAGE_PASSWORD is not set: the pages that config.js locks stay closed for everyone.');
    }

    return password;
}

// Compares two texts without giving away, by the time it takes, how much of a guess was right.
function same(a: string, b: string) {
    const digest = (text: string) => createHash('sha256').update(text).digest();

    return timingSafeEqual(digest(a), digest(b));
}

export function isPassword(guess: unknown, password = pagePassword()) {
    return typeof guess === 'string' && !!password && same(guess, password);
}

function sign(expires: string, password: string) {
    return createHmac('sha256', password).update(`page pass until ${expires}`).digest('base64url');
}

/**
 * A pass says when it ends (in seconds since 1970), followed by that moment signed with the password.
 * Without the password nobody can make one or make one last longer, and a new password ends them all.
 */
export function newPass(password: string, now = Date.now()) {
    const expires = String(Math.floor(now / 1000) + passLifetime);

    return `${expires}.${sign(expires, password)}`;
}

export function isValidPass(pass: string | undefined, password = pagePassword(), now = Date.now()) {
    if (!pass || !password) {
        return false;
    }

    const [expires, signature = '', ...rest] = pass.split('.');

    return rest.length === 0
        && /^\d{1,15}$/.test(expires) // Only a plain number: "Infinity" and "1e99" never end
        && Number(expires) * 1000 > now
        && same(signature, sign(expires, password));
}
