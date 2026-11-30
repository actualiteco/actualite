package notification_repository

import (
	"actualiteco/actualite/internal/core/domain"
	postgres_pool "actualiteco/actualite/internal/core/repository/postgres"
	"context"
	"fmt"
	"uuid"
)

func (r *NotificationsRepository) DeleteFollow(ctx context.Context, actorID, recipientID uuid.UUID) error {
	ctx, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	executor := postgres_pool.ExecutorFromContext(ctx, r.ConnPool)
	_, err := executor.Exec(ctx, `
		DELETE FROM notifications
		WHERE type = $1 AND actor_id = $2 AND recipient_id = $3
	`, string(domain.NotificationTypeFollow), actorID.String(), recipientID.String())
	if err != nil {
		return fmt.Errorf("exec query: %w", err)
	}

	return nil
}

func (r *NotificationsRepository) DeleteLike(ctx context.Context, actorID, postID uuid.UUID) error {
	ctx, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	executor := postgres_pool.ExecutorFromContext(ctx, r.ConnPool)
	_, err := executor.Exec(ctx, `
		DELETE FROM notifications
		WHERE type = $1 AND actor_id = $2 AND post_id = $3
	`, string(domain.NotificationTypeLike), actorID.String(), postID.String())
	if err != nil {
		return fmt.Errorf("exec query: %w", err)
	}

	return nil
}

func (r *NotificationsRepository) DeleteComment(ctx context.Context, commentID uuid.UUID) error {
	ctx, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	executor := postgres_pool.ExecutorFromContext(ctx, r.ConnPool)
	_, err := executor.Exec(ctx, `
		DELETE FROM notifications
		WHERE type = $1 AND comment_id = $2
	`, string(domain.NotificationTypeComment), commentID.String())
	if err != nil {
		return fmt.Errorf("exec query: %w", err)
	}

	return nil
}
