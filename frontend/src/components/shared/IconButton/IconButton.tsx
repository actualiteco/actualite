import React, { ButtonHTMLAttributes, FC, ReactNode } from 'react';
import styles from './IconButton.module.scss';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
    /** Доступное имя кнопки (обязательно) */
    label: string;
    variant?: 'ghost' | 'outlined';
    size?: 'sm' | 'md';
    children: ReactNode;
}

const IconButton: FC<IconButtonProps> = ({
    label,
    variant = 'ghost',
    size = 'md',
    children,
    className = '',
    type = 'button',
    ...props
}) => (
    <button
        type={type}
        className={`${styles.button} ${styles[variant]} ${styles[size]} ${className}`}
        aria-label={label}
        {...props}
    >
        {children}
    </button>
);

export default IconButton;
