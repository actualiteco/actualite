import {
    FocusEvent,
    KeyboardEvent as ReactKeyboardEvent,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import { toast } from 'react-toastify';
import Icon from '@components/shared/Icon/Icon';
import { ProfileService } from '@services/ProfileService';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import styles from './UserActionsMenu.module.scss';

interface UserActionsMenuProps {
    userId: string;
    username: string;
}

const UserActionsMenu = ({ userId, username }: UserActionsMenuProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isPending, setIsPending] = useState(false);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const itemRef = useRef<HTMLButtonElement>(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const close = useCallback((restoreFocus = false) => {
        setIsOpen(false);

        if (restoreFocus) {
            triggerRef.current?.focus();
        }
    }, []);

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        if (!wrapperRef.current?.contains(event.relatedTarget as Node | null)) {
            close();
        }
    };

    const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
            return;
        }

        if (
            event.key === 'ArrowDown' ||
            event.key === 'ArrowUp' ||
            event.key === 'Home' ||
            event.key === 'End'
        ) {
            event.preventDefault();
            itemRef.current?.focus();
        }
    };

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const onPointerDown = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                close();
            }
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                close(true);
            }
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [close, isOpen]);

    useEffect(() => {
        if (isOpen && !isLoading && isFollowing !== null) {
            itemRef.current?.focus();
        }
    }, [isFollowing, isLoading, isOpen]);

    const handleOpen = async () => {
        if (isOpen) {
            close();
            return;
        }

        setIsOpen(true);

        if (isFollowing !== null || isLoading) {
            return;
        }

        setIsLoading(true);

        try {
            const profile = await ProfileService.getById(userId);

            if (isMountedRef.current) {
                setIsFollowing(profile.isFollowing === true);
            }
        } catch (error) {
            if (isMountedRef.current) {
                toast.error(getApiErrorMessage(error, 'Не удалось загрузить профиль'));
                close(true);
            }
        } finally {
            if (isMountedRef.current) {
                setIsLoading(false);
            }
        }
    };

    const handleToggleFollow = async () => {
        if (isFollowing === null || isPending) {
            return;
        }

        const nextIsFollowing = !isFollowing;
        setIsPending(true);

        try {
            if (nextIsFollowing) {
                await ProfileService.follow(userId);
            } else {
                await ProfileService.unfollow(userId);
            }

            if (!isMountedRef.current) {
                return;
            }

            setIsFollowing(nextIsFollowing);
            toast.success(nextIsFollowing ? 'Вы подписались' : 'Вы отписались');
            close(true);
        } catch (error) {
            if (!isMountedRef.current) {
                return;
            }

            if (parseApiError(error).status === 400) {
                try {
                    const profile = await ProfileService.getById(userId);

                    if (isMountedRef.current) {
                        setIsFollowing(profile.isFollowing === true);
                        close(true);
                    }
                } catch {
                    if (isMountedRef.current) {
                        toast.error(getApiErrorMessage(error, 'Не удалось выполнить действие'));
                    }
                }

                return;
            }

            toast.error(getApiErrorMessage(error, 'Не удалось выполнить действие'));
        } finally {
            if (isMountedRef.current) {
                setIsPending(false);
            }
        }
    };

    return (
        <div className={styles.wrapper} ref={wrapperRef} onBlur={handleBlur}>
            <button
                ref={triggerRef}
                type="button"
                className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ''}`}
                aria-label={`Действия с пользователем @${username}`}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={handleOpen}
            >
                <Icon name="more" size={16} />
            </button>

            {isOpen && (
                <div
                    className={styles.menu}
                    role="menu"
                    aria-label={`Действия с пользователем @${username}`}
                    onKeyDown={handleMenuKeyDown}
                >
                    {isLoading ? (
                        <span className={styles.status} role="status">
                            Загрузка…
                        </span>
                    ) : isFollowing !== null ? (
                        <button
                            ref={itemRef}
                            type="button"
                            role="menuitem"
                            className={styles.item}
                            onClick={handleToggleFollow}
                            disabled={isPending}
                        >
                            {isPending ? 'Загрузка…' : isFollowing ? 'Отписаться' : 'Подписаться'}
                        </button>
                    ) : (
                        <span className={styles.status}>Не удалось загрузить</span>
                    )}
                </div>
            )}
        </div>
    );
};

export default UserActionsMenu;
