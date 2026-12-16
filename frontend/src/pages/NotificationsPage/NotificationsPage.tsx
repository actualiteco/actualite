import React, { useCallback, useEffect, useState } from 'react';
import AppLayout from '@components/layout/AppLayout/AppLayout';
import NotificationList from '@components/notification/NotificationList/NotificationList';
import Button from '@components/shared/Button/Button';
import { useNotifications } from '@hooks/useNotifications';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useNotificationStore } from '@stores/useNotificationStore';
import { formatIssueDate } from '@utils/time.utils';
import styles from './NotificationsPage.module.scss';

const NotificationsPage = () => {
    const { notifications, isLoading, error, hasMore, loadedOnce, loadMore } = useNotifications();
    const markAllRead = useNotificationStore((state) => state.markAllRead);

    useDocumentTitle('Уведомления');
    const [unreadIds, setUnreadIds] = useState<ReadonlySet<string>>(() => new Set());
    const [isReadMarked, setIsReadMarked] = useState(false);
    const [isReadFailed, setIsReadFailed] = useState(false);

    const markNotificationsRead = useCallback(() => {
        setIsReadMarked(true);
        setIsReadFailed(false);
        markAllRead().catch(() => setIsReadFailed(true));
    }, [markAllRead]);

    useEffect(() => {
        if (!loadedOnce || isReadMarked) {
            return;
        }

        setUnreadIds(
            new Set(
                notifications.filter((notification) => !notification.isRead).map(({ id }) => id),
            ),
        );

        // F_Notif_6: бэкенд умеет помечать прочитанными только все уведомления сразу.
        markNotificationsRead();
    }, [loadedOnce, isReadMarked, notifications, markNotificationsRead]);

    const handleRetryMarkRead = () => setIsReadMarked(false);

    return (
        <AppLayout title="Уведомления" meta={formatIssueDate()}>
            {isReadFailed && (
                <div className={styles.readError} role="alert">
                    <span>Не удалось отметить уведомления прочитанными.</span>
                    <Button variant="text" onClick={handleRetryMarkRead}>
                        Повторить
                    </Button>
                </div>
            )}

            <NotificationList
                notifications={notifications}
                unreadIds={unreadIds}
                isLoading={isLoading}
                error={error}
                hasMore={hasMore}
                loadedOnce={loadedOnce}
                onLoadMore={loadMore}
            />
        </AppLayout>
    );
};

export default NotificationsPage;
