import type { NotificationDTO } from '@models/api.types';
import { getPostPath, getProfilePath } from '@router/paths';

export type NotificationType = 'follow' | 'like' | 'comment';

export interface Notification {
    id: string;
    type: NotificationType;
    actorId: string;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
    postId: string | null;
    commentId: string | null;
    isRead: boolean;
    createdAt: string;
    /** Действие актора, например «оценил ваш пост» (F_Notif_1–3). */
    action: string;
    targetPath: string | null;
}

const ACTIONS: Record<NotificationType, string> = {
    follow: 'подписался на вас',
    like: 'оценил ваш пост',
    comment: 'оставил комментарий',
};

const parseType = (value?: string): NotificationType | null => {
    if (value === 'follow' || value === 'like' || value === 'comment') {
        return value;
    }

    return null;
};

const getTargetPath = (
    type: NotificationType,
    actorId: string,
    postId: string | null,
    commentId: string | null,
): string | null => {
    if (type === 'follow') {
        return getProfilePath(actorId);
    }

    // Комментарий — это пост с parent_id, поэтому ведём на него самого:
    // карточка комментария покажет, в ответ на что он написан (F_Com_4, F_Com_6).
    if (type === 'comment') {
        const commentTarget = commentId ?? postId;
        return commentTarget ? getPostPath(commentTarget) : null;
    }

    return postId ? getPostPath(postId) : null;
};

export const toNotification = (dto: NotificationDTO): Notification | null => {
    const type = parseType(dto.type);

    if (!dto.id || !dto.actor_id || !dto.username || !type) {
        return null;
    }

    return {
        id: dto.id,
        type,
        actorId: dto.actor_id,
        username: dto.username,
        displayName: dto.display_name ?? null,
        avatarUrl: dto.avatar_url ?? null,
        postId: dto.post_id ?? null,
        commentId: dto.comment_id ?? null,
        isRead: Boolean(dto.is_read),
        createdAt: dto.created_at ?? '',
        action: ACTIONS[type],
        targetPath: getTargetPath(type, dto.actor_id, dto.post_id ?? null, dto.comment_id ?? null),
    };
};
