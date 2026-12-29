import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import SigninForm from '@components/auth/SigninForm';
import Brand from '@components/shared/Brand/Brand';
import Button from '@components/shared/Button/Button';
import Icon from '@components/shared/Icon/Icon';
import ThemeToggle from '@components/shared/ThemeToggle/ThemeToggle';
import { useEmailConfirmationCooldown } from '@hooks/useEmailConfirmationCooldown';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { ApiErrorCode } from '@models/apiErrorCodes';
import { useAuthStore } from '@stores/useAuthStore';
import { RoutePath } from '@router/paths';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import styles from './ConfirmEmailPage.module.scss';

type ConfirmStatus = 'idle' | 'confirming' | 'success' | 'already' | 'invalid' | 'error';

const ConfirmEmailPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token')?.trim() ?? '';

    const isAuth = useAuthStore((state) => state.isAuth);
    const userId = useAuthStore((state) => state.userId);
    const email = useAuthStore((state) => state.email);
    const emailVerified = useAuthStore((state) => state.emailVerified);
    const confirmEmail = useAuthStore((state) => state.confirmEmail);
    const requestEmailConfirmation = useAuthStore((state) => state.requestEmailConfirmation);
    const isRequestingEmailConfirmation = useAuthStore(
        (state) => state.isRequestingEmailConfirmation,
    );
    const logout = useAuthStore((state) => state.logout);
    const { secondsLeft, isCoolingDown } = useEmailConfirmationCooldown();

    useDocumentTitle('Подтверждение почты');

    const [status, setStatus] = useState<ConfirmStatus>('idle');
    const [attempt, setAttempt] = useState(0);
    const attemptedTokenRef = useRef<string | null>(null);
    const confirmRequestRef = useRef(0);

    useEffect(() => {
        if (!isAuth) {
            attemptedTokenRef.current = null;
            return;
        }

        if (!token) {
            return;
        }

        if (emailVerified && attemptedTokenRef.current !== token) {
            // Почта уже подтверждена: старый confirm, если он ещё летит,
            // не должен перезаписать этот результат.
            attemptedTokenRef.current = token;
            confirmRequestRef.current += 1;
            setStatus('already');
            return;
        }

        if (attemptedTokenRef.current === token) {
            return;
        }

        const sessionUserId = userId;
        const requestId = ++confirmRequestRef.current;
        attemptedTokenRef.current = token;

        const isCurrentRequest = () => {
            const currentUserId = useAuthStore.getState().userId;
            return (
                confirmRequestRef.current === requestId &&
                (currentUserId === null || currentUserId === sessionUserId)
            );
        };

        const confirm = async () => {
            setStatus('confirming');

            try {
                const result = await confirmEmail(token);
                if (!isCurrentRequest()) {
                    return;
                }
                setStatus(result === 'already-verified' ? 'already' : 'success');
            } catch (error) {
                if (!isCurrentRequest()) {
                    return;
                }
                // Неверный токен — единственный 401, который относится к ссылке.
                // Остальные 401 (протухший access/refresh) обрабатывает api-слой.
                setStatus(
                    parseApiError(error).code === ApiErrorCode.PasswordResetTokenInvalidOrExpired
                        ? 'invalid'
                        : 'error',
                );
            }
        };

        void confirm();
    }, [token, isAuth, userId, emailVerified, attempt, confirmEmail]);

    const isResendDisabled = isRequestingEmailConfirmation || isCoolingDown;
    const resendLabel = isCoolingDown
        ? `Повторить через ${secondsLeft} с`
        : 'Отправить письмо ещё раз';

    const handleResend = async () => {
        if (!isAuth || isResendDisabled) {
            return;
        }

        try {
            const result = await requestEmailConfirmation();
            if (result === 'already-verified') {
                confirmRequestRef.current += 1;
                setStatus('already');
                toast.info('Почта уже подтверждена');
            } else {
                toast.success(
                    email ? `Письмо отправлено на ${email}` : 'Письмо отправлено на почту',
                );
            }
        } catch (error) {
            toast.error(
                getApiErrorMessage(error, 'Не удалось отправить письмо. Попробуйте позже'),
            );
        }
    };

    const handleRetry = () => {
        attemptedTokenRef.current = null;
        confirmRequestRef.current += 1;
        setStatus('idle');
        setAttempt((value) => value + 1);
    };

    const handleLogout = () => {
        attemptedTokenRef.current = null;
        confirmRequestRef.current += 1;
        setStatus('idle');
        logout();
        toast.info('Вы вышли из аккаунта');
    };

    const renderResendAction = () =>
        isAuth ? (
            <Button
                variant="outlined"
                isLoading={isRequestingEmailConfirmation}
                disabled={isResendDisabled}
                onClick={handleResend}
            >
                {resendLabel}
            </Button>
        ) : (
            <Button onClick={() => navigate(RoutePath.auth)}>Войти</Button>
        );

    const renderContent = () => {
        if (!token) {
            return (
                <div className={styles.content} role="alert">
                    <div className={styles.mark} aria-hidden="true">
                        <Icon name="close" size={96} />
                    </div>
                    <h1 className={styles.title}>Ссылка недействительна</h1>
                    <p className={styles.text}>
                        В ссылке нет токена подтверждения. Откройте ссылку из письма или
                        запросите новое письмо.
                    </p>
                    <div className={styles.actions}>
                        {renderResendAction()}
                        <Button variant="text" onClick={() => navigate('/')}>
                            На главную
                        </Button>
                    </div>
                </div>
            );
        }

        if (status === 'success' || status === 'already') {
            const title =
                status === 'already' ? 'Почта уже подтверждена' : 'Почта подтверждена';
            const text =
                status === 'already'
                    ? 'Этот адрес уже был подтверждён ранее.'
                    : 'Теперь вы можете публиковать посты и менять профиль.';

            return (
                <div className={styles.content} role="status" aria-live="polite">
                    <div className={styles.mark} aria-hidden="true">
                        <Icon name="check" size={96} />
                    </div>
                    <h1 className={styles.title}>{title}</h1>
                    <p className={styles.text}>
                        {email && <span className={styles.email}>{email}</span>}
                        {email ? '. ' : ''}
                        {text}
                    </p>
                    <div className={styles.actions}>
                        {isAuth ? (
                            <Button onClick={() => navigate(RoutePath.feed, { replace: true })}>
                                Перейти в ленту
                            </Button>
                        ) : (
                            <>
                                <Button onClick={() => navigate(RoutePath.auth)}>Войти</Button>
                                <span className={styles.hint}>
                                    Сессия не обновилась. Войдите заново, чтобы продолжить.
                                </span>
                            </>
                        )}
                    </div>
                </div>
            );
        }

        if (!isAuth) {
            return (
                <div className={styles.content}>
                    <h1 className={styles.title}>Подтвердите почту</h1>
                    <p className={styles.text}>
                        Войдите в аккаунт, чтобы подтвердить почту по ссылке из письма.
                    </p>
                    <div className={styles.form}>
                        <SigninForm />
                    </div>
                </div>
            );
        }

        if (status === 'invalid') {
            return (
                <div className={styles.content} role="alert">
                    <div className={styles.mark} aria-hidden="true">
                        <Icon name="close" size={96} />
                    </div>
                    <h1 className={styles.title}>Ссылка недействительна</h1>
                    <p className={styles.text}>
                        Возможно, ссылка устарела или уже была использована. Запросите новое
                        письмо — оно придёт на адрес вашего аккаунта.
                    </p>
                    <div className={styles.actions}>
                        <Button
                            isLoading={isRequestingEmailConfirmation}
                            disabled={isResendDisabled}
                            onClick={handleResend}
                        >
                            {resendLabel}
                        </Button>
                        <Button variant="outlined" onClick={handleLogout}>
                            Выйти из аккаунта
                        </Button>
                        <Button variant="text" onClick={() => navigate('/')}>
                            На главную
                        </Button>
                    </div>
                </div>
            );
        }

        if (status === 'error') {
            return (
                <div className={styles.content} role="alert">
                    <div className={styles.mark} aria-hidden="true">
                        <Icon name="close" size={96} />
                    </div>
                    <h1 className={styles.title}>Не удалось подтвердить почту</h1>
                    <p className={styles.text}>
                        Проверьте соединение с сервером и попробуйте ещё раз.
                    </p>
                    <div className={styles.actions}>
                        <Button onClick={handleRetry}>Повторить</Button>
                        <Button variant="text" onClick={() => navigate('/')}>
                            На главную
                        </Button>
                    </div>
                </div>
            );
        }

        return (
            <div className={styles.content} role="status" aria-live="polite">
                <h1 className={styles.title}>Подтверждаем почту…</h1>
                <p className={styles.text}>Это займёт несколько секунд.</p>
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

export default ConfirmEmailPage;
