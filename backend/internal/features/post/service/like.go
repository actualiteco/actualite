package post_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"fmt"
	"uuid"
)

func (s *PostsService) Like(ctx context.Context, userID, postID uuid.UUID) error {
	return s.txManager.DoWrite(ctx, func(ctx context.Context) error {
		authorID, err := s.postsRepo.Like(ctx, userID, postID)
		if err != nil {
			return fmt.Errorf("like post: %w", err)
		}

		if authorID == userID {
			return nil
		}

		if err := s.notifRepo.Create(ctx, domain.NewLikeNotification(authorID, userID, postID)); err != nil {
			return fmt.Errorf("create like notification: %w", err)
		}
		return nil
	})
}
func (s *PostsService) Unlike(ctx context.Context, userID, postID uuid.UUID) error {
	return s.txManager.DoWrite(ctx, func(ctx context.Context) error {
		if err := s.postsRepo.Unlike(ctx, userID, postID); err != nil {
			return fmt.Errorf("unlike post: %w", err)
		}

		if err := s.notifRepo.DeleteLike(ctx, userID, postID); err != nil {
			return fmt.Errorf("delete like notification: %w", err)
		}
		return nil
	})
}
