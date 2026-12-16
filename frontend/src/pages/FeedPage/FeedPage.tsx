import React, { useEffect, useRef } from 'react';
import AppLayout from '@components/layout/AppLayout/AppLayout';
import ComposerTrigger from '@components/post/ComposerTrigger/ComposerTrigger';
import PostList from '@components/post/PostList/PostList';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { usePaginatedPosts } from '@hooks/usePaginatedPosts';
import { PostService } from '@services/PostService';
import { useAuthStore } from '@stores/useAuthStore';
import { useComposeStore } from '@stores/useComposeStore';
import { formatIssueDate } from '@utils/time.utils';

const FeedPage = () => {
    const userId = useAuthStore((state) => state.userId);
    const feed = usePaginatedPosts(PostService.getFeed, undefined);
    const lastCreated = useComposeStore((state) => state.lastCreated);
    const createdTick = useComposeStore((state) => state.createdTick);
    const initialTick = useRef(createdTick);

    useDocumentTitle('Главная');

    useEffect(() => {
        if (createdTick <= initialTick.current || !lastCreated) {
            return;
        }

        initialTick.current = createdTick;
        feed.prepend(lastCreated);
        // feed намеренно не в зависимостях: подписка только на факт публикации из композера
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [createdTick, lastCreated]);

    return (
        <AppLayout title="Главная" meta={formatIssueDate()}>
            <ComposerTrigger />
            <PostList
                posts={feed.posts}
                isLoading={feed.isLoading}
                error={feed.error}
                hasMore={feed.hasMore}
                loadedOnce={feed.loadedOnce}
                currentUserId={userId}
                groupByDay
                emptyTitle="Пока здесь пусто"
                emptyText="Подпишитесь на авторов или опубликуйте первый пост."
                showParentLink
                onLoadMore={feed.loadMore}
                onPostChange={feed.update}
                onPostDeleted={feed.remove}
            />
        </AppLayout>
    );
};

export default FeedPage;
