import React, { FC, ReactNode, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useUnreadNotifications } from '@hooks/useUnreadNotifications';
import { useAuthStore } from '@stores/useAuthStore';
import EmailVerificationBanner from '@components/auth/EmailVerificationBanner/EmailVerificationBanner';
import { useNotificationStore } from '@stores/useNotificationStore';
import Icon from '@components/shared/Icon/Icon';
import ThemeToggle from '@components/shared/ThemeToggle/ThemeToggle';
import { RoutePath } from '@router/paths';
import styles from './AppLayout.module.scss';

interface AppLayoutProps {
    title: string;
    showBack?: boolean;
    children: ReactNode;
}

const navClass = ({ isActive }: { isActive: boolean }) =>
    `${styles.navItem} ${isActive ? styles.active : ''}`;

const AppLayout: FC<AppLayoutProps> = ({ title, showBack = false, children }) => {
    const navigate = useNavigate();
    const logout = useAuthStore((state) => state.logout);
    const userId = useAuthStore((state) => state.userId);
    const loadProfile = useAuthStore((state) => state.loadProfile);
    const unreadCount = useNotificationStore((state) => state.unreadCount);

    useUnreadNotifications(Boolean(userId));

    useEffect(() => {
        if (!userId) {
            loadProfile().catch(() => undefined);
        }
    }, [userId, loadProfile]);

    const handleLogout = () => {
        logout();
        toast.info('Вы вышли из аккаунта');
    };

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <Link to={RoutePath.feed} className={styles.brand}>
                    actualite
                </Link>
                <nav className={styles.nav}>
                    <NavLink to={RoutePath.feed} end className={navClass}>
                        <span className={styles.navIcon}><Icon name="home" size={16} /></span>
                        <span className={styles.navLabel}>Главная</span>
                    </NavLink>
                    <NavLink to={RoutePath.search} end className={navClass}>
                        <span className={styles.navIcon}><Icon name="search" size={16} /></span>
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
                        <span className={styles.navIcon}><Icon name="user" size={16} /></span>
                        <span className={styles.navLabel}>Мой профиль</span>
                    </NavLink>
                </nav>
                <div className={styles.sidebarBottom}>
                    <ThemeToggle variant="inline" />
                    <button type="button" className={styles.navItem} onClick={handleLogout}>
                        <span className={styles.navIcon}><Icon name="logout" size={16} /></span>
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
                </div>
                <EmailVerificationBanner />
                {children}
            </main>

            <aside className={styles.aside}>
                <h2 className={styles.asideTitle}>Актуальное</h2>
                <p className={styles.asideText}>Здесь появятся популярные темы и хэштеги.</p>
            </aside>
        </div>
    );
};

export default AppLayout;
