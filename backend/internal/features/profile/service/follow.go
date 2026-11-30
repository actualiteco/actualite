package profile_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"fmt"
	"uuid"
)

func (s *ProfileService) Follow(ctx context.Context, followerID, followingID uuid.UUID) error {
	if followerID == followingID {
		return fmt.Errorf("user can't follow themselves: %w", domain.ErrInvalidRequest)
	}

	return s.txManager.DoWrite(ctx, func(ctx context.Context) error {
		if err := s.repo.Follow(ctx, followerID, followingID); err != nil {
			return fmt.Errorf("follow user: %w", err)
		}

		if err := s.notifRepo.Create(ctx, domain.NewFollowNotification(followingID, followerID)); err != nil {
			return fmt.Errorf("create follow notification: %w", err)
		}

		return nil
	})
}

func (s *ProfileService) Unfollow(ctx context.Context, followerID, followingID uuid.UUID) error {
	if followerID == followingID {
		return fmt.Errorf("user can't unfollow themselves: %w", domain.ErrInvalidRequest)
	}

	return s.txManager.DoWrite(ctx, func(ctx context.Context) error {
		if err := s.repo.Unfollow(ctx, followerID, followingID); err != nil {
			return fmt.Errorf("unfollow user: %w", err)
		}

		if err := s.notifRepo.DeleteFollow(ctx, followerID, followingID); err != nil {
			return fmt.Errorf("delete follow notification: %w", err)
		}

		return nil
	})
}
