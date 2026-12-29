import React, { FC, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import PostActionsMenu from '@components/post/PostActionsMenu/PostActionsMenu';
import PostContent from '@components/post/PostContent/PostContent';
import Avatar from '@components/shared/Avatar/Avatar';
import Icon from '@components/shared/Icon/Icon';
import Lightbox from '@components/shared/Lightbox/Lightbox';
import Tooltip from '@components/shared/Tooltip/Tooltip';
import { PostService } from '@services/PostService';
import { useAuthStore } from '@stores/useAuthStore';
import { getPostPath, getProfilePath } from '@router/paths';
import type { Post } from '@models/api.types';
import { getApiErrorMessage } from '@utils/error.utils';
import { formatFullDate, formatRelativeTime } from '@utils/time.utils';
import styles from './PostCard.module.scss';
import { truncate } from '@utils/string.utils';

interface PostCardProps {
    post: Post;
    currentUserId: string | null;
    showParentLink?: boolean;
    highlight?: string;
    variant?: 'feed' | 'article';
    hideBottomBorder?: boolean;
    onChange: (post: Post) => void;
    onDeleted: (postId: string) => void;
}

const parentUsernameCache = new Map<string, string | null>();
const parentUsernameRequests = new Map<string, Promise<string | null>>();

const fetchParentUsername = (parentId: string): Promise<string | null> => {
    if (parentUsernameCache.has(parentId)) {
        return Promise.resolve(parentUsernameCache.get(parentId) ?? null);
    }

    const pending = parentUsernameRequests.get(parentId);
    if (pending) {
        return pending;
    }

    const request = PostService.getById(parentId)
        .then((parent) => {
            const username = parent.username || null;
            parentUsernameCache.set(parentId, username);
            return username;
        })
        .catch(() => {
            parentUsernameCache.set(parentId, null);
            return null;
        })
        .finally(() => {
            parentUsernameRequests.delete(parentId);
        });

    parentUsernameRequests.set(parentId, request);
    return request;
};

const PostCard: FC<PostCardProps> = ({
    post,
    currentUserId,
    showParentLink = false,
    highlight,
    variant = 'feed',
    hideBottomBorder = false,
    onChange,
    onDeleted,
}) => {
    const [isLikeBusy, setIsLikeBusy] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isImageFailed, setIsImageFailed] = useState(false);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [isLikePopping, setIsLikePopping] = useState(false);
    const [parentUsername, setParentUsername] = useState<string | null>(() =>
        post.parent_id ? parentUsernameCache.get(post.parent_id) ?? null : null,
    );

    useEffect(() => {
        const parentId = post.parent_id;

        if (!showParentLink || !parentId) {
            setParentUsername(null);
            return undefined;
        }

        if (parentUsernameCache.has(parentId)) {
            setParentUsername(parentUsernameCache.get(parentId) ?? null);
            return undefined;
        }

        let cancelled = false;

        fetchParentUsername(parentId).then((username) => {
            if (!cancelled) {
                setParentUsername(username);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [showParentLink, post.parent_id]);

    const authUserId = useAuthStore((state) => state.userId);
    const authAvatarUrl = useAuthStore((state) => state.avatarUrl);
    const authUsername = useAuthStore((state) => state.username);
    const authDisplayName = useAuthStore((state) => state.displayName);

    if (!post.id) {
        return null;
    }
    const postId = post.id;
    const isOwn = Boolean(currentUserId) && post.user_id === currentUserId;
    const isOwnAuthor = Boolean(authUserId) && post.user_id === authUserId;
    const postAuthorName = post.display_name || post.username || '';
    const authorName = isOwnAuthor
        ? authDisplayName?.trim() || authUsername || postAuthorName
        : postAuthorName;
    const authorUsername = isOwnAuthor ? authUsername || post.username : post.username;
    const avatarUrl = isOwnAuthor ? authAvatarUrl || post.avatar_url : post.avatar_url;

    const handleLike = async () => {
        if (isLikeBusy) {
            return;
        }
        setIsLikeBusy(true);
        const wasLiked = Boolean(post.is_liked);
        if (!wasLiked) {
            setIsLikePopping(true);
        }
        onChange({
            ...post,
            is_liked: !wasLiked,
            likes_count: Math.max(0, (post.likes_count ?? 0) + (wasLiked ? -1 : 1)),
        });
        try {
            if (wasLiked) {
                await PostService.unlike(postId);
            } else {
                await PostService.like(postId);
            }
        } catch (error) {
            onChange(post);
            toast.error(getApiErrorMessage(error, 'Не удалось изменить лайк'));
        } finally {
            setIsLikeBusy(false);
        }
    };

    const handleCopyLink = async () => {
        const url = `${window.location.origin}${getPostPath(postId)}`;

        try {
            await navigator.clipboard.writeText(url);
            toast.success('Ссылка скопирована');
        } catch {
            toast.error('Не удалось скопировать ссылку');
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await PostService.remove(postId);
            toast.success('Пост удалён');
            onDeleted(postId);
        } catch (error) {
            setIsDeleting(false);
            toast.error(getApiErrorMessage(error, 'Не удалось удалить пост'));
        }
    };

    const shouldShowParentLink = showParentLink && Boolean(post.parent_id);
    const parentPreview = post.parent_content
        ? truncate(post.parent_content.replace(/\s+/g, ' '), 80)
        : post.parent_id
          ? truncate(post.parent_id, 15)
          : '';

    return (
        <>
            <article
                className={`${styles.card} ${
                    variant === 'article' ? styles.cardArticle : ''
                } ${hideBottomBorder ? styles.cardNoBorder : ''}`}
            >
                {post.user_id ? (
                    <Link
                        to={getProfilePath(post.user_id)}
                        aria-label={`Профиль ${authorName}`}
                        viewTransition
                    >
                        <Avatar url={avatarUrl} name={authorName} />
                    </Link>
                ) : (
                    <Avatar url={avatarUrl} name={authorName} />
                )}

                <div className={styles.body}>
                    <div className={styles.top}>
                        <div className={styles.head}>
                            {post.user_id ? (
                                <Link
                                    to={getProfilePath(post.user_id)}
                                    className={styles.author}
                                    viewTransition
                                >
                                    {authorName}
                                </Link>
                            ) : (
                                <span className={styles.author}>{authorName}</span>
                            )}
                            {authorUsername && (
                                <span className={styles.meta}>@{authorUsername}</span>
                            )}
                            <Tooltip content={formatFullDate(post.created_at)}>
                                <Link
                                    to={getPostPath(postId)}
                                    className={`${styles.meta} ${styles.timeLink}`}
                                    aria-label="Открыть пост"
                                    viewTransition
                                >
                                    <time dateTime={post.created_at}>
                                        {formatRelativeTime(post.created_at ?? '')}
                                    </time>
                                </Link>
                            </Tooltip>
                        </div>
                        <PostActionsMenu
                            canDelete={isOwn}
                            isDeleting={isDeleting}
                            onDelete={handleDelete}
                            onCopyLink={handleCopyLink}
                        />
                    </div>

                    {shouldShowParentLink && parentPreview && (
                        <Link
                            to={getPostPath(post.parent_id!)}
                            className={styles.replyTo}
                            viewTransition
                        >
                            <Icon name="reply" size={12} />
                            <span>
                                {parentUsername
                                    ? `В ответ @${parentUsername}: "${parentPreview}"`
                                    : `В ответ на пост: "${parentPreview}"`}
                            </span>
                        </Link>
                    )}

                    <PostContent
                        content={post.content ?? ''}
                        postPath={getPostPath(postId)}
                        variant={variant}
                        highlight={highlight}
                    />

                    {post.image_url && !isImageFailed && (
                        <button
                            type="button"
                            className={styles.imageButton}
                            onClick={() => setIsLightboxOpen(true)}
                            aria-label="Открыть изображение"
                        >
                            <img
                                className={`${styles.image} ${
                                    isImageLoaded ? styles.imageLoaded : ''
                                }`}
                                src={post.image_url}
                                alt="Изображение к посту"
                                loading="lazy"
                                onLoad={() => setIsImageLoaded(true)}
                                onError={() => setIsImageFailed(true)}
                                ref={(element) => {
                                    if (element?.complete && element.naturalWidth > 0) {
                                        setIsImageLoaded(true);
                                    }
                                }}
                                style={
                                    { viewTransitionName: `post-image-${postId}` } as React.CSSProperties
                                }
                            />
                        </button>
                    )}

                    {post.image_url && isImageFailed && (
                        <div className={styles.imageError} role="img" aria-label="Изображение недоступно">
                            <Icon name="image" size={16} />
                            <span>Изображение недоступно</span>
                        </div>
                    )}

                    <div className={styles.actions}>
                        <button
                            type="button"
                            className={`${styles.action} ${post.is_liked ? styles.liked : ''} ${
                                isLikePopping ? styles.pop : ''
                            }`}
                            onClick={handleLike}
                            disabled={isLikeBusy}
                            aria-pressed={Boolean(post.is_liked)}
                            aria-label={post.is_liked ? 'Убрать лайк' : 'Поставить лайк'}
                            onAnimationEnd={(event) => {
                                if (event.animationName.includes('heartPop')) {
                                    setIsLikePopping(false);
                                }
                            }}
                        >
                            <Icon name="heart" size={16} filled={Boolean(post.is_liked)} />
                            {(post.likes_count ?? 0) > 0 && <span>{post.likes_count}</span>}
                        </button>

                        <Link
                            to={getPostPath(postId)}
                            className={styles.action}
                            aria-label="Комментарии"
                            viewTransition
                        >
                            <Icon name="comment" size={16} />
                            <span>Комментарии</span>
                        </Link>
                    </div>
                </div>
            </article>

            {isLightboxOpen && post.image_url && (
                <Lightbox
                    src={post.image_url}
                    alt="Изображение к посту"
                    onClose={() => setIsLightboxOpen(false)}
                />
            )}
        </>
    );
};

export default PostCard;
