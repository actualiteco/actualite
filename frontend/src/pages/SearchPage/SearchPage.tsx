import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import AppLayout from '@components/layout/AppLayout/AppLayout';
import PostSearchResults from '@components/search/PostSearchResults/PostSearchResults';
import UserSearchList from '@components/search/UserSearchList/UserSearchList';
import TextField from '@components/shared/TextField/TextField';
import { useDebouncedValue } from '@hooks/useDebouncedValue';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useUserSearch } from '@hooks/useUserSearch';
import { SearchService } from '@services/SearchService';
import { useAuthStore } from '@stores/useAuthStore';
import { joinHashtags, parseHashtags } from '@utils/hashtags.utils';
import styles from './SearchPage.module.scss';

type SearchTab = 'users' | 'posts' | 'text';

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

    const skipUsersLiveUpdate = useRef(false);
    const skipHashtagsLiveUpdate = useRef(false);
    const skipTextLiveUpdate = useRef(false);
    const tabRefs = useRef<Record<SearchTab, HTMLButtonElement | null>>({
        users: null,
        posts: null,
        text: null,
    });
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

        updateParams({ [USERS_PARAM]: nextQuery || null }, true);
    }, [tab, debouncedUserInput, userInput, userQuery, updateParams]);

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

        updateParams({ [HASHTAGS_PARAM]: nextHashtags }, true);
    }, [tab, debouncedHashtagsInput, hashtagsInput, hashtagsRaw, updateParams]);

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

        updateParams({ [TEXT_PARAM]: nextQuery || null }, true);
    }, [tab, debouncedTextInput, textInput, textQuery, updateParams]);

    const parsedHashtags = useMemo(() => parseHashtags(hashtagsRaw), [hashtagsRaw]);
    const hashtagsQuery = joinHashtags(parsedHashtags.tags);
    const hasHashtags = hashtagsRaw !== '' && parsedHashtags.tags.length > 0;

    const changeTab = (nextTab: SearchTab) => {
        updateParams({
            [TAB_PARAM]: nextTab === 'users' ? null : nextTab,
        });
    };

    const handleTabKeyDown = (
        event: React.KeyboardEvent<HTMLButtonElement>,
        currentTab: SearchTab,
    ) => {
        const tabIds = TABS.map((item) => item.id);
        const currentIndex = tabIds.indexOf(currentTab);
        let nextIndex: number | null = null;

        if (event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % tabIds.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + tabIds.length) % tabIds.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = tabIds.length - 1;
        }

        if (nextIndex === null) {
            return;
        }

        event.preventDefault();
        const nextTab = tabIds[nextIndex];
        changeTab(nextTab);
        tabRefs.current[nextTab]?.focus();
    };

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
    const showLiveHint = !hasActiveQuery && !activeError;

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (isUsersTab) {
            updateParams({ [USERS_PARAM]: userInput.trim() || null });
            return;
        }

        if (isTextTab) {
            updateParams({ [TEXT_PARAM]: textInput.trim() || null });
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
            <div
                className={styles.tabs}
                role="tablist"
                aria-label="Тип поиска"
                aria-orientation="horizontal"
            >
                {TABS.map((item) => (
                    <button
                        key={item.id}
                        ref={(element) => {
                            tabRefs.current[item.id] = element;
                        }}
                        type="button"
                        role="tab"
                        id={`search-tab-${item.id}`}
                        aria-controls="search-panel"
                        aria-selected={tab === item.id}
                        tabIndex={tab === item.id ? 0 : -1}
                        className={`${styles.tab} ${tab === item.id ? styles.tabActive : ''}`}
                        onClick={() => changeTab(item.id)}
                        onKeyDown={(event) => handleTabKeyDown(event, item.id)}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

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

            {showLiveHint && (
                <p className={styles.liveHint}>Начните вводить — результаты появятся сразу.</p>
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
                        emptyTitle="Ничего не найдено"
                    />
                )}
            </div>
        </AppLayout>
    );
};

export default SearchPage;
