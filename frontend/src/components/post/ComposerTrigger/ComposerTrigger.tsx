import React, { FC } from 'react';
import Avatar from '@components/shared/Avatar/Avatar';
import Icon from '@components/shared/Icon/Icon';
import { useAuthStore } from '@stores/useAuthStore';
import { useComposeStore } from '@stores/useComposeStore';
import styles from './ComposerTrigger.module.scss';

const ComposerTrigger: FC = () => {
    const { avatarUrl, displayName, username } = useAuthStore();
    const openCompose = useComposeStore((state) => state.open);

    return (
        <div className={styles.row}>
            <Avatar url={avatarUrl} name={displayName ?? username} />
            <button type="button" className={styles.trigger} onClick={openCompose}>
                <span className={styles.placeholder}>Что нового?</span>
                <span className={styles.hint}>
                    <Icon name="edit" size={14} />
                    Написать
                </span>
            </button>
        </div>
    );
};

export default ComposerTrigger;
