import React, { FC, useState } from 'react';
import { toast } from 'react-toastify';
import Button from '@components/shared/Button/Button';
import { useAuthStore } from '@stores/useAuthStore';
import { getApiErrorMessage } from '@utils/error.utils';
import styles from './EmailVerificationBanner.module.scss';

const EmailVerificationBanner: FC = () => {
    const isAuth = useAuthStore((state) => state.isAuth);
    const email = useAuthStore((state) => state.email);
    const emailVerified = useAuthStore((state) => state.emailVerified);
    const requestEmailConfirmation = useAuthStore((state) => state.requestEmailConfirmation);

    const [isSending, setIsSending] = useState(false);

    if (!isAuth || emailVerified) {
        return null;
    }

    const handleSend = async () => {
        if (isSending) {
            return;
        }

        setIsSending(true);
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
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className={styles.banner} role="status">
            <p className={styles.text}>
                <strong className={styles.title}>Подтвердите почту.</strong> Без этого нельзя
                публиковать посты и менять профиль
                {email ? ` — письмо придёт на ${email}` : ''}.
            </p>
            <Button variant="outlined" isLoading={isSending} onClick={handleSend}>
                Отправить письмо
            </Button>
        </div>
    );
};

export default EmailVerificationBanner;
