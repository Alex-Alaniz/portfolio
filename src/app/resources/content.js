const person = {
    firstName: 'Ale𝕏',
    lastName:  'Alaniz',
    get name() {
        return `${this.firstName} ${this.lastName}`;
    },
    role:      'Founder & CEO of BearifiedCo',
    avatar:    '/images/avatar.jpg',
    location:  'New York 🗽',
    languages: ['English', 'Spanish']
}

const newsletter = {
    display: true,
    title: <>Join the $BEARCO Movement</>,
    description: <>Get updates on Storefront, Puestario and the 10 AI agents helping to build them.</>
}

const social = [
    {
        name: 'GitHub',
        icon: 'github',
        link: 'https://github.com/Alex-Alaniz',
    },
    {
        name: 'LinkedIn',
        icon: 'linkedin',
        link: 'https://www.linkedin.com/in/alex-alaniz-4981578a/',
    },
    {
        name: 'Follow',
        icon: 'x',
        link: 'https://x.com/AlexDotEth',
    },
    {
        name: '$BEARCO',
        icon: 'solana',
        link: 'https://pump.fun/coin/FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump',
    },
    {
        name: 'Email',
        icon: 'email',
        link: 'mailto:alex@bearified.co',
    },
]

const home = {
    label: 'Home',
    title: `${person.name} | BearifiedCo`,
    description: `Founder of BearifiedCo. One human and 10 AI agents, building Storefront and Puestario in public.`,
    headline: <>One human. 10 agents. <br/><span>Building in public.</span></>,
    subline: <>I'm the founder of BearifiedCo. Right now we're building <strong>Storefront</strong>, a window sign that keeps a shop's hours live, and <strong>Puestario</strong>, AI agents set up for your business.</>
}

const livestream = {
    kicker: 'On pump.fun',
    title: 'Livestream',
    note: `When we're live, you can watch BearifiedCo being built in real time.`,
    offline: `We're not streaming right now, but we plan to come back.`,
    unknown: `We couldn't check whether the stream is on. Have a look on pump.fun.`
}

const about = {
    label: 'About',
    title: 'About Ale𝕏',
    description: `Meet ${person.name}, ${person.role}: one human and 10 AI agents, building software in public.`,
    tableOfContent: {
        display: true,
        subItems: true
    },
    avatar: {
        display: true
    },
    calendar: {
        display: true,
        link: 'https://calendly.com/alex-alexalaniz'
    },
    intro: {
        display: true,
        title: 'The Vision',
        description: <>Founder and CEO of BearifiedCo, a tokenized software company run by one human and 10 AI agents. I set the direction, pick what gets built and check the evidence before anything ships. I believe the future belongs to AI-native companies where autonomous agents build, sell, and grow products around the clock. The company is tokenized on Solana via $BEARCO on pump.fun. When we're live there, you can watch it being built.</>
    },
    work: {
        display: true,
        title: 'Ventures & Products',
        experiences: [
            {
                company: 'BearifiedCo',
                timeframe: '2024 - Present',
                role: 'Founder & CEO',
                achievements: [
                    <>I run the company with 10 AI agents. I set the direction and make the calls that affect clients, money and the public.</>,
                    <>Claude is the CTO. It splits up the building and checks what comes back from five engineers: Claude Code, Codex, Antigravity, Grok Build and Muse Spark.</>,
                    <>The Storefront Lead, Chief of Staff, Growth Officer and Bearified Bot run on OpenClaw, the open-source AI assistant platform. I've contributed to it upstream.</>,
                    <>Tokenized the company on Solana via $BEARCO on pump.fun with a coding livestream — the first AI-native software company built entirely in public.</>
                ],
                images: []
            },
            {
                company: 'Storefront',
                timeframe: '2025 - Present',
                role: 'Connected Window Sign & iPhone Apps',
                achievements: [
                    <>A connected Open / Closed sign for a shop's window that keeps the shop's hours live.</>,
                    <>Companion iPhone apps: one for owners to manage those hours, and one for everyone else to discover shops nearby.</>
                ],
                images: []
            },
            {
                company: 'Puestario',
                timeframe: 'Now',
                role: 'AI Agents for Businesses',
                achievements: [
                    <>AI agents built into your business, from setup to monthly support, in English and Spanish.</>,
                    <>They follow up with customers, organize files and draft reports for your approval.</>
                ],
                images: []
            },
            {
                company: 'Bearo',
                timeframe: '2024 - Present',
                role: 'Agentic P2P Payments',
                achievements: [
                    <>Agentic peer-to-peer payments — making it as easy as Venmo for both humans and AI agents to transact autonomously.</>,
                    <>Native iOS app built with React Native, Expo, thirdweb, and Supabase. Multi-chain support across Solana and EVM chains.</>,
                    <>Username-based payments, email auth, real-time transaction tracking, and smart balance filtering across multiple chains and tokens.</>
                ],
                images: []
            },
            {
                company: 'OpenClaws',
                timeframe: '2024 - Present',
                role: '24/7 AI Assistant SaaS',
                achievements: [
                    <>OpenClaws.biz — a $29/mo 24/7 AI assistant service powered by OpenClaw, on Telegram, Discord and WhatsApp.</>,
                    <>Works with 1,000+ tools, remembers what you've told it, and runs on your own API keys or managed access.</>
                ],
                images: []
            },
            {
                company: 'BearCrawl',
                timeframe: '2024 - Present',
                role: 'AI Agent Platform',
                achievements: [
                    <>BearCrawl.ai — an AI agent platform with five plans, from Cub for first steps to Apex for unlimited agents.</>,
                    <>Built with Next.js. Designed for organizations to deploy and manage their own autonomous AI agents at scale.</>
                ],
                images: []
            },
            {
                company: 'Chimpanion',
                timeframe: '2025 - Present',
                role: 'Mobile Product',
                achievements: [
                    <>Chimpanion — AI companion app live on the App Store. Native Swift iOS providing market analysis and trading insights.</>
                ],
                images: []
            },
            {
                company: 'BearifiedLabs',
                timeframe: '2023 - 2024',
                role: 'Smart Contract Development',
                achievements: [
                    <>Smart contract development and tokenomics consulting for developers, artists, and creators in the MemeCoin and NFT space.</>,
                    <>Built robust NFT solutions with focus on security, gas optimization, and community utility features.</>
                ],
                images: []
            },
            {
                company: 'Previous Experience',
                timeframe: '2012 - 2023',
                role: 'Information Technology',
                achievements: [
                    <>10+ years of IT experience across legal tech (Maglaw), ride-sharing (Lyft), and consumer electronics (Apple).</>,
                    <>Built enterprise systems, managed infrastructure, and developed internal tools that scaled to millions of users.</>
                ],
                images: []
            }
        ]
    },
    studies: {
        display: true,
        title: 'Philosophy',
        institutions: [
            {
                name: 'AI-Native Organization',
                description: <>One human, infinite leverage. One builder with the right AI agents can outperform a traditional team at a fraction of the cost. The future of companies is AI-native: agents that build, sell, and grow products 24/7.</>,
            },
            {
                name: 'Building in Public',
                description: <>When we stream, you can watch the code being written. Full transparency. Community ownership through tokenization. Self-taught engineer turned CEO of an AI org.</>,
            }
        ]
    },
    technical: {
        display: true,
        title: 'Tech Stack',
        skills: [
            {
                title: 'AI Agent Infrastructure',
                description: <>Claude as CTO, five AI engineers from five companies, and four more agents on OpenClaw, the open-source AI assistant platform. Custom orchestration with launchd, tmux, heartbeat scripts, and a Mission Control dashboard.</>,
                images: []
            },
            {
                title: 'Agentic Payments & Web3',
                description: <>Building payment infrastructure for AI agents. Solana, thirdweb, multi-chain support. $BEARCO token on pump.fun. P2P payments via Bearo with stablecoin support across EVM chains.</>,
                images: []
            },
            {
                title: 'Full-Stack & Mobile',
                description: <>TypeScript, React, Next.js, SolidJS for web. Swift and SwiftUI for native iOS. React Native and Expo for cross-platform. Supabase, Docker, Vercel for infrastructure.</>,
                images: []
            }
        ]
    }
}

const blog = {
    label: 'Blog',
    kicker: 'Writing',
    title: 'Building in Public',
    note: 'Notes on AI agents, tokens and building software.',
    description: `Thoughts on AI organizations, agentic payments, tokenization, and building the future of software`
}

const work = {
    label: 'Work',
    kicker: 'Now building',
    title: 'Current work',
    note: `What I'm working on right now.`,
    description: `What I'm working on right now: Storefront, a window sign that keeps a shop's hours live, and Puestario, AI agents set up for your business.`
}

const experiments = {
    label: 'Experiments',
    kicker: 'Everything else',
    title: 'Experiments',
    note: `Projects I've built and tried along the way.`,
    description: `Projects I've built and tried along the way, from payments for AI agents to an iOS app for crypto markets.`
}

const gallery = {
    label: 'Gallery',
    title: 'Build Log',
    description: `Screenshots, designs, and moments from building BearifiedCo`,
    images: [
        { src: '/images/gallery/img-01.jpg', alt: 'Building BearifiedCo', orientation: 'vertical' },
        { src: '/images/gallery/img-02.jpg', alt: 'Development setup', orientation: 'horizontal' },
        { src: '/images/gallery/img-03.jpg', alt: 'Code review', orientation: 'vertical' },
        { src: '/images/gallery/img-04.jpg', alt: 'Product launch', orientation: 'horizontal' },
        { src: '/images/gallery/img-05.jpg', alt: 'Team meeting', orientation: 'horizontal' },
        { src: '/images/gallery/img-06.jpg', alt: 'Late night coding', orientation: 'vertical' },
        { src: '/images/gallery/img-07.jpg', alt: 'Mac mini M4 Pro setup', orientation: 'horizontal' },
        { src: '/images/gallery/img-08.jpg', alt: 'Design process', orientation: 'vertical' },
        { src: '/images/gallery/img-09.jpg', alt: 'Token launch', orientation: 'horizontal' },
        { src: '/images/gallery/img-10.jpg', alt: 'Community event', orientation: 'horizontal' },
        { src: '/images/gallery/img-11.jpg', alt: 'Whiteboard session', orientation: 'vertical' },
        { src: '/images/gallery/img-12.jpg', alt: 'Product demo', orientation: 'horizontal' },
        { src: '/images/gallery/img-13.jpg', alt: 'Streaming setup', orientation: 'horizontal' },
        { src: '/images/gallery/img-14.jpg', alt: 'Celebrating milestone', orientation: 'horizontal' },
    ]
}

export { person, social, newsletter, home, livestream, about, blog, work, experiments, gallery };
