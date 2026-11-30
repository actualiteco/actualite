package notification_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"uuid"
)

type NotificationsRepository interface {
	GetAll(ctx context.Context, recipientID uuid.UUID, limit, offset uint64) ([]domain.NotificationWithActor, error)
	GetUnread(ctx context.Context, recipientID uuid.UUID, limit, offset uint64) ([]domain.NotificationWithActor, error)
	CountAll(ctx context.Context, recipientID uuid.UUID) (uint64, error)
	CountUnread(ctx context.Context, recipientID uuid.UUID) (uint64, error)
	MarkAllRead(ctx context.Context, recipientID uuid.UUID) error
}

type txManager interface {
	Do(ctx context.Context, fn func(context.Context) error) error
	DoWrite(ctx context.Context, fn func(context.Context) error) error
}

type NotificationService struct {
	repo      NotificationsRepository
	txManager txManager
}

func New(repo NotificationsRepository, txManager txManager) *NotificationService {
	return &NotificationService{
		repo:      repo,
		txManager: txManager,
	}
}
