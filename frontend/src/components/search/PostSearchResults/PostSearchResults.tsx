import PostList from '@components/post/PostList/PostList';
import { usePaginatedPosts } from '@hooks/usePaginatedPosts';
import type { PostsPage } from '@models/api.types';

interface PostSearchResultsProps {
    fetchPage: (page: number, pageSize: number) => Promise<PostsPage>;
    currentUserId: string | null;
    emptyTitle: string;
    emptyText?: string;
}

const PostSearchResults = ({
    fetchPage,
    currentUserId,
    emptyTitle,
    emptyText,
}: PostSearchResultsProps) => {
    const feed = usePaginatedPosts(fetchPage, undefined);

    return (
        <PostList
            posts={feed.posts}
            isLoading={feed.isLoading}
            error={feed.error}
            hasMore={feed.hasMore}
            loadedOnce={feed.loadedOnce}
            currentUserId={currentUserId}
            emptyTitle={emptyTitle}
            emptyText={emptyText}
            compactEmpty
            showParentLink
            onLoadMore={feed.loadMore}
            onPostChange={feed.update}
            onPostDeleted={feed.remove}
        />
    );
};

export default PostSearchResults;
