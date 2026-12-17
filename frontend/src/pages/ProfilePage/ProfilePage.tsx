import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import AppLayout from '@components/layout/AppLayout/AppLayout';
import PostList from '@components/post/PostList/PostList';
import Button from '@components/shared/Button/Button';
import FollowListModal, {
    type FollowListKind,
} from '@components/profile/FollowListModal/FollowListModal';
import ProfileEditor from '@components/profile/ProfileEditor/ProfileEditor';
import ProfileError from '@components/profile/ProfileError/ProfileError';
import ProfileHeader from '@components/profile/ProfileHeader/ProfileHeader';
import ProfileSkeleton from '@components/profile/ProfileSkeleton/ProfileSkeleton';

import { usePaginatedPosts } from '@hooks/usePaginatedPosts';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { PostService } from '@services/PostService';
import { ProfileService } from '@services/ProfileService';

import { useAuthStore } from '@stores/useAuthStore';
import { useComposeStore } from '@stores/useComposeStore';
import { useProfileStore } from '@stores/useProfileStore';

import { getApiErrorMessage, parseApiError } from '@utils/error.utils';

const ProfilePage = () => {
    const { id } = useParams<{ id: string }>();

    const userId = useAuthStore((state) => state.userId);
    const email = useAuthStore((state) => state.email);
    const logout = useAuthStore((state) => state.logout);
    const openCompose = useComposeStore((state) => state.open);

    const profile = useProfileStore((state) => state.profile);
    const status = useProfileStore((state) => state.status);
    const error = useProfileStore((state) => state.error);
    const isFollowPending = useProfileStore((state) => state.isFollowPending);

    const fetchProfile = useProfileStore((state) => state.fetchProfile);
    const toggleFollow = useProfileStore((state) => state.toggleFollow);
    const setProfile = useProfileStore((state) => state.setProfile);
    const reset = useProfileStore((state) => state.reset);

    const isOwn = !id || id === userId;

    useDocumentTitle(profile?.username ? `@${profile.username}` : 'Профиль');

    const [reloadKey, setReloadKey] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [followList, setFollowList] = useState<FollowListKind | null>(null);
    const followChangedRef = useRef(false);

    useEffect(() => {
        void fetchProfile(isOwn ? undefined : id);

        return () => {
            reset();
        };
    }, [id, isOwn, reloadKey, fetchProfile, reset]);

    useEffect(() => {
        setIsEditing(false);
    }, [id, isOwn]);

    const profileId = profile?.id || undefined;

    const posts = usePaginatedPosts(
        (page, pageSize) =>
            PostService.getUserPosts(profileId as string, page, pageSize),
        profileId,
        Boolean(profileId && status === 'success'),
    );

    const handleToggleFollow = async () => {
        try {
            await toggleFollow();
        } catch (error) {
            toast.error(
                parseApiError(error).status === 429
                    ? 'Достигнут лимит подписок (50 в час). Попробуйте позже'
                    : getApiErrorMessage(
                          error,
                          'Не удалось выполнить действие',
                      ),
            );
        }
    };

    const handleCloseFollowList = () => {
        setFollowList(null);

        if (followChangedRef.current && isOwn) {
            ProfileService.getMe()
                .then(setProfile)
                .catch(() => undefined);
        }
        followChangedRef.current = false;
    };

    const handleRetry = () => {
        setReloadKey((key) => key + 1);
    };

    const handleLogout = () => {
        logout();
        toast.info('Вы вышли из аккаунта');
    };

    return (
        <AppLayout
            title="Профиль"
            showBack={Boolean(id) && !isOwn}
        >
            {(status === 'idle' || status === 'loading') && (
                <ProfileSkeleton />
            )}

            {status === 'error' && error && (
                <ProfileError
                    error={error}
                    onRetry={handleRetry}
                />
            )}

            {status === 'success' && profile && (
                <>
                    {isOwn && isEditing ? (
                        <ProfileEditor
                            profile={profile}
                            email={email}
                            onCancel={() => setIsEditing(false)}
                            onSaved={() => setIsEditing(false)}
                        />
                    ) : (
                        <ProfileHeader
                            profile={profile}
                            isOwn={isOwn}
                            email={email}
                            isFollowBusy={isFollowPending}
                            onEdit={() => setIsEditing(true)}
                            onToggleFollow={handleToggleFollow}
                            onShowFollowers={() => setFollowList('followers')}
                            onShowFollowing={() => setFollowList('following')}
                            onLogout={isOwn ? handleLogout : undefined}
                        />
                    )}

                    <PostList
                        posts={posts.posts}
                        isLoading={posts.isLoading}
                        error={posts.error}
                        hasMore={posts.hasMore}
                        loadedOnce={posts.loadedOnce}
                        currentUserId={userId}
                        emptyTitle="Постов пока нет"
                        emptyAction={
                            isOwn ? (
                                <Button onClick={openCompose}>
                                    Написать первый пост
                                </Button>
                            ) : undefined
                        }
                        showParentLink
                        groupByDay
                        onLoadMore={posts.loadMore}
                        onPostChange={posts.update}
                        onPostDeleted={posts.remove}
                    />

                    {followList && profile.id && (
                        <FollowListModal
                            open
                            kind={followList}
                            profileId={profile.id}
                            currentUserId={userId}
                            onClose={handleCloseFollowList}
                            onFollowChanged={() => {
                                followChangedRef.current = true;
                            }}
                        />
                    )}
                </>
            )}
        </AppLayout>
    );
};

export default ProfilePage;