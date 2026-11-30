import { useEffect } from 'react';
import { useNotificationStore } from '@stores/useNotificationStore';

export const UNREAD_POLL_INTERVAL_MS = 60_000;

/**
 * Держит счётчик непрочитанных уведомлений актуальным (F_Notif_5):
 * при загрузке, раз в минуту и при возврате на вкладку.
 */
export const useUnreadNotifications = (enabled = true): void => {
    const refreshUnread = useNotificationStore((state) => state.refreshUnread);

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }

        void refreshUnread();

        const refreshIfVisible = () => {
            if (document.visibilityState === 'visible') {
                void refreshUnread();
            }
        };

        const intervalId = window.setInterval(refreshIfVisible, UNREAD_POLL_INTERVAL_MS);
        document.addEventListener('visibilitychange', refreshIfVisible);
        window.addEventListener('focus', refreshIfVisible);

        return () => {
            window.clearInterval(intervalId);
            document.removeEventListener('visibilitychange', refreshIfVisible);
            window.removeEventListener('focus', refreshIfVisible);
        };
    }, [enabled, refreshUnread]);
};
