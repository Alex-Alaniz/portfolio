import { getPosts } from '@/app/utils';
import { Flex } from '@/once-ui/components';
import { Projects } from '@/app/work/components/Projects';
import { baseURL, person, work } from '../resources';

export function generateMetadata() {
	const title = work.title;
	const description = work.description;
	const ogImage = `https://raw.githubusercontent.com/devAlexDotEth/portfolio/refs/heads/main/public/images/avatar.jpg`;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			type: 'website',
			url: `${baseURL}/work`,
			images: [
				{
					url: ogImage,
					alt: title,
				},
			],
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			images: [ogImage],
		},
	};
}

export default function Work() {
    let allProjects = getPosts(['src', 'app', 'work', 'projects']);

    return (
        <Flex
			fillWidth maxWidth="m"
			direction="column">
            <script
                type="application/ld+json"
                suppressHydrationWarning
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        headline: work.title,
                        description: work.description,
                        url: `${baseURL}/work`,
                        image: `${baseURL}/og?title=Design%20Projects`,
                        author: {
                            '@type': 'Person',
                            name: person.name,
                        },
                        hasPart: allProjects.map(project => ({
                            '@type': 'CreativeWork',
                            headline: project.metadata.title,
                            description: project.metadata.summary,
                            url: `${baseURL}/work/${project.slug}`,
                            image: project.metadata.image
                                ? `${baseURL}${project.metadata.image}`
                                : `${baseURL}/og?title=${encodeURIComponent(project.metadata.title)}`,
                        })),
                    }),
                }}
            />
            <Projects/>
        </Flex>
    );
}