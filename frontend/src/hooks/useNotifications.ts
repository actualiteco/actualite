import { useCallback, useEffect, useRef, useState } from 'react';
import type { Notification } from '@models/Notification';
import { toNotification } from '@models/Notification';
import { NotificationService } from '@services/NotificationService';
import { getApiErrorMessage } from '@utils/error.utils';

export const NOTIFICATIONS_PAGE_SIZE = 20;

export const useNotifications = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadedOnce, setLoadedOnce] = useState(false);

    const generation = useRef(0);
    const loadingRef = useRef(false);
    const hasMoreRef = useRef(true);
    const pageRef = useRef(0);

    const loadMore = useCallback(async () => {
        if (loadingRef.current || !hasMoreRef.current) {
            return;
        }
        loadingRef.current = true;
        setIsLoading(true);
        setError(null);
        const gen = generation.current;
        try {
            const next = pageRef.current + 1;
            const data = await NotificationService.getAll(next, NOTIFICATIONS_PAGE_SIZE);
            if (gen !== generation.current) {
                return;
            }
            const received = (data.notifications ?? [])
                .map(toNotification)
                .filter((item): item is Notification => item !== null);
            const totalPages = data.pagination?.total_pages;
            const more =
                totalPages !== undefined
                    ? next < totalPages
                    : (data.notifications?.length ?? 0) >= NOTIFICATIONS_PAGE_SIZE;

            pageRef.current = next;
            hasMoreRef.current = more;
            setHasMore(more);
            setLoadedOnce(true);
            setNotifications((prev) => {
                const known = new Set(prev.map((item) => item.id));
                return [...prev, ...received.filter((item) => !known.has(item.id))];
            });
        } catch (e) {
            if (gen === generation.current) {
                setError(getApiErrorMessage(e, 'Не удалось загрузить уведомления'));
            }
        } finally {
            if (gen === generation.current) {
                loadingRef.current = false;
                setIsLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        void loadMore();

        return () => {
            generation.current += 1;
            loadingRef.current = false;
        };
    }, [loadMore]);

    return { notifications, isLoading, error, hasMore, loadedOnce, loadMore };
};
