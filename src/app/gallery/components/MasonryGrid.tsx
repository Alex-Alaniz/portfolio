"use client";

import { useEffect, useState } from 'react';
import classNames from 'classnames';
import Masonry from 'react-masonry-css';
import { SmartImage } from "@/once-ui/components";
import styles from "@/app/gallery/Gallery.module.scss";

// The pictures come from the gallery's page, not from src/app/resources: an import here would send those files,
// with every page's texts in them, to every visitor.
interface MasonryGridProps {
    images: { src: string; alt: string; orientation: string }[];
}

export default function MasonryGrid({ images }: MasonryGridProps) {
    const [ready, setReady] = useState(false);

    useEffect(() => setReady(true), []);

    const breakpointColumnsObj = {
        default: 4,
        1440: 3,
        1024: 2,
        560: 1
    };

    return (
        <Masonry
            breakpointCols={breakpointColumnsObj}
            className={classNames(styles.masonryGrid, !ready && styles.waiting)}
            columnClassName={styles.masonryGridColumn}>
            {images.map((image, index) => (
                <SmartImage
                    key={index}
                    radius="m"
                    aspectRatio={image.orientation === "horizontal" ? "16 / 9" : "9 / 16"}
                    src={image.src}
                    alt={image.alt}
                    className={styles.gridItem}
                />
            ))}
        </Masonry>
    );
}