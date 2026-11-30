import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import AppLayout from '@components/layout/AppLayout/AppLayout';
import NotificationList from '@components/notification/NotificationList/NotificationList';
import { useNotifications } from '@hooks/useNotifications';
import { useNotificationStore } from '@stores/useNotificationStore';

const NotificationsPage = () => {
    const { notifications, isLoading, error, hasMore, loadedOnce, loadMore } = useNotifications();
    const markAllRead = useNotificationStore((state) => state.markAllRead);
    const [unreadIds, setUnreadIds] = useState<ReadonlySet<string>>(() => new Set());
    const [isReadMarked, setIsReadMarked] = useState(false);

    useEffect(() => {
        if (!loadedOnce || isReadMarked) {
            return;
        }

        setIsReadMarked(true);
        setUnreadIds(
            new Set(
                notifications.filter((notification) => !notification.isRead).map(({ id }) => id),
            ),
        );

        // F_Notif_6: бэкенд умеет помечать прочитанными только все уведомления сразу.
        markAllRead().catch(() => {
            toast.error('Не удалось отметить уведомления прочитанными', {
                toastId: 'notifications-read-error',
            });
        });
    }, [loadedOnce, isReadMarked, notifications, markAllRead]);

    return (
        <AppLayout title="Уведомления">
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
