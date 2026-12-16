import React from 'react';
import Icon from '@components/shared/Icon/Icon';
import { useThemeStore } from '@stores/useThemeStore';
import styles from './ThemeToggle.module.scss';

interface ThemeToggleProps {
    /**
     * floating — плавающий переключатель для страниц без лейаута (auth, 404 и т.п.);
     * inline — пункт в сайдбаре/нижней панели AppLayout
     */
    variant?: 'floating' | 'inline';
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'floating' }) => {
    const theme = useThemeStore((state) => state.theme);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);

    if (variant === 'inline') {
        return (
            <button
                type="button"
                className={styles.inlineItem}
                onClick={toggleTheme}
                aria-label="Переключить тему"
            >
                <span className={styles.inlineIcon}>
                    <Icon name={theme === 'light' ? 'sun' : 'moon'} size={16} />
                </span>
                <span className={styles.inlineLabel}>Тема</span>
            </button>
        );
    }

    return (
        <button className={styles.toggle} onClick={toggleTheme} aria-label="Переключить тему">
            <div className={styles.switch}>
                <div className={`${styles.slider} ${theme === 'light' ? styles.active : ''}`}>
                    <Icon name={theme === 'light' ? 'sun' : 'moon'} size={14} className={styles.icon} />
                </div>
            </div>
        </button>
    );
};

export default ThemeToggle;
