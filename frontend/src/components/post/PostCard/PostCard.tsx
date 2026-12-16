import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import PostActionsMenu from '@components/post/PostActionsMenu/PostActionsMenu';
import Avatar from '@components/shared/Avatar/Avatar';
import Icon from '@components/shared/Icon/Icon';
import { PostService } from '@services/PostService';
import { useAuthStore } from '@stores/useAuthStore';
import { getHashtagSearchPath, getPostPath, getProfilePath } from '@router/paths';
import type { Post } from '@models/api.types';
import { getApiErrorMessage } from '@utils/error.utils';
import { formatRelativeTime } from '@utils/time.utils';
import styles from './PostCard.module.scss';
import { truncate } from '@utils/string.utils';

interface PostCardProps {
    post: Post;
    currentUserId: string | null;
    showParentLink?: boolean;
    onChange: (post: Post) => void;
    onDeleted: (postId: string) => void;
}

const PostCard: FC<PostCardProps> = ({
    post,
    currentUserId,
    showParentLink = false,
    onChange,
    onDeleted,
}) => {
    const [isLikeBusy, setIsLikeBusy] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isImageFailed, setIsImageFailed] = useState(false);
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
        <article className={styles.card}>
            {post.user_id ? (
                <Link to={getProfilePath(post.user_id)} aria-label={`Профиль ${authorName}`}>
                    <Avatar url={avatarUrl} name={authorName} />
                </Link>
            ) : (
                <Avatar url={avatarUrl} name={authorName} />
            )}

            <div className={styles.body}>
                <div className={styles.top}>
                    <div className={styles.head}>
                        {post.user_id ? (
                            <Link to={getProfilePath(post.user_id)} className={styles.author}>
                                {authorName}
                            </Link>
                        ) : (
                            <span className={styles.author}>{authorName}</span>
                        )}
                        {post.username && <span className={styles.meta}>@{post.username}</span>}
                        <span className={styles.meta}>{formatRelativeTime(post.created_at ?? '')}</span>
                    </div>
                    {isOwn && <PostActionsMenu isDeleting={isDeleting} onDelete={handleDelete} />}
                </div>

                {shouldShowParentLink && parentPreview && (
                    <Link to={getPostPath(post.parent_id!)} className={styles.replyTo}>
                        <Icon name="reply" size={12} />
                        В ответ на пост: "{parentPreview}"
                    </Link>
                )}

                <Link to={getPostPath(postId)} className={styles.content}>
                    {post.content}
                </Link>

                {post.image_url && !isImageFailed && (
                    <img
                        className={`${styles.image} ${isImageLoaded ? styles.imageLoaded : ''}`}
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
                    />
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
                    >
                        <Icon name="comment" size={16} />
                        <span>Комментарии</span>
                    </Link>

                </div>
            </div>
        </article>
    );
};

export default PostCard;
