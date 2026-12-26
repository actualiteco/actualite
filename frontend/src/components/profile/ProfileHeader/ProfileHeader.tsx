import React, { FC } from 'react';
import Avatar from '@components/shared/Avatar/Avatar';
import Button from '@components/shared/Button/Button';
import Icon from '@components/shared/Icon/Icon';
import type { Profile } from '@models/Profile';
import { getDisplayName } from '@models/Profile';
import { pluralizeRu } from '@utils/string.utils';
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
}) => {
    const followersLabel = pluralizeRu(profile.followersCount, [
        'подписчик',
        'подписчика',
        'подписчиков',
    ]);
    const followingLabel = pluralizeRu(profile.followingCount, [
        'подписка',
        'подписки',
        'подписок',
    ]);

    return (
        <section className={styles.header}>
            <Avatar url={profile.avatarUrl} name={getDisplayName(profile)} size={96} />

            <div className={styles.info}>
                <div className={styles.top}>
                    <div className={styles.nameRow}>
                        <h2 className={styles.name}>{getDisplayName(profile)}</h2>
                        {profile.username && (
                            <span className={styles.username}>@{profile.username}</span>
                        )}
                    </div>

                    <div className={styles.actions}>
                        {isOwn ? (
                            <>
                                <button
                                    type="button"
                                    className={styles.textAction}
                                    onClick={onEdit}
                                >
                                    <Icon name="edit" size={14} />
                                    Редактировать
                                </button>
                                {onLogout && (
                                    <span className={styles.mobileOnly}>
                                        <button
                                            type="button"
                                            className={styles.textAction}
                                            onClick={onLogout}
                                        >
                                            <Icon name="logout" size={14} />
                                            Выйти
                                        </button>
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
                </div>

                {profile.status && <p className={styles.status}>{profile.status}</p>}

                <div className={styles.meta}>
                    <div className={styles.counters}>
                        <button
                            type="button"
                            className={styles.counter}
                            onClick={onShowFollowers}
                            aria-label={`${profile.followersCount} ${followersLabel}`}
                        >
                            <strong>{profile.followersCount}</strong>
                            <span>{followersLabel}</span>
                        </button>
                        <button
                            type="button"
                            className={styles.counter}
                            onClick={onShowFollowing}
                            aria-label={`${profile.followingCount} ${followingLabel}`}
                        >
                            <strong>{profile.followingCount}</strong>
                            <span>{followingLabel}</span>
                        </button>
                    </div>

                    {isOwn && email && <p className={styles.email}>{email}</p>}
                </div>
            </div>
        </section>
    );
};

export default ProfileHeader;
