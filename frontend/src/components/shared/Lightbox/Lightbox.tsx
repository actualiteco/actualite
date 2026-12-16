import React, { FC, useEffect, useRef } from 'react';
import Icon from '@components/shared/Icon/Icon';
import styles from './Lightbox.module.scss';

interface LightboxProps {
    src: string;
    alt: string;
    onClose: () => void;
}

const Lightbox: FC<LightboxProps> = ({ src, alt, onClose }) => {
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const { overflow, paddingRight } = document.body.style;

        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        closeRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                onClose();
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = overflow;
            document.body.style.paddingRight = paddingRight;
            previouslyFocused?.focus();
        };
    }, [onClose]);

    return (
        <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true" aria-label="Просмотр изображения">
            <button
                ref={closeRef}
                type="button"
                className={styles.close}
                onClick={onClose}
                aria-label="Закрыть изображение"
            >
                <Icon name="close" size={20} />
            </button>
            <img
                className={styles.image}
                src={src}
                alt={alt}
                onClick={(event) => event.stopPropagation()}
            />
        </div>
    );
};

export default Lightbox;
