package post_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"fmt"
	"uuid"
)

func (s *PostsService) Create(ctx context.Context, userID uuid.UUID, content string, parentID *uuid.UUID, imageURL *string) (domain.Post, error) {
	post, err := domain.NewPost(userID, content, imageURL, parentID)
	if err != nil {
		return domain.Post{}, fmt.Errorf("create post domain: %w", err)
	}

	tags := domain.ExtractTags(post.Content)

	var createdPost domain.Post
	err = s.txManager.DoWrite(ctx, func(ctx context.Context) error {
		var err error
		createdPost, err = s.postsRepo.CreatePost(ctx, post, tags)
		if err != nil {
			return err
		}

		if parentID == nil {
			return nil
		}

		parent, err := s.postsRepo.GetPostByID(ctx, userID, *parentID)
		if err != nil {
			return fmt.Errorf("get parent post: %w", err)
		}

		if parent.Post.UserID == userID {
			return nil
		}

		n := domain.NewCommentNotification(parent.Post.UserID, userID, *parentID, createdPost.ID)
		if err := s.notifRepo.Create(ctx, n); err != nil {
			return fmt.Errorf("create comment notification: %w", err)
		}

		return nil
	})
	if err != nil {
		return domain.Post{}, err
	}

	return createdPost, nil
}
