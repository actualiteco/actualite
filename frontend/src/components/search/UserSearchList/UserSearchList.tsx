import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import HighlightText from '@components/shared/HighlightText/HighlightText';
import type { SearchUser } from '@models/Search';
import type { UserSearchStatus } from '@hooks/useUserSearch';
import { getProfilePath } from '@router/paths';
import { ProfileService } from '@services/ProfileService';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import styles from './UserSearchList.module.scss';

interface UserSearchListProps {
    users: SearchUser[];
    status: UserSearchStatus;
    error: string | null;
    currentUserId: string | null;
    query?: string;
    onRetry: () => void;
    onRefresh: () => void;
}

const getDisplayName = (user: SearchUser): string => user.displayName?.trim() || user.username;

interface FollowToggleProps {
    user: SearchUser;
    onRefresh: () => void;
}

const FollowToggle = ({ user, onRefresh }: FollowToggleProps) => {
    const [isFollowing, setIsFollowing] = useState(user.isFollowing);
    const [isPending, setIsPending] = useState(false);

    useEffect(() => {
        setIsFollowing(user.isFollowing);
    }, [user.isFollowing]);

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
            onRefresh();
        } catch (error) {
            const { status } = parseApiError(error);

            if (status === 400) {
                toast.info('Состояние подписки обновлено');
                onRefresh();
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

const UserSearchList = ({
    users,
    status,
    error,
    currentUserId,
    query,
    onRetry,
    onRefresh,
}: UserSearchListProps) => {
    if (status === 'loading' || (status === 'idle' && users.length === 0)) {
        return (
            <div
                className={styles.skeletonList}
                role="status"
                aria-label="Загрузка результатов поиска"
            >
                {[0, 1, 2].map((item) => (
                    <div className={styles.skeletonRow} key={item}>
                        <div className={styles.skeletonAvatar} />
                        <div className={styles.skeletonLines}>
                            <div className={styles.skeletonName} />
                            <div className={styles.skeletonUsername} />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className={styles.message}>
                <p>{error ?? 'Не удалось выполнить поиск'}</p>
                <Button variant="text" onClick={onRetry}>
                    Повторить
                </Button>
            </div>
        );
    }

    if (status === 'success' && users.length === 0) {
        return <p className={styles.emptyMessage}>Ничего не найдено</p>;
    }

    if (users.length === 0) {
        return null;
    }

    return (
        <ul className={styles.list}>
            {users.map((user) => {
                const name = getDisplayName(user);

                return (
                    <li className={styles.item} key={user.id}>
                        <div className={styles.row}>
                            <Link to={getProfilePath(user.id)} className={styles.profileLink} viewTransition>
                                <Avatar url={user.avatarUrl} name={name} size={44} />
                                <span className={styles.info}>
                                    <span className={styles.name}>
                                        <HighlightText text={name} query={query} />
                                    </span>
                                    <span className={styles.username}>
                                        @<HighlightText text={user.username} query={query} />
                                    </span>
                                </span>
                            </Link>

                            {currentUserId && user.id !== currentUserId && (
                                <FollowToggle user={user} onRefresh={onRefresh} />
                            )}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
};

export default UserSearchList;
