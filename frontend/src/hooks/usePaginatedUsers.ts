import { useCallback, useEffect, useRef, useState } from 'react';
import type { SearchUser, UsersPage } from '@models/Search';
import { getApiErrorMessage } from '@utils/error.utils';

export const USERS_PAGE_SIZE = 20;

type UsersPageFetcher = (page: number, pageSize: number) => Promise<UsersPage>;

export const usePaginatedUsers = (
    fetchPage: UsersPageFetcher,
    resetKey: string | undefined,
    enabled = true,
) => {
    const [users, setUsers] = useState<SearchUser[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadedOnce, setLoadedOnce] = useState(false);

    const fetchRef = useRef(fetchPage);
    fetchRef.current = fetchPage;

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
            const data = await fetchRef.current(next, USERS_PAGE_SIZE);
            if (gen !== generation.current) {
                return;
            }
            const more =
                data.totalPages !== undefined
                    ? next < data.totalPages
                    : data.users.length >= USERS_PAGE_SIZE;

            pageRef.current = next;
            hasMoreRef.current = more;
            setHasMore(more);
            setLoadedOnce(true);
            setUsers((prev) => {
                const known = new Set(prev.map((user) => user.id));
                return [...prev, ...data.users.filter((user) => !known.has(user.id))];
            });
        } catch (e) {
            if (gen === generation.current) {
                setError(getApiErrorMessage(e, 'Не удалось загрузить список'));
            }
        } finally {
            if (gen === generation.current) {
                loadingRef.current = false;
                setIsLoading(false);
            }
        }
    }, []);

    const reset = useCallback(() => {
        generation.current += 1;
        loadingRef.current = false;
        hasMoreRef.current = true;
        pageRef.current = 0;
        setUsers([]);
        setHasMore(true);
        setLoadedOnce(false);
        setError(null);
        setIsLoading(false);
    }, []);

    useEffect(() => {
        reset();

        if (enabled) {
            void loadMore();
        }

        return () => {
            generation.current += 1;
            loadingRef.current = false;
        };
    }, [resetKey, enabled, reset, loadMore]);

    const reload = useCallback(() => {
        reset();
        void loadMore();
    }, [reset, loadMore]);

    return { users, isLoading, error, hasMore, loadedOnce, loadMore, reload };
};
