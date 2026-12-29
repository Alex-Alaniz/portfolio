import { Flex } from "@/once-ui/components";
import MasonryGrid from "./components/MasonryGrid";
import { isOpen, RouteGuard } from "@/app/components/RouteGuard";
import { baseURL, gallery, person } from "../resources";

export async function generateMetadata() {
	if (!await isOpen('/gallery')) {
		return {}; // The site's own title and summary
	}

	const title = gallery.title;
	const description = gallery.description;
	const ogImage = `${baseURL}${person.avatar}`;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			type: 'website',
			url: `${baseURL}/gallery`,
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

export default function Page() {
    return (
        <RouteGuard path="/gallery">
            <Gallery/>
        </RouteGuard>
    );
}

function Gallery() {
    return (
        <Flex fillWidth>
            <script
				type="application/ld+json"
				suppressHydrationWarning
				dangerouslySetInnerHTML={{
					__html: JSON.stringify({
						'@context': 'https://schema.org',
						'@type': 'ImageGallery',
						name: gallery.title,
						description: gallery.description,
						url: `${baseURL}/gallery`,
						image: gallery.images.map((image) => ({
                            '@type': 'ImageObject',
                            url: `${baseURL}${image.src}`,
                            description: image.alt,
                        })),
						author: {
							'@type': 'Person',
							name: person.name,
                            image: {
								'@type': 'ImageObject',
								url: `${baseURL}${person.avatar}`,
							},
						},
					}),
				}}
			/>
            <MasonryGrid images={gallery.images}/>
        </Flex>
    );
}