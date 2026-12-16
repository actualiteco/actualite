import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import PostActionsMenu from '@components/post/PostActionsMenu/PostActionsMenu';
import Avatar from '@components/shared/Avatar/Avatar';
import HighlightText from '@components/shared/HighlightText/HighlightText';
import Icon from '@components/shared/Icon/Icon';
import Lightbox from '@components/shared/Lightbox/Lightbox';
import Tooltip from '@components/shared/Tooltip/Tooltip';
import { PostService } from '@services/PostService';
import { useAuthStore } from '@stores/useAuthStore';
import { getHashtagSearchPath, getPostPath, getProfilePath } from '@router/paths';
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
    onChange: (post: Post) => void;
    onDeleted: (postId: string) => void;
}

const PostCard: FC<PostCardProps> = ({
    post,
    currentUserId,
    showParentLink = false,
    highlight,
    variant = 'feed',
    onChange,
    onDeleted,
}) => {
    const [isLikeBusy, setIsLikeBusy] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isImageFailed, setIsImageFailed] = useState(false);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    // Pop-анимация только по действию пользователя, не при монтировании
    const [isLikePopping, setIsLikePopping] = useState(false);

    const authUserId = useAuthStore((state) => state.userId);
    const authAvatarUrl = useAuthStore((state) => state.avatarUrl);

    if (!post.id) {
        return null;
    }
    const postId = post.id;
    const isOwn = Boolean(currentUserId) && post.user_id === currentUserId;
    const authorName = post.display_name || post.username || '';
    const avatarUrl =
        authUserId && post.user_id === authUserId
            ? authAvatarUrl || post.avatar_url
            : post.avatar_url;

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
            <article className={`${styles.card} ${variant === 'article' ? styles.cardArticle : ''}`}>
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
                            {post.username && <span className={styles.meta}>@{post.username}</span>}
                            <Tooltip content={formatFullDate(post.created_at)}>
                                <time className={styles.meta} dateTime={post.created_at}>
                                    {formatRelativeTime(post.created_at ?? '')}
                                </time>
                            </Tooltip>
                        </div>
                        {isOwn && <PostActionsMenu isDeleting={isDeleting} onDelete={handleDelete} />}
                    </div>

                    {shouldShowParentLink && parentPreview && (
                        <Link
                            to={getPostPath(post.parent_id!)}
                            className={styles.replyTo}
                            viewTransition
                        >
                            <Icon name="reply" size={12} />
                            <span>В ответ на пост: "{parentPreview}"</span>
                        </Link>
                    )}

                    <Link to={getPostPath(postId)} className={styles.content} viewTransition>
                        <HighlightText text={post.content ?? ''} query={highlight} />
                    </Link>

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
                                    // Кэшированные картинки могут не дать событие load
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

                    {post.tags && post.tags.length > 0 && (
                        <div className={styles.tags}>
                            {post.tags.map((tag) => (
                                <Link
                                    key={tag}
                                    to={getHashtagSearchPath(tag)}
                                    className={styles.tag}
                                >
                                    #{tag}
                                </Link>
                            ))}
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

                        <Tooltip content="Скопировать ссылку">
                            <button
                                type="button"
                                className={`${styles.action} ${styles.copyAction}`}
                                onClick={handleCopyLink}
                                aria-label="Скопировать ссылку"
                            >
                                <Icon name="link" size={16} />
                            </button>
                        </Tooltip>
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
