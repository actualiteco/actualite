import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import AppLayout from '@components/layout/AppLayout/AppLayout';
import PostSearchResults from '@components/search/PostSearchResults/PostSearchResults';
import UserSearchList from '@components/search/UserSearchList/UserSearchList';
import TextField from '@components/shared/TextField/TextField';
import Tabs from '@components/shared/Tabs/Tabs';
import { useDebouncedValue } from '@hooks/useDebouncedValue';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useUserSearch } from '@hooks/useUserSearch';
import { SearchService } from '@services/SearchService';
import { useAuthStore } from '@stores/useAuthStore';
import { joinHashtags, parseHashtags } from '@utils/hashtags.utils';
import styles from './SearchPage.module.scss';

type SearchTab = 'users' | 'posts' | 'text';

interface RecentQuery {
    tab: SearchTab;
    query: string;
}

const RECENT_KEY = 'actualite:search-history';

const readRecent = (): RecentQuery[] => {
    try {
        const raw = localStorage.getItem(RECENT_KEY);
        if (!raw) {
            return [];
        }
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }
        return parsed.filter(
            (item): item is RecentQuery =>
                Boolean(item) &&
                typeof item.query === 'string' &&
                (item.tab === 'users' || item.tab === 'posts' || item.tab === 'text'),
        );
    } catch {
        return [];
    }
};

const TAB_PARAM = 'tab';
const USERS_PARAM = 'q';
const HASHTAGS_PARAM = 'hashtags';
const TEXT_PARAM = 'text';
const SEARCH_DEBOUNCE_MS = 400;

const TABS: { id: SearchTab; label: string }[] = [
    { id: 'users', label: 'Люди' },
    { id: 'posts', label: 'Хэштеги' },
    { id: 'text', label: 'Текст' },
];

const getTab = (value: string | null): SearchTab => {
    if (value === 'posts' || value === 'text') {
        return value;
    }

    return 'users';
};

interface UserSearchPanelProps {
    query: string;
    currentUserId: string | null;
}

const UserSearchPanel = ({ query, currentUserId }: UserSearchPanelProps) => {
    const { users, status, error, retry } = useUserSearch(query);

    return (
        <UserSearchList
            users={users}
            status={status}
            error={error}
            currentUserId={currentUserId}
            query={query}
            onRetry={retry}
            onRefresh={retry}
        />
    );
};

const SearchPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const location = useLocation();
    const navigationType = useNavigationType();
    const currentUserId = useAuthStore((state) => state.userId);

    useDocumentTitle('Поиск');

    const tab = getTab(searchParams.get(TAB_PARAM));
    const userQuery = searchParams.get(USERS_PARAM)?.trim() ?? '';
    const hashtagsRaw = searchParams.get(HASHTAGS_PARAM)?.trim() ?? '';
    const textQuery = searchParams.get(TEXT_PARAM)?.trim() ?? '';

    const [userInput, setUserInput] = useState(userQuery);
    const [hashtagsInput, setHashtagsInput] = useState(hashtagsRaw);
    const [textInput, setTextInput] = useState(textQuery);
    const [hashtagsError, setHashtagsError] = useState<string | null>(null);
    const [recent, setRecent] = useState<RecentQuery[]>(readRecent);

    const addRecent = useCallback((targetTab: SearchTab, rawQuery: string) => {
        const value = rawQuery.trim();
        if (!value) {
            return;
        }

        setRecent((prev) => {
            const next = [
                { tab: targetTab, query: value },
                ...prev.filter(
                    (item) =>
                        !(item.tab === targetTab && item.query.toLowerCase() === value.toLowerCase()),
                ),
            ].slice(0, 8);

            try {
                localStorage.setItem(RECENT_KEY, JSON.stringify(next));
            } catch {
            }

            return next;
        });
    }, []);

    const skipUsersLiveUpdate = useRef(false);
    const skipHashtagsLiveUpdate = useRef(false);
    const skipTextLiveUpdate = useRef(false);
    const userInputRef = useRef(userInput);
    const hashtagsInputRef = useRef(hashtagsInput);
    const textInputRef = useRef(textInput);

    userInputRef.current = userInput;
    hashtagsInputRef.current = hashtagsInput;
    textInputRef.current = textInput;

    useEffect(() => {
        if (userInputRef.current.trim() === userQuery) {
            return;
        }

        skipUsersLiveUpdate.current = true;
        setUserInput(userQuery);
    }, [userQuery]);

    useEffect(() => {
        if (hashtagsInputRef.current.trim() === hashtagsRaw) {
            return;
        }

        skipHashtagsLiveUpdate.current = true;
        setHashtagsError(null);
        setHashtagsInput(hashtagsRaw);
    }, [hashtagsRaw]);

    useEffect(() => {
        if (textInputRef.current.trim() === textQuery) {
            return;
        }

        skipTextLiveUpdate.current = true;
        setTextInput(textQuery);
    }, [textQuery]);

    useEffect(() => {
        if (navigationType !== 'POP') {
            return;
        }

        skipUsersLiveUpdate.current = true;
        setUserInput(userQuery);

        skipHashtagsLiveUpdate.current = true;
        setHashtagsError(null);
        setHashtagsInput(hashtagsRaw);

        skipTextLiveUpdate.current = true;
        setTextInput(textQuery);
    }, [hashtagsRaw, location.key, navigationType, textQuery, userQuery]);

    const updateParams = useCallback(
        (patch: Record<string, string | null>, replace = false) => {
            const next = new URLSearchParams(searchParams);
            let changed = false;

            for (const [key, value] of Object.entries(patch)) {
                if (value === null || value === '') {
                    if (next.has(key)) {
                        next.delete(key);
                        changed = true;
                    }
                } else if (next.get(key) !== value) {
                    next.set(key, value);
                    changed = true;
                }
            }

            if (changed) {
                setSearchParams(next, { replace });
            }
        },
        [searchParams, setSearchParams],
    );

    const debouncedUserInput = useDebouncedValue(userInput, SEARCH_DEBOUNCE_MS);
    const debouncedHashtagsInput = useDebouncedValue(hashtagsInput, SEARCH_DEBOUNCE_MS);
    const debouncedTextInput = useDebouncedValue(textInput, SEARCH_DEBOUNCE_MS);

    useEffect(() => {
        if (tab !== 'users') {
            return;
        }

        if (skipUsersLiveUpdate.current) {
            skipUsersLiveUpdate.current = false;
            return;
        }

        if (debouncedUserInput !== userInput) {
            return;
        }

        const nextQuery = debouncedUserInput.trim();
        if (nextQuery === userQuery) {
            return;
        }

        addRecent('users', nextQuery);
        updateParams({ [USERS_PARAM]: nextQuery || null }, true);
    }, [tab, debouncedUserInput, userInput, userQuery, updateParams, addRecent]);

    useEffect(() => {
        if (tab !== 'posts') {
            return;
        }

        if (skipHashtagsLiveUpdate.current) {
            skipHashtagsLiveUpdate.current = false;
            return;
        }

        if (debouncedHashtagsInput !== hashtagsInput) {
            return;
        }

        const nextHashtags = debouncedHashtagsInput.trim();
        if (nextHashtags === hashtagsRaw) {
            return;
        }

        if (!nextHashtags) {
            setHashtagsError(null);
            updateParams({ [HASHTAGS_PARAM]: null }, true);
            return;
        }

        const parsed = parseHashtags(nextHashtags);
        if (parsed.error) {
            setHashtagsError(parsed.error);
            return;
        }

        setHashtagsError(null);

        if (parsed.isEmpty) {
            updateParams({ [HASHTAGS_PARAM]: null }, true);
            return;
        }

        addRecent('posts', nextHashtags);
        updateParams({ [HASHTAGS_PARAM]: nextHashtags }, true);
    }, [tab, debouncedHashtagsInput, hashtagsInput, hashtagsRaw, updateParams, addRecent]);

    useEffect(() => {
        if (tab !== 'text') {
            return;
        }

        if (skipTextLiveUpdate.current) {
            skipTextLiveUpdate.current = false;
            return;
        }

        if (debouncedTextInput !== textInput) {
            return;
        }

        const nextQuery = debouncedTextInput.trim();
        if (nextQuery === textQuery) {
            return;
        }

        addRecent('text', nextQuery);
        updateParams({ [TEXT_PARAM]: nextQuery || null }, true);
    }, [tab, debouncedTextInput, textInput, textQuery, updateParams, addRecent]);

    const parsedHashtags = useMemo(() => parseHashtags(hashtagsRaw), [hashtagsRaw]);
    const hashtagsQuery = joinHashtags(parsedHashtags.tags);
    const hasHashtags = hashtagsRaw !== '' && parsedHashtags.tags.length > 0;

    const isUsersTab = tab === 'users';
    const isPostsTab = tab === 'posts';
    const isTextTab = tab === 'text';
    const activeValue = isUsersTab ? userInput : isPostsTab ? hashtagsInput : textInput;
    const setActiveValue = isUsersTab ? setUserInput : isPostsTab ? setHashtagsInput : setTextInput;
    const placeholder = isUsersTab
        ? 'Никнейм или имя'
        : isPostsTab
          ? '#postgresql, #dbml'
          : 'Слова из поста';
    const ariaLabel = isUsersTab
        ? 'Поиск людей'
        : isPostsTab
          ? 'Поиск по хэштегам'
          : 'Поиск по тексту';
    const activeError = isPostsTab ? (hashtagsError ?? parsedHashtags.error) : null;
    const hasActiveQuery = isUsersTab
        ? Boolean(userQuery)
        : isPostsTab
          ? hasHashtags
          : Boolean(textQuery);
    const recentForTab = recent.filter((item) => item.tab === tab);

    const clearRecentForTab = useCallback(() => {
        setRecent((prev) => {
            const next = prev.filter((item) => item.tab !== tab);

            try {
                if (next.length > 0) {
                    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
                } else {
                    localStorage.removeItem(RECENT_KEY);
                }
            } catch {
            }

            return next;
        });
    }, [tab]);

    const applyRecentQuery = (value: string) => {
        if (isUsersTab) {
            setUserInput(value);
            updateParams({ [USERS_PARAM]: value });
            return;
        }

        if (isPostsTab) {
            setHashtagsInput(value);
            setHashtagsError(null);
            updateParams({ [HASHTAGS_PARAM]: value });
            return;
        }

        setTextInput(value);
        updateParams({ [TEXT_PARAM]: value });
    };

    const handleTabChange = (nextTab: SearchTab) => {
        updateParams({
            [TAB_PARAM]: nextTab === 'users' ? null : nextTab,
        });
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (isUsersTab) {
            const value = userInput.trim();
            addRecent('users', value);
            updateParams({ [USERS_PARAM]: value || null });
            return;
        }

        if (isTextTab) {
            const value = textInput.trim();
            addRecent('text', value);
            updateParams({ [TEXT_PARAM]: value || null });
            return;
        }

        const nextHashtags = hashtagsInput.trim();

        if (!nextHashtags) {
            setHashtagsError(null);
            updateParams({ [HASHTAGS_PARAM]: null });
            return;
        }

        const parsed = parseHashtags(nextHashtags);

        if (parsed.error) {
            setHashtagsError(parsed.error);
            return;
        }

        setHashtagsError(null);

        if (parsed.isEmpty) {
            updateParams({ [HASHTAGS_PARAM]: null });
            return;
        }

        addRecent('posts', nextHashtags);
        updateParams({ [HASHTAGS_PARAM]: nextHashtags });
    };

    const handleInputChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        setActiveValue(event.target.value);

        if (isPostsTab) {
            setHashtagsError(null);
        }
    };

    return (
        <AppLayout title="Поиск">
            <Tabs
                items={TABS}
                value={tab}
                onChange={handleTabChange}
                ariaLabel="Тип поиска"
                idPrefix="search"
                panelId="search-panel"
            />

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <TextField
                    className={styles.field}
                    ariaLabel={ariaLabel}
                    placeholder={placeholder}
                    name="search"
                    value={activeValue}
                    onChange={handleInputChange}
                    error={activeError ?? undefined}
                    touched={Boolean(activeError)}
                    autoComplete="off"
                    autoFocus
                />
            </form>

            {!hasActiveQuery && !activeError && recentForTab.length > 0 && (
                <div className={styles.recent}>
                    <div className={styles.recentHeader}>
                        <span className={styles.recentLabel}>Недавние запросы</span>
                        <button
                            type="button"
                            className={styles.recentClear}
                            onClick={clearRecentForTab}
                            aria-label="Очистить недавние запросы"
                        >
                            Очистить
                        </button>
                    </div>
                    <div className={styles.recentList}>
                        {recentForTab.map((item) => (
                            <button
                                key={item.query}
                                type="button"
                                className={styles.recentChip}
                                onClick={() => applyRecentQuery(item.query)}
                            >
                                {item.query}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div
                className={styles.results}
                role="tabpanel"
                id="search-panel"
                aria-labelledby={`search-tab-${tab}`}
                tabIndex={0}
            >
                {isUsersTab && userQuery && (
                    <UserSearchPanel
                        key={userQuery}
                        query={userQuery}
                        currentUserId={currentUserId}
                    />
                )}

                {isPostsTab && !activeError && hasHashtags && (
                    <PostSearchResults
                        key={hashtagsQuery}
                        fetchPage={(page, pageSize) =>
                            SearchService.searchPostsByHashtags(hashtagsQuery, page, pageSize)
                        }
                        currentUserId={currentUserId}
                        emptyTitle="Ничего не найдено"
                    />
                )}

                {isTextTab && textQuery && (
                    <PostSearchResults
                        key={textQuery}
                        fetchPage={(page, pageSize) =>
                            SearchService.searchPostsByText(textQuery, page, pageSize)
                        }
                        currentUserId={currentUserId}
                        highlight={textQuery}
                        emptyTitle="Ничего не найдено"
                    />
                )}
            </div>
        </AppLayout>
    );
};

export default SearchPage;
