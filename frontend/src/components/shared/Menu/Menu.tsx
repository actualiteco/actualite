import React, { FC, KeyboardEvent, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import Icon, { IconName } from '@components/shared/Icon/Icon';
import styles from './Menu.module.scss';

interface MenuProps {
    label: string;
    icon?: IconName;
    align?: 'left' | 'right';
    closeOnItemClick?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    triggerClassName?: string;
    children: ReactNode | ((close: (restoreFocus?: boolean) => void) => ReactNode);
}

const Menu: FC<MenuProps> = ({
    label,
    icon = 'more',
    align = 'right',
    closeOnItemClick = true,
    onOpenChange,
    className = '',
    triggerClassName = '',
    children,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const close = useCallback(
        (restoreFocus = false) => {
            setIsOpen(false);
            onOpenChange?.(false);
            if (restoreFocus) {
                triggerRef.current?.focus();
            }
        },
        [onOpenChange],
    );

    const open = useCallback(() => {
        setIsOpen(true);
        onOpenChange?.(true);
    }, [onOpenChange]);

    const getItems = () =>
        Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        getItems()[0]?.focus();

        const onPointerDown = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                close();
            }
        };

        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === 'Escape') {
                close(true);
            }
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [close, isOpen]);

    const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            return;
        }

        event.preventDefault();
        const items = getItems();
        if (items.length === 0) {
            return;
        }

        const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);

        if (event.key === 'Home') {
            items[0].focus();
        } else if (event.key === 'End') {
            items[items.length - 1].focus();
        } else if (event.key === 'ArrowDown') {
            items[(currentIndex + 1) % items.length].focus();
        } else {
            items[(currentIndex - 1 + items.length) % items.length].focus();
        }
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!closeOnItemClick) {
            return;
        }

        const target = (event.target as HTMLElement).closest<HTMLButtonElement>('[role="menuitem"]');
        if (target && !target.disabled) {
            close();
        }
    };

    return (
        <div className={`${styles.wrapper} ${className}`} ref={wrapperRef}>
            <button
                ref={triggerRef}
                type="button"
                className={`${styles.trigger} ${triggerClassName}`}
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={() => (isOpen ? close() : open())}
            >
                <Icon name={icon} size={18} />
            </button>

            {isOpen && (
                <div
                    ref={menuRef}
                    className={`${styles.menu} ${styles[align]}`}
                    role="menu"
                    aria-label={label}
                    onKeyDown={handleMenuKeyDown}
                    onClick={handleMenuClick}
                >
                    {typeof children === 'function' ? children(close) : children}
                </div>
            )}
        </div>
    );
};

export default Menu;
