import React, { FC } from 'react';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import type { Profile } from '@models/Profile';
import { getDisplayName } from '@models/Profile';
import styles from './ProfileHeader.module.scss';

interface ProfileHeaderProps {
    profile: Profile;
    isOwn: boolean;
    email?: string | null;
    isFollowBusy: boolean;
    onEdit: () => void;
    onToggleFollow: () => void;
    onShowFollowers: () => void;
    onShowFollowing: () => void;
    onLogout?: () => void;
}

const ProfileHeader: FC<ProfileHeaderProps> = ({
    profile,
    isOwn,
    email,
    isFollowBusy,
    onEdit,
    onToggleFollow,
    onShowFollowers,
    onShowFollowing,
    onLogout,
}) => (
    <section className={styles.header}>
        <Avatar url={profile.avatarUrl} name={getDisplayName(profile)} size={112} />

        <div className={styles.info}>
            <h2 className={styles.name}>{getDisplayName(profile)}</h2>
            {profile.username && <p className={styles.username}>@{profile.username}</p>}
            {profile.status && <p className={styles.status}>{profile.status}</p>}

            <div className={styles.counters}>
                <button
                    type="button"
                    className={styles.counter}
                    onClick={onShowFollowers}
                    aria-label={`${profile.followersCount} подписчиков`}
                >
                    <strong>{profile.followersCount}</strong>
                    <span className={styles.counterLabel}>подписчиков</span>
                </button>
                <button
                    type="button"
                    className={styles.counter}
                    onClick={onShowFollowing}
                    aria-label={`${profile.followingCount} подписок`}
                >
                    <strong>{profile.followingCount}</strong>
                    <span className={styles.counterLabel}>подписок</span>
                </button>
            </div>

            {isOwn && email && <p className={styles.email}>{email}</p>}
        </div>

        <div className={styles.actions}>
            {isOwn ? (
                <>
                    <Button variant="outlined" onClick={onEdit}>
                        Редактировать
                    </Button>
                    {onLogout && (
                        <span className={styles.mobileOnly}>
                            <Button variant="outlined" onClick={onLogout}>
                                Выйти
                            </Button>
                        </span>
                    )}
                </>
            ) : (
                <Button
                    variant={profile.isFollowing ? 'outlined' : 'contained'}
                    className={styles.followButton}
                    onClick={onToggleFollow}
                    disabled={isFollowBusy}
                >
                    {profile.isFollowing ? 'Отписаться' : 'Подписаться'}
                </Button>
            )}
        </div>
    </section>
);

export default ProfileHeader;
