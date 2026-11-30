import $api from '@api/api';
import type { NotificationsPage } from '@models/api.types';

const pageParams = (page: number, pageSize: number): Record<string, number> => ({
    page,
    page_size: pageSize,
});

export class NotificationService {
    static async getAll(page: number, pageSize: number): Promise<NotificationsPage> {
        const { data } = await $api.get<NotificationsPage>('/notifications', {
            params: pageParams(page, pageSize),
        });

        return data;
    }

    static async getUnread(page: number, pageSize: number): Promise<NotificationsPage> {
        const { data } = await $api.get<NotificationsPage>('/notifications/unread', {
            params: pageParams(page, pageSize),
        });

        return data;
    }

    // Отдельного эндпоинта для одного уведомления нет, поэтому бэкенд умеет
    // помечать только всё сразу (F_Notif_6).
    static async markAllRead(): Promise<void> {
        await $api.post('/notifications/read');
    }
}
