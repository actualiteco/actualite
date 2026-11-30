import { Link } from 'react-router-dom';
import UserActionsMenu from '@components/search/UserActionsMenu/UserActionsMenu';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import type { SearchUser } from '@models/Search';
import type { UserSearchStatus } from '@hooks/useUserSearch';
import { getProfilePath } from '@router/paths';
import styles from './UserSearchList.module.scss';

interface UserSearchListProps {
    users: SearchUser[];
    status: UserSearchStatus;
    error: string | null;
    currentUserId: string | null;
    onRetry: () => void;
    onRefresh: () => void;
}

const getDisplayName = (user: SearchUser): string => user.displayName?.trim() || user.username;

const UserSearchList = ({
    users,
    status,
    error,
    currentUserId,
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
                            <Link to={getProfilePath(user.id)} className={styles.profileLink}>
                                <Avatar url={user.avatarUrl} name={name} size={44} />
                                <span className={styles.info}>
                                    <span className={styles.name}>{name}</span>
                                    <span className={styles.username}>@{user.username}</span>
                                </span>
                            </Link>

                            {currentUserId && user.id !== currentUserId && (
                                <UserActionsMenu
                                    userId={user.id}
                                    username={user.username}
                                    initialIsFollowing={user.isFollowing}
                                    onRefresh={onRefresh}
                                />
                            )}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
};

export default UserSearchList;
