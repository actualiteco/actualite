import React, { FC, ReactNode, useEffect, useRef } from 'react';
import Icon from '@components/shared/Icon/Icon';
import styles from './Modal.module.scss';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    labelledBy?: string;
    children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
    'button:not([disabled])',
    '[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(', ');

const Modal: FC<ModalProps> = ({ open, onClose, labelledBy, children }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const onCloseRef = useRef(onClose);

    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const modal = modalRef.current;
        const previouslyFocused = document.activeElement as HTMLElement | null;
        const { overflow, paddingRight } = document.body.style;

        // Фон под модалкой не скроллится; ширина скроллбара компенсируется,
        // чтобы контент не прыгал при открытии
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = 'hidden';
        if (scrollbarWidth > 0) {
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        }

        const getFocusable = () =>
            Array.from(modal?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []).filter(
                (element) => element.offsetParent !== null,
            );

        // Фокус — в первое видимое поле формы. Первый input в DOM может быть
        // скрытым (например, file input в EditProfileModal) — берём из отфильтрованного списка
        const focusable = getFocusable();
        const firstField = focusable.find((element) =>
            element.matches('input, textarea, select'),
        );
        (firstField ?? focusable[0] ?? modal)?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onCloseRef.current();
                return;
            }

            if (event.key !== 'Tab') {
                return;
            }

            const items = getFocusable();

            if (!modal?.contains(document.activeElement)) {
                event.preventDefault();
                items[0]?.focus();
                return;
            }

            const first = items[0];
            const last = items[items.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = overflow;
            document.body.style.paddingRight = paddingRight;
            previouslyFocused?.focus();
        };
    }, [open]);

    if (!open) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div
                ref={modalRef}
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
            >
                <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть">
                    <Icon name="close" size={16} />
                </button>
                {children}
            </div>
        </div>
    );
};

export default Modal;
