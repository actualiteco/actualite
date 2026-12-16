import React, { FC, ReactNode, useState } from 'react';
import styles from './Tooltip.module.scss';

interface TooltipProps {
    content: ReactNode;
    children: ReactNode;
    className?: string;
}

const Tooltip: FC<TooltipProps> = ({ content, children, className = '' }) => {
    const [visible, setVisible] = useState(false);

    return (
        <span
            className={`${styles.wrapper} ${className}`}
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
            onFocusCapture={() => setVisible(true)}
            onBlurCapture={() => setVisible(false)}
        >
            {children}
            {visible && (
                <span className={styles.bubble} role="tooltip">
                    {content}
                </span>
            )}
        </span>
    );
};

export default Tooltip;
