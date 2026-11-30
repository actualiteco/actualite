import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '@components/shared/Avatar/Avatar';
import type { Notification } from '@models/Notification';
import { formatRelativeTime } from '@utils/time.utils';
import styles from './NotificationItem.module.scss';

interface NotificationItemProps {
    notification: Notification;
    isUnread: boolean;
}

const NotificationItem: FC<NotificationItemProps> = ({ notification, isUnread }) => {
    const name = notification.displayName?.trim() || notification.username;
    const className = `${styles.item} ${isUnread ? styles.unread : ''}`;

    const content = (
        <>
            <Avatar url={notification.avatarUrl} name={name} size={40} />
            <span className={styles.body}>
                <span className={styles.text}>
                    <span className={styles.username}>@{notification.username}</span>{' '}
                    {notification.action}
                </span>
                <span className={styles.time}>
                    {formatRelativeTime(notification.createdAt)}
                </span>
            </span>
            {isUnread && <span className={styles.dot} aria-hidden="true" />}
            {isUnread && <span className={styles.visuallyHidden}>Непрочитанное уведомление</span>}
        </>
    );

    if (notification.targetPath) {
        return (
            <Link to={notification.targetPath} className={className}>
                {content}
            </Link>
        );
    }

    return <div className={className}>{content}</div>;
};

export default NotificationItem;
