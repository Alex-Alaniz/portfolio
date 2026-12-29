import Link from 'next/link';

import { postsOn } from '@/app/utils';
import { Flex, Grid, Heading, Text } from '@/once-ui/components';

import styles from '@/app/blog/components/Posts.module.scss';

interface PostsProps {
    shownOn: string; // The address of the page that shows these cards: it decides which posts may be among them
    range?: [number] | [number, number];
    columns?: '1' | '2' | '3';
}

export function Posts({
    shownOn,
    range,
    columns = '1'
}: PostsProps) {
    let allBlogs = postsOn(shownOn);

    const sortedBlogs = allBlogs.sort((a, b) => {
        return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
    });

    const displayedBlogs = range
        ? sortedBlogs.slice(
              range[0] - 1,
              range.length === 2 ? range[1] : sortedBlogs.length 
          )
        : sortedBlogs;

    const firstNumber = range ? range[0] : 1;

    // Never more columns than posts: two posts fill the row, instead of leaving a third of it empty.
    const shownColumns = Math.min(Number(columns), displayedBlogs.length);

    return (
        <>
            { displayedBlogs.length > 0 && (
                <Grid
                    columns={`repeat(${shownColumns}, 1fr)`} tabletColumns={shownColumns === 1 ? '1col' : '2col'} mobileColumns="1col"
                    fillWidth gap="24">
                    {displayedBlogs.map((post, index) => (
                        <article key={post.slug} className={styles.card}>
                            <Flex
                                justifyContent="space-between" alignItems="baseline"
                                marginBottom="32"
                                className={styles.meta}>
                                <Text>
                                    No. {String(firstNumber + index).padStart(2, '0')}
                                </Text>
                                <time dateTime={post.metadata.publishedAt}>
                                    {post.metadata.publishedAt.replace(/-/g, '.')}
                                </time>
                            </Flex>
                            <Heading as="h3" className={styles.title}>
                                <Link href={`/blog/${post.slug}`} className={styles.link}>
                                    {post.metadata.title}
                                </Link>
                            </Heading>
                            <div className={styles.divider}/>
                            <Text as="p" className={styles.summary}>
                                {post.metadata.summary}
                            </Text>
                        </article>
                    ))}
                </Grid>
            )}
        </>
    );
}
