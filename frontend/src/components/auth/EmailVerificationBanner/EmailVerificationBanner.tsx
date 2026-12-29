import React, { FC } from 'react';
import { toast } from 'react-toastify';
import Button from '@components/shared/Button/Button';
import { useEmailConfirmationCooldown } from '@hooks/useEmailConfirmationCooldown';
import { useAuthStore } from '@stores/useAuthStore';
import { getApiErrorMessage } from '@utils/error.utils';
import styles from './EmailVerificationBanner.module.scss';

const EmailVerificationBanner: FC = () => {
    const isAuth = useAuthStore((state) => state.isAuth);
    const email = useAuthStore((state) => state.email);
    const emailVerified = useAuthStore((state) => state.emailVerified);
    const requestEmailConfirmation = useAuthStore((state) => state.requestEmailConfirmation);
    const isRequesting = useAuthStore((state) => state.isRequestingEmailConfirmation);
    const { secondsLeft, isCoolingDown } = useEmailConfirmationCooldown();

    if (!isAuth || emailVerified) {
        return null;
    }

    const isDisabled = isRequesting || isCoolingDown;
    const buttonLabel = isCoolingDown
        ? `Повторить через ${secondsLeft} с`
        : 'Отправить письмо';

    const handleSend = async () => {
        if (isDisabled) {
            return;
        }

        try {
            const result = await requestEmailConfirmation();
            if (result === 'already-verified') {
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

    return (
        <div className={styles.banner} role="status">
            <p className={styles.text}>
                <strong className={styles.title}>Подтвердите почту.</strong>{' '}
                <span className={styles.longText}>
                    Без этого нельзя публиковать посты и менять профиль
                    {email ? ` — письмо придёт на ${email}` : ''}.
                </span>
                <span className={styles.shortText}>
                    Без этого нельзя публиковать и менять профиль.
                </span>
            </p>
            <Button
                variant="outlined"
                isLoading={isRequesting}
                disabled={isDisabled}
                onClick={handleSend}
            >
                {buttonLabel}
            </Button>
        </div>
    );
};

export default EmailVerificationBanner;
