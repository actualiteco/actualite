import React, { FC, ReactNode, useEffect, useRef } from 'react';
import Button from '@components/shared/Button/Button';
import DateSeparator from '@components/shared/DateSeparator/DateSeparator';
import EmptyState from '@components/shared/EmptyState/EmptyState';
import PostCard from '@components/post/PostCard/PostCard';
import PostListSkeleton from './PostListSkeleton';
import type { Post } from '@models/api.types';
import styles from './PostList.module.scss';

interface PostListProps {
    posts: Post[];
    isLoading: boolean;
    error: string | null;
    hasMore: boolean;
    loadedOnce: boolean;
    currentUserId: string | null;
    mode?: 'infinite' | 'button';
    emptyTitle: string;
    emptyText?: string;
    emptyAction?: ReactNode;
    compactEmpty?: boolean;
    showParentLink?: boolean;
    groupByDay?: boolean;
    threaded?: boolean;
    highlight?: string;
    onLoadMore: () => void;
    onPostChange: (post: Post) => void;
    onPostDeleted: (postId: string) => void;
}

const dayKey = (iso?: string): string => {
    if (!iso) {
        return '';
    }
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '' : date.toDateString();
};

const Sentinel: FC<{
    onVisible: () => void;
    watch: number;
}> = ({ onVisible, watch }) => {
    const ref = useRef<HTMLDivElement>(null);
    const callback = useRef(onVisible);

    callback.current = onVisible;

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    callback.current();
                }
            },
            { rootMargin: '200px' },
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, [watch]);

    return (
        <div
            ref={ref}
            className={styles.sentinel}
            aria-hidden="true"
        />
    );
};

const PostList: FC<PostListProps> = ({
    posts,
    isLoading,
    error,
    hasMore,
    loadedOnce,
    currentUserId,
    mode = 'infinite',
    emptyTitle,
    emptyText,
    emptyAction,
    compactEmpty = false,
    showParentLink = false,
    groupByDay = false,
    threaded = false,
    highlight,
    onLoadMore,
    onPostChange,
    onPostDeleted,
}) => {
    const isEmpty = loadedOnce && posts.length === 0;
    const isInitialLoading = isLoading && !loadedOnce && posts.length === 0;
    let lastDay = '';

    const cards = posts.map((post, index) => {
        const currentDay = dayKey(post.created_at);
        const showSeparator = groupByDay && currentDay !== '' && currentDay !== lastDay;
        const nextPost = posts[index + 1];
        const nextDay = nextPost ? dayKey(nextPost.created_at) : '';
        const hideBottomBorder =
            groupByDay &&
            currentDay !== '' &&
            nextDay !== '' &&
            nextDay !== currentDay;
        lastDay = currentDay;

        return (
            <React.Fragment key={post.id}>
                {showSeparator && <DateSeparator iso={post.created_at} />}
                <PostCard
                    post={post}
                    currentUserId={currentUserId}
                    showParentLink={showParentLink}
                    highlight={highlight}
                    hideBottomBorder={threaded || hideBottomBorder}
                    onChange={onPostChange}
                    onDeleted={onPostDeleted}
                />
            </React.Fragment>
        );
    });

    return (
        <div>
            {threaded ? <div className={styles.threadedList}>{cards}</div> : cards}

            {isInitialLoading && <PostListSkeleton />}

            {isEmpty &&
                (compactEmpty ? (
                    <p className={styles.compactEmpty}>{emptyTitle}</p>
                ) : (
                    <EmptyState title={emptyTitle}>
                        {emptyText && <p>{emptyText}</p>}
                        {emptyAction && <div className={styles.emptyAction}>{emptyAction}</div>}
                    </EmptyState>
                ))}

            {isLoading && !isInitialLoading && (
                <div className={styles.status}>Загрузка…</div>
            )}

            {error && (
                <div className={styles.more}>
                    <div>
                        <p className={`${styles.status} ${styles.error}`}>
                            {error}
                        </p>
                        <Button variant="outlined" onClick={onLoadMore}>
                            Повторить
                        </Button>
                    </div>
                </div>
            )}

            {!error &&
                !isLoading &&
                hasMore &&
                mode === 'infinite' &&
                posts.length > 0 && (
                    <Sentinel
                        onVisible={onLoadMore}
                        watch={posts.length}
                    />
                )}

            {!error &&
                !isLoading &&
                hasMore &&
                mode === 'button' &&
                posts.length > 0 && (
                    <div className={styles.more}>
                        <Button variant="outlined" onClick={onLoadMore}>
                            Показать ещё
                        </Button>
                    </div>
                )}
        </div>
    );
};

export default PostList;
