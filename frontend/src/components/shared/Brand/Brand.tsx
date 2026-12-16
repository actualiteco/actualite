import React, { FC } from 'react';
import styles from './Brand.module.scss';

interface BrandProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const Brand: FC<BrandProps> = ({ size = 'md', className = '' }) => (
    <span className={`${styles.brand} ${styles[size]} ${className}`}>
        <span className={styles.seal} aria-hidden="true">
            a
        </span>
        <span className={styles.word}>actualite</span>
    </span>
);

export default Brand;
