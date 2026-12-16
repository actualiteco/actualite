import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import TextField from '@components/shared/TextField/TextField';
import Button from '@components/shared/Button/Button';
import { AuthService } from '@services/AuthService';
import { ApiErrorCode } from '@models/apiErrorCodes';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import { isFilled, resetPasswordSchema } from './validation';
import styles from './AuthForms.module.scss';

interface ResetPasswordFormValues {
    password: string;
    repeatPassword: string;
}

interface ResetPasswordFormProps {
    token: string;
    onSuccess: () => void;
    onInvalidToken: () => void;
}

const ResetPasswordForm = ({ token, onSuccess, onInvalidToken }: ResetPasswordFormProps) => {
    const formik = useFormik<ResetPasswordFormValues>({
        initialValues: { password: '', repeatPassword: '' },
        validationSchema: resetPasswordSchema,
        onSubmit: async (values: ResetPasswordFormValues) => {
            try {
                await AuthService.confirmPasswordReset(token, values.password);
                onSuccess();
            } catch (error) {
                const { status, code } = parseApiError(error);

                switch (code) {
                    case ApiErrorCode.PasswordResetTokenInvalidOrExpired:
                        onInvalidToken();
                        break;

                    case ApiErrorCode.InvalidRequest:
                        formik.setFieldError('password', 'Пароль не подходит. Попробуйте другой');
                        break;

                    default:
                        toast.error(
                            status === 429
                                ? 'Слишком много попыток. Попробуйте позже'
                                : getApiErrorMessage(
                                      error,
                                      'Не удалось сменить пароль. Попробуйте ещё раз',
                                  ),
                        );
                    }
            }
        },
    });

    const shown = (name: keyof ResetPasswordFormValues) =>
        Boolean(formik.touched[name]) || formik.values[name] !== '';

    const disabled = !isFilled({ ...formik.values }) || !formik.isValid;

    return (
        <form onSubmit={formik.handleSubmit} className={styles.form} noValidate>
            <h1 className={styles.title}>Новый пароль</h1>
            <p className={styles.subtitle}>Придумайте пароль, которым будете входить в аккаунт</p>

            <TextField
                label="Новый пароль"
                hint="8–64 символа"
                name="password"
                type="password"
                autoComplete="new-password"
                autoFocus
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.password}
                touched={shown('password')}
            />

            <TextField
                label="Повторите пароль"
                name="repeatPassword"
                type="password"
                autoComplete="new-password"
                value={formik.values.repeatPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.repeatPassword}
                touched={shown('repeatPassword')}
            />

            <Button type="submit" fullWidth isLoading={formik.isSubmitting} disabled={disabled}>
                Сменить пароль
            </Button>
        </form>
    );
};

export default ResetPasswordForm;
