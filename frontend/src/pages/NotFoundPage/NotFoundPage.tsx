import React from 'react';
import Brand from '@components/shared/Brand/Brand';
import { useNavigate } from 'react-router-dom';
import Button from '@components/shared/Button/Button';
import ThemeToggle from '@components/shared/ThemeToggle/ThemeToggle';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { RoutePath } from '@router/paths';
import styles from './NotFoundPage.module.scss';

const NotFoundPage = () => {
    const navigate = useNavigate();

    useDocumentTitle('Страница не найдена');

    return (
        <div className={styles.container}>
            <div className={styles.brand}>
                <Brand size="md" />
            </div>
            <div className={styles.code}>404</div>
            <h1 className={styles.title}>Страница не найдена</h1>
            <p className={styles.text}>Возможно, она была удалена или никогда не существовала.</p>
            <div>
                <Button onClick={() => navigate(RoutePath.feed, { replace: true })}>
                    На главную
                </Button>
            </div>
            <ThemeToggle />
        </div>
    );
};

export default NotFoundPage;
