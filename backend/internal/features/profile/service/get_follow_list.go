package profile_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"fmt"
	"uuid"
)

func (s *ProfileService) GetFollowers(ctx context.Context, viewerID, userID uuid.UUID, page, pageSize *uint64) ([]domain.UserSummary, domain.Pagination, error) {
	return s.getFollowList(ctx, userID, page, pageSize, s.repo.GetFollowersCount,
		func(ctx context.Context, limit, offset uint64) ([]domain.UserSummary, error) {
			return s.repo.GetFollowers(ctx, viewerID, userID, limit, offset)
		},
	)
}

func (s *ProfileService) GetFollowing(ctx context.Context, viewerID, userID uuid.UUID, page, pageSize *uint64) ([]domain.UserSummary, domain.Pagination, error) {
	return s.getFollowList(ctx, userID, page, pageSize, s.repo.GetFollowingCount,
		func(ctx context.Context, limit, offset uint64) ([]domain.UserSummary, error) {
			return s.repo.GetFollowing(ctx, viewerID, userID, limit, offset)
		},
	)
}

func (s *ProfileService) getFollowList(
	ctx context.Context,
	userID uuid.UUID,
	page, pageSize *uint64,
	getCount func(ctx context.Context, userID uuid.UUID) (uint64, bool, error),
	getUsers func(ctx context.Context, limit, offset uint64) ([]domain.UserSummary, error),
) ([]domain.UserSummary, domain.Pagination, error) {
	pagination := domain.NewPagination(page, pageSize)
	offset, limit, err := pagination.GetOffsetLimit()
	if err != nil {
		return nil, domain.Pagination{}, fmt.Errorf("get offset and limit: %w", err)
	}

	users := make([]domain.UserSummary, 0)
	err = s.txManager.Do(ctx, func(ctx context.Context) error {
		count, userExists, err := getCount(ctx, userID)
		if err != nil {
			return fmt.Errorf("get count: %w", err)
		}
		if !userExists {
			return fmt.Errorf("no user with id=%s: %w", userID.String(), domain.ErrNotFound)
		}

		pagination.ParseCount(count)

		if count == 0 {
			return nil
		}

		users, err = getUsers(ctx, limit, offset)
		if err != nil {
			return fmt.Errorf("get users: %w", err)
		}

		return nil
	})
	if err != nil {
		return []domain.UserSummary{}, domain.Pagination{}, err
	}

	return users, pagination, nil
}
