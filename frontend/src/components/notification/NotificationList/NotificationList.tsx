import React, { FC, useEffect, useRef } from 'react';
import NotificationItem from '@components/notification/NotificationItem/NotificationItem';
import Button from '@components/shared/Button/Button';
import DateSeparator from '@components/shared/DateSeparator/DateSeparator';
import EmptyState from '@components/shared/EmptyState/EmptyState';
import type { Notification } from '@models/Notification';
import styles from './NotificationList.module.scss';

interface NotificationListProps {
    notifications: Notification[];
    unreadIds: ReadonlySet<string>;
    isLoading: boolean;
    error: string | null;
    hasMore: boolean;
    loadedOnce: boolean;
    onLoadMore: () => void;
}

const Sentinel: FC<{
    onVisible: () => void;
    watch: number;
}> = ({ onVisible, watch }) => {
    const ref = useRef<HTMLDivElement>(null);
    const callback = useRef(onVisible);

    callback.current = onVisible;

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    callback.current();
                }
            },
            { rootMargin: '200px' },
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, [watch]);

    return <div ref={ref} className={styles.sentinel} aria-hidden="true" />;
};

const NotificationList: FC<NotificationListProps> = ({
    notifications,
    unreadIds,
    isLoading,
    error,
    hasMore,
    loadedOnce,
    onLoadMore,
}) => {
    const isEmpty = loadedOnce && notifications.length === 0;
    const isInitialLoading = isLoading && !loadedOnce && notifications.length === 0;

    const dayKey = (iso: string): string => {
        const date = new Date(iso);
        return Number.isNaN(date.getTime()) ? '' : date.toDateString();
    };

    const groups: { key: string; items: Notification[] }[] = [];
    for (const notification of notifications) {
        const key = dayKey(notification.createdAt);
        const last = groups[groups.length - 1];
        if (last && last.key === key) {
            last.items.push(notification);
        } else {
            groups.push({ key, items: [notification] });
        }
    }

    return (
        <div>
            {groups.map((group, groupIndex) => (
                <div key={group.key || group.items[0].id} className={styles.group}>
                    <DateSeparator iso={group.items[0].createdAt} compact />
                    <ul className={styles.list} aria-label="Уведомления">
                        {group.items.map((notification, itemIndex) => (
                            <li key={notification.id} className={styles.listItem}>
                                <NotificationItem
                                    notification={notification}
                                    isUnread={unreadIds.has(notification.id)}
                                    hideBottomBorder={
                                        itemIndex === group.items.length - 1 &&
                                        groupIndex < groups.length - 1
                                    }
                                />
                            </li>
                        ))}
                    </ul>
                </div>
            ))}

            {isInitialLoading && (
                <div
                    className={styles.skeletonList}
                    role="status"
                    aria-label="Загрузка уведомлений"
                >
                    {[0, 1, 2].map((item) => (
                        <div className={styles.skeletonRow} key={item}>
                            <div className={styles.skeletonAvatar} />
                            <div className={styles.skeletonLines}>
                                <div className={styles.skeletonText} />
                                <div className={styles.skeletonTime} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isEmpty && (
                <EmptyState title="Уведомлений пока нет">
                    <p>Здесь появятся подписки, лайки и комментарии.</p>
                </EmptyState>
            )}

            {isLoading && !isInitialLoading && (
                <div className={styles.status} role="status" aria-live="polite">
                    Загрузка…
                </div>
            )}

            {error && (
                <div className={styles.more} role="alert">
                    <div>
                        <p className={`${styles.status} ${styles.error}`}>{error}</p>
                        <Button variant="outlined" onClick={onLoadMore}>
                            Повторить
                        </Button>
                    </div>
                </div>
            )}

            {!error && !isLoading && hasMore && notifications.length > 0 && (
                <Sentinel onVisible={onLoadMore} watch={notifications.length} />
            )}
        </div>
    );
};

export default NotificationList;
