package notification_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"fmt"
	"uuid"
)

func (s *NotificationService) GetUnread(ctx context.Context, recipientID uuid.UUID, page, pageSize *uint64) ([]domain.NotificationWithActor, domain.Pagination, error) {
	pagination := domain.NewPagination(page, pageSize)
	offset, limit, err := pagination.GetOffsetLimit()
	if err != nil {
		return nil, domain.Pagination{}, fmt.Errorf("get offset and limit: %w", err)
	}

	notifications := make([]domain.NotificationWithActor, 0)
	err = s.txManager.Do(ctx, func(ctx context.Context) error {
		count, err := s.repo.CountUnread(ctx, recipientID)
		if err != nil {
			return fmt.Errorf("count unread notifications: %w", err)
		}

		pagination.ParseCount(count)
		if count == 0 {
			return nil
		}

		notifications, err = s.repo.GetUnread(ctx, recipientID, limit, offset)
		if err != nil {
			return fmt.Errorf("get unread notifications: %w", err)
		}

		return nil
	})
	if err != nil {
		return []domain.NotificationWithActor{}, pagination, err
	}

	return notifications, pagination, nil
}
