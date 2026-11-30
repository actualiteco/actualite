package notification_service

import (
	"context"
	"fmt"
	"uuid"
)

func (s *NotificationService) MarkAllRead(ctx context.Context, recipientID uuid.UUID) error {
	return s.txManager.DoWrite(ctx, func(ctx context.Context) error {
		if err := s.repo.MarkAllRead(ctx, recipientID); err != nil {
			return fmt.Errorf("mark all read: %w", err)
		}
		return nil
	})
}
