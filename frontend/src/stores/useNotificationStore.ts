import { create } from 'zustand';
import { NotificationService } from '@services/NotificationService';

interface NotificationState {
    unreadCount: number;
    refreshUnread: () => Promise<void>;
    markAllRead: () => Promise<void>;
    reset: () => void;
}

let unreadRequest: Promise<void> | null = null;
let unreadRequestId = 0;
let unreadGeneration = 0;

export const useNotificationStore = create<NotificationState>((set) => ({
    unreadCount: 0,

    refreshUnread: () => {
        if (unreadRequest) {
            return unreadRequest;
        }

        const requestId = ++unreadRequestId;
        const generation = unreadGeneration;

        unreadRequest = NotificationService.getUnread(1, 1)
            .then((data) => {
                if (generation !== unreadGeneration) {
                    return;
                }

                set({ unreadCount: data.unread_count ?? data.pagination?.total ?? 0 });
            })
            .catch(() => undefined)
            .finally(() => {
                if (unreadRequestId === requestId) {
                    unreadRequest = null;
                }
            });

        return unreadRequest;
    },

    markAllRead: async () => {
        const generation = unreadGeneration;

        await NotificationService.markAllRead();

        // За время запроса мог случиться logout/login — тогда счётчик уже чужой.
        if (generation !== unreadGeneration) {
            return;
        }

        // Ответы опроса, начатые до отметки, уже содержат старый счётчик.
        unreadGeneration += 1;
        unreadRequestId += 1;
        unreadRequest = null;
        set({ unreadCount: 0 });
    },

    reset: () => {
        unreadGeneration += 1;
        unreadRequestId += 1;
        unreadRequest = null;
        set({ unreadCount: 0 });
    },
}));
