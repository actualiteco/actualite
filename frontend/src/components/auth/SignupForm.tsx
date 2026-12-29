import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import TextField from '@components/shared/TextField/TextField';
import Button from '@components/shared/Button/Button';
import { useAuthStore } from '@stores/useAuthStore';
import { ApiErrorCode } from '@models/apiErrorCodes';
import { getApiErrorMessage, parseApiError } from '@utils/error.utils';
import { isFilled, signupSchema } from './validation';
import styles from './AuthForms.module.scss';

interface SignupFormValues {
    username: string;
    email: string;
    password: string;
}

const SignupForm = () => {
    const register = useAuthStore((state) => state.register);
    const requestEmailConfirmation = useAuthStore((state) => state.requestEmailConfirmation);
    const isLoading = useAuthStore((state) => state.isLoading);

    const formik = useFormik<SignupFormValues>({
        initialValues: { username: '', email: '', password: '' },
        validationSchema: signupSchema,
        onSubmit: async (values: SignupFormValues) => {
            try {
                await register(values.email.trim(), values.username, values.password);
            } catch (error) {
                const { status, code } = parseApiError(error);

                switch (code) {
                    case ApiErrorCode.EmailAlreadyUsed:
                        formik.setFieldError('email', 'Email уже используется');
                        break;

                    case ApiErrorCode.UsernameAlreadyUsed:
                        formik.setFieldError('username', 'Никнейм занят');
                        break;

                    case ApiErrorCode.InvalidRequest:
                        toast.error('Проверьте правильность введённых данных');
                        break;

                    default:
                        toast.error(
                            status === 429
                                ? 'Слишком много попыток. Попробуйте позже'
                                : getApiErrorMessage(
                                      error,
                                      'Не удалось зарегистрироваться. Попробуйте ещё раз',
                                  ),
                        );
                }
                return;
            }

            try {
                const result = await requestEmailConfirmation();
                toast.success(
                    result === 'already-verified'
                        ? 'Добро пожаловать в actualite!'
                        : 'Аккаунт создан. Письмо для подтверждения отправлено на почту',
                );
            } catch {
                toast.success('Добро пожаловать в actualite!');
                toast.warning(
                    'Не удалось отправить письмо для подтверждения — попробуйте позже',
                );
            }
        },
    });

    const shown = (name: keyof SignupFormValues) =>
        Boolean(formik.touched[name]) || formik.values[name] !== '';

    const disabled = !isFilled({ ...formik.values }) || !formik.isValid;

    return (
        <form onSubmit={formik.handleSubmit} className={styles.form} noValidate>
            <h1 id="auth-modal-title" className={styles.title}>Создайте аккаунт</h1>
            <p className={styles.subtitle}>Продолжайте делиться мыслями</p>

            <TextField
                label="Никнейм"
                hint="4–15 символов"
                name="username"
                type="text"
                autoComplete="username"
                value={formik.values.username}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.username}
                touched={shown('username')}
            />

            <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.email}
                touched={shown('email')}
            />

            <TextField
                label="Пароль"
                hint="8–64 символа"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.password}
                touched={shown('password')}
            />

            <Button type="submit" fullWidth isLoading={isLoading} disabled={disabled}>
                Зарегистрироваться
            </Button>
        </form>
    );
};

export default SignupForm;
