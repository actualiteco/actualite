import { useState } from 'react';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import TextField from '@components/shared/TextField/TextField';
import Button from '@components/shared/Button/Button';
import { AuthService } from '@services/AuthService';
import { ApiErrorCode } from '@models/apiErrorCodes';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import { forgotPasswordSchema } from './validation';
import styles from './AuthForms.module.scss';

interface ForgotPasswordFormValues {
    email: string;
}

const ForgotPasswordForm = () => {
    const [sentTo, setSentTo] = useState<string | null>(null);

    const formik = useFormik<ForgotPasswordFormValues>({
        initialValues: { email: '' },
        validationSchema: forgotPasswordSchema,
        onSubmit: async (values: ForgotPasswordFormValues) => {
            const email = values.email.trim();

            try {
                await AuthService.requestPasswordReset(email);
                setSentTo(email);
            } catch (error) {
                const { status, code } = parseApiError(error);
                switch (code) {
                    case ApiErrorCode.InvalidRequest:
                        formik.setFieldError('email', 'Некорректный email');
                        break;

                    default:
                        toast.error(
                            status === 429
                                ? 'Слишком много попыток. Попробуйте позже'
                                : getApiErrorMessage(
                                      error,
                                      'Не удалось отправить письмо. Попробуйте ещё раз',
                                  ),
                        );
                    }
            }
        },
    });

    if (sentTo) {
        return (
            <div className={styles.form} role="status" aria-live="polite">
                <h1 id="auth-modal-title" className={styles.title}>Проверьте почту</h1>
                <p className={styles.subtitle}>
                    Если для {sentTo} есть аккаунт с подтверждённой почтой, мы отправили письмо со
                    ссылкой для смены пароля.
                </p>
                <Button variant="outlined" fullWidth onClick={() => setSentTo(null)}>
                    Указать другой адрес
                </Button>
            </div>
        );
    }

    const shown = Boolean(formik.touched.email) || formik.values.email !== '';
    const disabled = formik.values.email.trim() === '' || !formik.isValid;

    return (
        <form onSubmit={formik.handleSubmit} className={styles.form} noValidate>
            <h1 id="auth-modal-title" className={styles.title}>Восстановление пароля</h1>
            <p className={styles.subtitle}>
                Укажите email аккаунта — отправим ссылку для смены пароля
            </p>

            <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                autoFocus
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.email}
                touched={shown}
            />

            <Button type="submit" fullWidth isLoading={formik.isSubmitting} disabled={disabled}>
                Отправить ссылку
            </Button>
        </form>
    );
};

export default ForgotPasswordForm;
