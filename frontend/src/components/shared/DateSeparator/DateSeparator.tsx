import React, { FC } from 'react';
import { formatDayLabel } from '@utils/time.utils';
import styles from './DateSeparator.module.scss';

interface DateSeparatorProps {
    iso?: string;
    compact?: boolean;
}

const DateSeparator: FC<DateSeparatorProps> = ({ iso, compact = false }) => {
    const label = formatDayLabel(iso);

    if (!label) {
        return null;
    }

    return (
        <div
            className={`${styles.separator} ${compact ? styles.compact : ''}`}
            role="separator"
        >
            <span className={styles.label}>{label}</span>
        </div>
    );
};

export default DateSeparator;
