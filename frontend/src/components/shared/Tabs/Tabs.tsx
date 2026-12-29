import React, { KeyboardEvent, useRef } from 'react';
import styles from './Tabs.module.scss';

export interface TabItem<T extends string = string> {
    id: T;
    label: string;
}

interface TabsProps<T extends string> {
    items: TabItem<T>[];
    value: T;
    onChange: (value: T) => void;
    ariaLabel: string;
    idPrefix: string;
    panelId?: string;
    className?: string;
}

function Tabs<T extends string>({
    items,
    value,
    onChange,
    ariaLabel,
    idPrefix,
    panelId,
    className = '',
}: TabsProps<T>) {
    const refs = useRef<Record<string, HTMLButtonElement | null>>({});

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: T) => {
        const ids = items.map((item) => item.id);
        const index = ids.indexOf(current);
        let next: T | null = null;

        if (event.key === 'ArrowRight') {
            next = ids[(index + 1) % ids.length];
        } else if (event.key === 'ArrowLeft') {
            next = ids[(index - 1 + ids.length) % ids.length];
        } else if (event.key === 'Home') {
            next = ids[0];
        } else if (event.key === 'End') {
            next = ids[ids.length - 1];
        }

        if (next === null) {
            return;
        }

        event.preventDefault();
        onChange(next);
        refs.current[next]?.focus();
    };

    return (
        <div
            className={`${styles.tabs} ${className}`}
            role="tablist"
            aria-label={ariaLabel}
            aria-orientation="horizontal"
        >
            {items.map((item) => {
                const active = item.id === value;

                return (
                    <button
                        key={item.id}
                        ref={(element) => {
                            refs.current[item.id] = element;
                        }}
                        type="button"
                        role="tab"
                        id={`${idPrefix}-tab-${item.id}`}
                        aria-controls={panelId}
                        aria-selected={active}
                        tabIndex={active ? 0 : -1}
                        className={`${styles.tab} ${active ? styles.active : ''}`}
                        onClick={() => onChange(item.id)}
                        onKeyDown={(event) => handleKeyDown(event, item.id)}
                    >
                        {item.label}
                    </button>
                );
            })}
        </div>
    );
}

export default Tabs;
