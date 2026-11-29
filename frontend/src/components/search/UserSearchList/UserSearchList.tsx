import { Link } from 'react-router-dom';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import EmptyState from '@components/shared/EmptyState/EmptyState';
import type { SearchUser } from '@models/Search';
import type { UserSearchStatus } from '@hooks/useUserSearch';
import { getProfilePath } from '@router/paths';
import styles from './UserSearchList.module.scss';

interface UserSearchListProps {
    users: SearchUser[];
    status: UserSearchStatus;
    error: string | null;
    onRetry: () => void;
}

const getDisplayName = (user: SearchUser): string => user.displayName?.trim() || user.username;

const UserSearchList = ({ users, status, error, onRetry }: UserSearchListProps) => {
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
            <EmptyState title="Не удалось выполнить поиск">
                <p>{error}</p>
                <Button variant="outlined" onClick={onRetry}>
                    Повторить
                </Button>
            </EmptyState>
        );
    }

    if (status === 'success' && users.length === 0) {
        return (
            <EmptyState title="Пользователи не найдены">
                <p>Попробуйте изменить запрос.</p>
            </EmptyState>
        );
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
                        <Link to={getProfilePath(user.id)} className={styles.row}>
                            <Avatar url={user.avatarUrl} name={name} size={44} />
                            <span className={styles.info}>
                                <span className={styles.name}>{name}</span>
                                <span className={styles.username}>@{user.username}</span>
                            </span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
};

export default UserSearchList;
