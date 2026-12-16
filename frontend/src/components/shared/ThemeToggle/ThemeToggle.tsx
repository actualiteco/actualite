import React from 'react';
import Icon from '@components/shared/Icon/Icon';
import { useThemeStore } from '@stores/useThemeStore';
import styles from './ThemeToggle.module.scss';

interface ThemeToggleProps {
    /**
     * floating — квадратная кнопка для страниц без лейаута (auth, 404 и т.п.);
     * inline — пункт в сайдбаре AppLayout;
     * icon — иконка в мобильном app bar
     */
    variant?: 'floating' | 'inline' | 'icon';
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'floating' }) => {
    const theme = useThemeStore((state) => state.theme);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);
    const iconName = theme === 'light' ? 'sun' : 'moon';

    if (variant === 'inline') {
        return (
            <button
                type="button"
                className={styles.inlineItem}
                onClick={toggleTheme}
                aria-label="Переключить тему"
            >
                <span className={styles.inlineIcon}>
                    <Icon name={iconName} size={16} />
                </span>
                <span className={styles.inlineLabel}>Тема</span>
            </button>
        );
    }

    if (variant === 'icon') {
        return (
            <button
                type="button"
                className={styles.iconButton}
                onClick={toggleTheme}
                aria-label="Переключить тему"
            >
                <Icon name={iconName} size={18} />
            </button>
        );
    }

    return (
        <button
            type="button"
            className={styles.toggle}
            onClick={toggleTheme}
            aria-label="Переключить тему"
        >
            <Icon name={iconName} size={18} />
        </button>
    );
};

export default ThemeToggle;
