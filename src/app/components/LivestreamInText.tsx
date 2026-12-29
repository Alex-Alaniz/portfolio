'use client';

import dynamic from 'next/dynamic';

// The stream panel and its video player are big. This file is small: it fetches them only when a page shows the panel.
const Livestream = dynamic(() => import('@/app/components/Livestream').then((module) => module.Livestream));

// The panel in a project's or a post's text, where it is written <Livestream />. It is laid out as on a phone, because
// a column of text is that narrow whatever the screen.
export function LivestreamInText() {
    return <Livestream narrow/>;
}
