import React, { FC } from 'react';
import { formatDayLabel } from '@utils/time.utils';
import styles from './DateSeparator.module.scss';

interface DateSeparatorProps {
    iso?: string;
}

const DateSeparator: FC<DateSeparatorProps> = ({ iso }) => {
    const label = formatDayLabel(iso);

    if (!label) {
        return null;
    }

    return (
        <div className={styles.separator} role="separator">
            <span className={styles.label}>{label}</span>
        </div>
    );
};

export default DateSeparator;
