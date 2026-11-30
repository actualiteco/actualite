package notification_repository

import (
	"actualiteco/actualite/internal/core/domain"
	postgres_pool "actualiteco/actualite/internal/core/repository/postgres"
	"context"
	"fmt"
	"time"
	"uuid"

	"github.com/jackc/pgx/v5"
)

type notificationModel struct {
	ID          uuid.UUID  `db:"id"`
	RecipientID uuid.UUID  `db:"recipient_id"`
	ActorID     uuid.UUID  `db:"actor_id"`
	Type        string     `db:"notification_type"`
	PostID      *uuid.UUID `db:"post_id"`
	CommentID   *uuid.UUID `db:"comment_id"`
	IsRead      bool       `db:"is_read"`
	CreatedAt   time.Time  `db:"created_at"`
	Username    string     `db:"username"`
	DisplayName *string    `db:"display_name"`
	AvatarURL   *string    `db:"avatar_url"`
}

const notificationSelect = `
	SELECT
		n.id::uuid           AS id,
		n.recipient_id::uuid AS recipient_id,
		n.actor_id::uuid     AS actor_id,
		n.type               AS notification_type,
		n.post_id::uuid      AS post_id,
		n.comment_id::uuid   AS comment_id,
		n.is_read            AS is_read,
		n.created_at         AS created_at,
		u.username           AS username,
		u.display_name       AS display_name,
		u.avatar_url         AS avatar_url
	FROM notifications n
	JOIN users u ON u.id = n.actor_id
`

func (r *NotificationsRepository) GetAll(ctx context.Context, recipientID uuid.UUID, limit, offset uint64) ([]domain.NotificationWithActor, error) {
	return r.list(ctx, notificationSelect+`
		WHERE n.recipient_id = $1
		ORDER BY n.created_at DESC
		LIMIT $2 OFFSET $3
	`, recipientID, limit, offset)
}

func (r *NotificationsRepository) GetUnread(ctx context.Context, recipientID uuid.UUID, limit, offset uint64) ([]domain.NotificationWithActor, error) {
	return r.list(ctx, notificationSelect+`
		WHERE n.recipient_id = $1 AND n.is_read = FALSE
		ORDER BY n.created_at DESC
		LIMIT $2 OFFSET $3
	`, recipientID, limit, offset)
}

func (r *NotificationsRepository) list(ctx context.Context, query string, recipientID uuid.UUID, limit, offset uint64) ([]domain.NotificationWithActor, error) {
	ctx, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	rows, err := postgres_pool.ExecutorFromContext(ctx, r.ConnPool).Query(ctx, query, recipientID.String(), limit, offset)
	if err != nil {
		return nil, fmt.Errorf("query notifications: %w", err)
	}

	models, err := pgx.CollectRows(rows, pgx.RowToStructByName[notificationModel])
	if err != nil {
		return nil, fmt.Errorf("collect rows: %w", err)
	}

	return toNotificationWithActorDomains(models), nil
}

func (r *NotificationsRepository) CountAll(ctx context.Context, recipientID uuid.UUID) (uint64, error) {
	return r.count(ctx, `SELECT COUNT(*) FROM notifications WHERE recipient_id = $1`, recipientID)
}

func (r *NotificationsRepository) CountUnread(ctx context.Context, recipientID uuid.UUID) (uint64, error) {
	return r.count(ctx, `SELECT COUNT(*) FROM notifications WHERE recipient_id = $1 AND is_read = FALSE`, recipientID)
}

func (r *NotificationsRepository) count(ctx context.Context, query string, recipientID uuid.UUID) (uint64, error) {
	ctx, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	var count uint64
	if err := postgres_pool.ExecutorFromContext(ctx, r.ConnPool).QueryRow(ctx, query, recipientID.String()).Scan(&count); err != nil {
		return 0, fmt.Errorf("query count: %w", err)
	}

	return count, nil
}

func (r *NotificationsRepository) MarkAllRead(ctx context.Context, recipientID uuid.UUID) error {
	ctx, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	executor := postgres_pool.ExecutorFromContext(ctx, r.ConnPool)
	if _, err := executor.Exec(ctx, `
		UPDATE notifications
		SET is_read = TRUE
		WHERE recipient_id = $1 AND is_read = FALSE
	`, recipientID.String()); err != nil {
		return fmt.Errorf("mark all read: %w", err)
	}

	return nil
}

func toNotificationWithActorDomain(m notificationModel) domain.NotificationWithActor {
	return domain.NotificationWithActor{
		Notification: domain.Notification{
			ID:          m.ID,
			RecipientID: m.RecipientID,
			ActorID:     m.ActorID,
			Type:        domain.NotificationType(m.Type),
			PostID:      m.PostID,
			CommentID:   m.CommentID,
			IsRead:      m.IsRead,
			CreatedAt:   m.CreatedAt,
		},
		Actor: domain.UserSummary{
			ID:          m.ActorID,
			Username:    m.Username,
			DisplayName: m.DisplayName,
			AvatarURL:   m.AvatarURL,
		},
	}
}

func toNotificationWithActorDomains(models []notificationModel) []domain.NotificationWithActor {
	result := make([]domain.NotificationWithActor, len(models))
	for i, m := range models {
		result[i] = toNotificationWithActorDomain(m)
	}
	return result
}
