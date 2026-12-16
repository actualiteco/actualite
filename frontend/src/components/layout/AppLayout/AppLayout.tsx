import React, { FC, ReactNode, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUnreadNotifications } from '@hooks/useUnreadNotifications';
import { useAuthStore } from '@stores/useAuthStore';
import { useComposeStore } from '@stores/useComposeStore';
import EmailVerificationBanner from '@components/auth/EmailVerificationBanner/EmailVerificationBanner';
import { useNotificationStore } from '@stores/useNotificationStore';
import Brand from '@components/shared/Brand/Brand';
import Icon from '@components/shared/Icon/Icon';
import ThemeToggle from '@components/shared/ThemeToggle/ThemeToggle';
import { RoutePath } from '@router/paths';
import styles from './AppLayout.module.scss';

interface AppLayoutProps {
    title: string;
    meta?: string;
    showBack?: boolean;
    children: ReactNode;
}

const navClass = ({ isActive }: { isActive: boolean }) =>
    `${styles.navItem} ${isActive ? styles.active : ''}`;

const AppLayout: FC<AppLayoutProps> = ({ title, meta, showBack = false, children }) => {
    const navigate = useNavigate();
    const logout = useAuthStore((state) => state.logout);
    const userId = useAuthStore((state) => state.userId);
    const loadProfile = useAuthStore((state) => state.loadProfile);
    const unreadCount = useNotificationStore((state) => state.unreadCount);
    const openCompose = useComposeStore((state) => state.open);

    useUnreadNotifications(Boolean(userId));

    useEffect(() => {
        if (!userId) {
            loadProfile().catch(() => undefined);
        }
    }, [userId, loadProfile]);

    // Приглушаем фоновое свечение в рабочем приложении (активнее — на welcome-экранах)
    useEffect(() => {
        document.documentElement.setAttribute('data-surface', 'app');

        return () => {
            document.documentElement.removeAttribute('data-surface');
        };
    }, []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (
                event.defaultPrevented ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                useComposeStore.getState().isOpen
            ) {
                return;
            }

            const target = event.target as HTMLElement | null;
            if (target?.closest('input, textarea, select, [contenteditable="true"]')) {
                return;
            }

            if (event.code === 'Slash') {
                event.preventDefault();
                navigate(RoutePath.search);
                return;
            }

            if (event.code === 'KeyC') {
                event.preventDefault();
                openCompose();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [navigate, openCompose]);

    const handleLogout = () => {
        logout();
        toast.info('Вы вышли из аккаунта');
    };

    return (
        <div className={styles.layout}>
            <header className={styles.mobileBar}>
                {showBack ? (
                    <button
                        type="button"
                        className={styles.barBack}
                        onClick={() => navigate(-1)}
                        aria-label="Назад"
                    >
                        <Icon name="arrowLeft" size={18} />
                    </button>
                ) : (
                    <span className={styles.barSeal} aria-hidden="true">
                        a
                    </span>
                )}
                <h1 className={styles.barTitle}>{title}</h1>
                <ThemeToggle variant="icon" />
            </header>

            <aside className={styles.sidebar}>
                <Link to={RoutePath.feed} className={styles.brandLink} aria-label="actualite — на главную">
                    <Brand size="md" />
                </Link>
                <p className={styles.issue}>Ежедневное издание</p>

                <button type="button" className={styles.composeButton} onClick={openCompose}>
                    <Icon name="edit" size={16} />
                    <span>Написать</span>
                </button>

                <nav className={styles.nav}>
                    <NavLink to={RoutePath.feed} end className={navClass}>
                        <span className={styles.navIcon}>
                            <Icon name="home" size={16} />
                        </span>
                        <span className={styles.navLabel}>Главная</span>
                    </NavLink>
                    <NavLink to={RoutePath.search} end className={navClass}>
                        <span className={styles.navIcon}>
                            <Icon name="search" size={16} />
                        </span>
                        <span className={styles.navLabel}>Поиск</span>
                    </NavLink>
                    <NavLink to={RoutePath.notifications} end className={navClass}>
                        <span className={styles.navIcon}>
                            <Icon name="bell" size={16} />
                            {unreadCount > 0 && (
                                <span className={styles.badge}>
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </span>
                        <span className={styles.navLabel}>Уведомления</span>
                    </NavLink>
                    <NavLink to={RoutePath.profile} end className={navClass}>
                        <span className={styles.navIcon}>
                            <Icon name="user" size={16} />
                        </span>
                        <span className={styles.navLabel}>Мой профиль</span>
                    </NavLink>
                </nav>

                <div className={styles.sidebarBottom}>
                    <ThemeToggle variant="inline" />
                    <button type="button" className={styles.navItem} onClick={handleLogout}>
                        <span className={styles.navIcon}>
                            <Icon name="logout" size={16} />
                        </span>
                        <span className={styles.navLabel}>Выйти</span>
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                <div className={styles.header}>
                    {showBack && (
                        <button
                            type="button"
                            className={styles.back}
                            onClick={() => navigate(-1)}
                            aria-label="Назад"
                        >
                            <Icon name="arrowLeft" size={18} />
                        </button>
                    )}
                    <h1 className={styles.title}>{title}</h1>
                    {meta && <span className={styles.headerMeta}>{meta}</span>}
                </div>
                <EmailVerificationBanner />
                {children}
            </main>

            <aside className={styles.aside}>
                <h2 className={styles.asideTitle}>Актуальное</h2>
                <p className={styles.asideText}>Здесь появятся популярные темы и хэштеги.</p>
            </aside>

            <button
                type="button"
                className={styles.fab}
                onClick={openCompose}
                aria-label="Написать пост"
            >
                <Icon name="edit" size={22} />
            </button>
        </div>
    );
};

export default AppLayout;
