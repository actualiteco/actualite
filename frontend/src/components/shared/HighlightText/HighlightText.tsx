import React, { FC, ReactNode } from 'react';
import styles from './HighlightText.module.scss';

interface HighlightTextProps {
    text: string;
    query?: string;
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const HighlightText: FC<HighlightTextProps> = ({ text, query }) => {
    const trimmed = (query ?? '').trim();

    if (!trimmed) {
        return <>{text}</>;
    }

    const parts = text.split(new RegExp(`(${escapeRegExp(trimmed)})`, 'ig'));
    const lowerQuery = trimmed.toLowerCase();

    return (
        <>
            {parts.map((part, index): ReactNode =>
                part.toLowerCase() === lowerQuery ? (
                    <mark key={index} className={styles.mark}>
                        {part}
                    </mark>
                ) : (
                    <React.Fragment key={index}>{part}</React.Fragment>
                ),
            )}
        </>
    );
};

export default HighlightText;
