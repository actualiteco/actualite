import React, { FC } from 'react';
import styles from './PostList.module.scss';

interface PostListSkeletonProps {
    count?: number;
}

const PostListSkeleton: FC<PostListSkeletonProps> = ({ count = 3 }) => (
    <div className={styles.skeletonList} role="status" aria-label="Загрузка публикаций">
        {Array.from({ length: count }, (_, item) => (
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
