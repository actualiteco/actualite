import { useCallback, useEffect, useRef, useState } from 'react';
import type { SearchUser } from '@models/Search';
import { SearchService } from '@services/SearchService';
import { getApiErrorMessage } from '@utils/error.utils';

export type UserSearchStatus = 'idle' | 'loading' | 'success' | 'error';

export const useUserSearch = (query: string, enabled = true) => {
    const [users, setUsers] = useState<SearchUser[]>([]);
    const [status, setStatus] = useState<UserSearchStatus>('idle');
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const requestId = useRef(0);

    useEffect(() => {
        const trimmedQuery = query.trim();

        if (!enabled || !trimmedQuery) {
            setUsers([]);
            setStatus('idle');
            setError(null);
            return undefined;
        }

        const currentRequestId = ++requestId.current;
        let cancelled = false;

        setStatus('loading');
        setError(null);

        SearchService.searchUsers(trimmedQuery)
            .then((foundUsers) => {
                if (cancelled || currentRequestId !== requestId.current) {
                    return;
                }
                setUsers(foundUsers);
                setStatus('success');
            })
            .catch((requestError) => {
                if (cancelled || currentRequestId !== requestId.current) {
                    return;
                }
                setError(getApiErrorMessage(requestError, 'Не удалось выполнить поиск'));
                setStatus('error');
            });

        return () => {
            cancelled = true;
        };
    }, [query, enabled, reloadKey]);

    const retry = useCallback(() => {
        setReloadKey((key) => key + 1);
    }, []);

    return { users, status, error, retry };
};
