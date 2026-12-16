import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import Modal from '@components/shared/Modal/Modal';
import { usePaginatedUsers } from '@hooks/usePaginatedUsers';
import type { SearchUser } from '@models/Search';
import { getProfilePath } from '@router/paths';
import { ProfileService } from '@services/ProfileService';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import styles from './FollowListModal.module.scss';

export type FollowListKind = 'followers' | 'following';

interface FollowListModalProps {
    open: boolean;
    kind: FollowListKind;
    profileId: string;
    currentUserId: string | null;
    onClose: () => void;
    onFollowChanged: () => void;
}

const TEXTS: Record<FollowListKind, { title: string; empty: string }> = {
    followers: { title: 'Подписчики', empty: 'Подписчиков пока нет' },
    following: { title: 'Подписки', empty: 'Подписок пока нет' },
};

const getDisplayName = (user: SearchUser): string => user.displayName?.trim() || user.username;

interface FollowToggleProps {
    user: SearchUser;
    onChanged: () => void;
    onStale: () => void;
}

const FollowToggle = ({ user, onChanged, onStale }: FollowToggleProps) => {
    const [isFollowing, setIsFollowing] = useState(user.isFollowing);
    const [isPending, setIsPending] = useState(false);

    const handleClick = async () => {
        if (isPending) {
            return;
        }

        const next = !isFollowing;
        setIsPending(true);

        try {
            if (next) {
                await ProfileService.follow(user.id);
            } else {
                await ProfileService.unfollow(user.id);
            }
            setIsFollowing(next);
            onChanged();
        } catch (error) {
            const { status } = parseApiError(error);

            if (status === 400) {
                toast.info('Состояние подписки обновлено');
                onStale();
            } else if (status === 429) {
                toast.error('Достигнут лимит подписок (50 в час). Попробуйте позже');
            } else {
                toast.error(getApiErrorMessage(error, 'Не удалось выполнить действие'));
            }
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Button
            variant={isFollowing ? 'outlined' : 'contained'}
            onClick={handleClick}
            disabled={isPending}
            className={styles.followButton}
            aria-label={`${isFollowing ? 'Отписаться от' : 'Подписаться на'} @${user.username}`}
        >
            {isFollowing ? 'Отписаться' : 'Подписаться'}
        </Button>
    );
};

const FollowListModal = ({
    open,
    kind,
    profileId,
    currentUserId,
    onClose,
    onFollowChanged,
}: FollowListModalProps) => {
    const { title, empty } = TEXTS[kind];

    const list = usePaginatedUsers(
        (page, pageSize) =>
            kind === 'followers'
                ? ProfileService.getFollowers(profileId, page, pageSize)
                : ProfileService.getFollowing(profileId, page, pageSize),
        `${profileId}:${kind}`,
        open,
    );

    const showSkeleton = !list.loadedOnce && list.isLoading;
    const showEmpty = list.loadedOnce && !list.isLoading && list.users.length === 0;

    return (
        <Modal open={open} onClose={onClose} labelledBy="follow-list-title">
            <h1 id="follow-list-title" className={styles.title}>{title}</h1>

            {showSkeleton && (
                <div className={styles.skeletonList} role="status" aria-label="Загрузка списка">
                    {[0, 1, 2].map((item) => (
                        <div className={styles.skeletonRow} key={item}>
                            <div className={styles.skeletonAvatar} />
                            <div className={styles.skeletonName} />
                        </div>
                    ))}
                </div>
            )}

            {list.users.length > 0 && (
                <ul className={styles.list}>
                    {list.users.map((user) => {
                        const name = getDisplayName(user);

                        return (
                            <li className={styles.item} key={user.id}>
                                <Link
                                    to={getProfilePath(user.id)}
                                    className={styles.profileLink}
                                    onClick={onClose}
                                >
                                    <Avatar url={user.avatarUrl} name={name} size={40} />
                                    <span className={styles.info}>
                                        <span className={styles.name}>{name}</span>
                                        <span className={styles.username}>@{user.username}</span>
                                    </span>
                                </Link>

                                {currentUserId && user.id !== currentUserId && (
                                    <FollowToggle
                                        user={user}
                                        onChanged={onFollowChanged}
                                        onStale={list.reload}
                                    />
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            {showEmpty && <p className={styles.message}>{empty}</p>}

            {list.error && (
                <div className={styles.message} role="alert">
                    <p>{list.error}</p>
                    <Button
                        variant="text"
                        onClick={list.users.length > 0 ? list.loadMore : list.reload}
                    >
                        Повторить
                    </Button>
                </div>
            )}

            {list.hasMore && list.users.length > 0 && !list.error && (
                <div className={styles.more}>
                    <Button variant="text" onClick={list.loadMore} isLoading={list.isLoading}>
                        Показать ещё
                    </Button>
                </div>
            )}
        </Modal>
    );
};

export default FollowListModal;
