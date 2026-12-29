import React, { useState, useEffect } from 'react';
import Modal from '@components/shared/Modal/Modal';
import Button from '@components/shared/Button/Button';
import SigninForm from './SigninForm';
import SignupForm from './SignupForm';
import ForgotPasswordForm from './ForgotPasswordForm';
import styles from './AuthModal.module.scss';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface AuthModalProps {
    open: boolean;
    handleClose: () => void;
    initialMode?: 'signin' | 'signup';
}

const AuthModal: React.FC<AuthModalProps> = ({ open, handleClose, initialMode = 'signup' }) => {
    const [mode, setMode] = useState<AuthMode>(initialMode);

    useEffect(() => {
        if (open) {
            setMode(initialMode);
        }
    }, [open, initialMode]);

    return (
        <Modal open={open} onClose={handleClose} labelledBy="auth-modal-title">
            <div className={styles.modalContent}>
                {mode === 'signup' && <SignupForm />}
                {mode === 'signin' && <SigninForm onForgotPassword={() => setMode('forgot')} />}
                {mode === 'forgot' && <ForgotPasswordForm />}
                <div className={styles.switchSection}>
                    {mode === 'forgot' ? (
                        <Button variant="outlined" fullWidth onClick={() => setMode('signin')}>
                            Вернуться ко входу
                        </Button>
                    ) : (
                        <>
                            <p className={styles.switchText}>
                                {mode === 'signup' ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
                            </p>
                            <Button
                                variant="outlined"
                                fullWidth
                                onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
                            >
                                {mode === 'signup' ? 'Войти' : 'Зарегистрироваться'}
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default AuthModal;
