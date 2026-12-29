import "@/once-ui/styles/index.scss";
import "@/once-ui/tokens/index.scss";
import "@/app/theme.scss";
import "@/app/globals.scss";

import classNames from 'classnames';

import { Flex } from '@/once-ui/components'
import { isEnabled } from '@/app/access';
import { Footer, Header } from "@/app/components";
import { about, baseURL, blog, display, experiments, gallery, home, person, style, work } from '@/app/resources'

import { Bebas_Neue, IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'

import { Metadata } from "next";

export const metadata: Metadata = {
	metadataBase: new URL(baseURL),
	title: home.title,
	description: home.description,
	openGraph: {
		title: `${person.firstName} | BearifiedCo`,
		description: home.description,
		url: baseURL,
		siteName: `${person.firstName} | BearifiedCo`,
		locale: 'en_US',
		type: 'website',
		images: person.avatar,
	},
	robots: {
		index: true,
		follow: true,
		googleBot: {
			index: true,
			follow: true,
			'max-video-preview': -1,
			'max-image-preview': 'large',
			'max-snippet': -1,
		},
	},
}

// The same fonts as bearified.co. src/app/theme.scss says which one is used where.
const primary = IBM_Plex_Sans({
	variable: '--font-primary',
	subsets: ['latin'],
	display: 'swap',
	weight: ['400', '500', '600', '700'],
})

const code = IBM_Plex_Mono({
	variable: '--font-code',
	subsets: ['latin'],
	display: 'swap',
	weight: ['400', '500'],
})

// Only for the flip-board on the homepage
const flap = Bebas_Neue({
	variable: '--font-flap',
	subsets: ['latin'],
	display: 'swap',
	weight: '400',
})

// Every section that is switched on. A locked one stays in the menu: its link leads to the question for the password.
const menu = [
	{ href: '/',            icon: 'home',        label: home.label },
	{ href: '/about',       icon: 'person',      label: about.label },
	{ href: '/work',        icon: 'grid',        label: work.label },
	{ href: '/experiments', icon: 'experiments', label: experiments.label },
	{ href: '/blog',        icon: 'book',        label: blog.label },
	{ href: '/gallery',     icon: 'gallery',     label: gallery.label },
].filter(({ href }) => isEnabled(href));

interface RootLayoutProps {
	children: React.ReactNode;
}

export default function RootLayout({ children } : RootLayoutProps) {
	return (
		<Flex
			as="html" lang="en"
			background="page"
			data-neutral={style.neutral} data-brand={style.brand} data-accent={style.accent}
			data-solid={style.solid} data-solid-style={style.solidStyle}
			data-theme={style.theme}
			data-border={style.border}
			data-surface={style.surface}
			data-transition={style.transition}
			className={classNames(
				primary.variable,
				code.variable,
				flap.variable)}>
			<Flex style={{minHeight: '100vh'}}
				as="body"
				fillWidth margin="0" padding="0"
				direction="column">
				<Flex
					fillWidth
					minHeight="16">
				</Flex>
				<Header menu={menu} location={display.location ? person.location : undefined} showTime={display.time}/>
				<Flex
					zIndex={0}
					fillWidth paddingY="l" paddingX="l"
					justifyContent="center" flex={1}>
					<Flex
						justifyContent="center"
						fillWidth minHeight="0">
						{children}
					</Flex>
				</Flex>
				<Footer/>
			</Flex>
		</Flex>
	);
}
