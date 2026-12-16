import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ForgotPasswordForm from '@components/auth/ForgotPasswordForm';
import ResetPasswordForm from '@components/auth/ResetPasswordForm';
import Brand from '@components/shared/Brand/Brand';
import Button from '@components/shared/Button/Button';
import Icon from '@components/shared/Icon/Icon';
import ThemeToggle from '@components/shared/ThemeToggle/ThemeToggle';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useAuthStore } from '@stores/useAuthStore';
import { RoutePath } from '@router/paths';
import styles from './ResetPasswordPage.module.scss';

type ResetStatus = 'form' | 'success' | 'invalid';

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token')?.trim() ?? '';

    const isAuth = useAuthStore((state) => state.isAuth);
    const [status, setStatus] = useState<ResetStatus>('form');

    useDocumentTitle('Сброс пароля');

    const renderContent = () => {
        if (status === 'success') {
            return (
                <div className={styles.content} role="status" aria-live="polite">
                    <div className={styles.mark} aria-hidden="true">
                        <Icon name="check" size={96} />
                    </div>
                    <h1 className={styles.title}>Пароль изменён</h1>
                    <p className={styles.text}>Теперь можно войти в аккаунт с новым паролем.</p>
                    <div className={styles.actions}>
                        <Button
                            onClick={() =>
                                navigate(isAuth ? RoutePath.feed : RoutePath.auth, { replace: true })
                            }
                        >
                            {isAuth ? 'Перейти в ленту' : 'Войти'}
                        </Button>
                    </div>
                </div>
            );
        }

        if (!token || status === 'invalid') {
            return (
                <div className={styles.content}>
                    <div className={styles.mark} aria-hidden="true">
                        <Icon name="close" size={96} />
                    </div>
                    <h1 className={styles.title}>Ссылка недействительна</h1>
                    <p className={styles.text} role="alert">
                        {token
                            ? 'Возможно, ссылка устарела или уже была использована. '
                            : 'В ссылке нет токена для смены пароля. '}
                        Запросите новое письмо.
                    </p>
                    <div className={styles.form}>
                        <ForgotPasswordForm />
                    </div>
                    <div className={styles.actions}>
                        <Button variant="text" onClick={() => navigate('/')}>
                            На главную
                        </Button>
                    </div>
                </div>
            );
        }

        return (
            <div className={styles.content}>
                <div className={styles.form}>
                    <ResetPasswordForm
                        token={token}
                        onSuccess={() => setStatus('success')}
                        onInvalidToken={() => setStatus('invalid')}
                    />
                </div>
            </div>
        );
    };

    return (
        <div className={styles.container}>
            <div className={styles.brand}>
                <Brand size="md" />
            </div>
            {renderContent()}
            <ThemeToggle />
        </div>
    );
};

export default ResetPasswordPage;
