import React, { FC } from 'react';
import styles from './PostList.module.scss';

const PostListSkeleton: FC = () => (
    <div className={styles.skeletonList} role="status" aria-label="Загрузка публикаций">
        {[0, 1, 2].map((item) => (
            <div key={item} className={styles.skeletonItem}>
                <div className={styles.skeletonAvatar} />
                <div className={styles.skeletonLines}>
                    <div className={styles.skeletonLine} />
                    <div className={styles.skeletonLine} />
                    <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
                </div>
            </div>
        ))}
    </div>
);

export default PostListSkeleton;
