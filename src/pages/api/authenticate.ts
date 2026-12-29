import { NextApiRequest, NextApiResponse } from 'next';
import cookie from 'cookie';

import { isPassword, newPass, pagePassword, passCookie, passLifetime } from '@/app/access';

/**
 * The other end of the password form. The right password gets a pass, as a cookie that opens the locked pages.
 * The password is PAGE_PASSWORD in the server's settings: .env.example says how to set it.
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');

        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    const password = pagePassword();

    // Without a password in the settings, no guess is right. The form says the same as for a wrong guess,
    // and the server's log says why.
    if (!password || !isPassword(req.body?.password, password)) {
        return res.status(401).json({ message: 'Incorrect password' });
    }

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
        'Set-Cookie',
        cookie.serialize(passCookie, newPass(password), {
            httpOnly: true, // No script can read it
            secure: process.env.NODE_ENV === 'production',
            maxAge: passLifetime,
            sameSite: 'strict',
            path: '/',
        })
    );

    return res.status(200).json({ success: true });
}
