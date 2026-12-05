package users_repository

import (
	"actualiteco/actualite/internal/core/domain"
	postgres_pool "actualiteco/actualite/internal/core/repository/postgres"
	"context"
	"fmt"
	"uuid"

	"github.com/jackc/pgx/v5"
)

type followUserModel struct {
	ID             uuid.UUID `db:"id"`
	Username       string    `db:"username"`
	DisplayName    *string   `db:"display_name"`
	AvatarURL      *string   `db:"avatar_url"`
	IsFollowing    bool      `db:"is_following"`
	FollowersCount uint64    `db:"followers_count"`
	FollowingCount uint64    `db:"following_count"`
}

const getFollowersQuery = `
	SELECT u.id::uuid AS id, u.username, u.display_name, u.avatar_url,
		(SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS followers_count,
		(SELECT COUNT(*) FROM follows WHERE follower_id = u.id) AS following_count,
		EXISTS (
			SELECT 1
			FROM follows x
			WHERE x.follower_id = $1
				AND x.following_id = u.id
		) AS is_following
	FROM follows f
	JOIN users u ON u.id = f.follower_id
	WHERE f.following_id = $2
	ORDER BY f.created_at DESC, u.id
	LIMIT $3 OFFSET $4
`

const getFollowingQuery = `
	SELECT u.id::uuid AS id, u.username, u.display_name, u.avatar_url,
		(SELECT COUNT(*) FROM follows WHERE following_id = u.id) AS followers_count,
		(SELECT COUNT(*) FROM follows WHERE follower_id = u.id) AS following_count,
		EXISTS (
			SELECT 1
			FROM follows x
			WHERE x.follower_id = $1
				AND x.following_id = u.id
		) AS is_following
	FROM follows f
	JOIN users u ON u.id = f.following_id
	WHERE f.follower_id = $2
	ORDER BY f.created_at DESC, u.id
	LIMIT $3 OFFSET $4
`

func (r *UsersRepository) GetFollowersCount(ctx context.Context, userID uuid.UUID) (uint64, bool, error) {
	const query = `
		SELECT
			(SELECT COUNT(*) FROM follows WHERE following_id = $1) AS followers_count,
			EXISTS(SELECT 1 FROM users WHERE id = $1) AS user_exists
	`

	return r.getFollowCount(ctx, query, userID)
}

func (r *UsersRepository) GetFollowingCount(ctx context.Context, userID uuid.UUID) (uint64, bool, error) {
	const query = `
		SELECT
			(SELECT COUNT(*) FROM follows WHERE follower_id = $1) AS following_count,
			EXISTS(SELECT 1 FROM users WHERE id = $1) AS user_exists
	`

	return r.getFollowCount(ctx, query, userID)
}

func (r *UsersRepository) GetFollowers(ctx context.Context, viewerID, userID uuid.UUID, limit, offset uint64) ([]domain.UserSummary, error) {
	return r.getFollowList(ctx, getFollowersQuery, viewerID, userID, limit, offset)
}

func (r *UsersRepository) GetFollowing(ctx context.Context, viewerID, userID uuid.UUID, limit, offset uint64) ([]domain.UserSummary, error) {
	return r.getFollowList(ctx, getFollowingQuery, viewerID, userID, limit, offset)
}

func (r *UsersRepository) getFollowCount(ctx context.Context, query string, userID uuid.UUID) (uint64, bool, error) {
	ctxTimeout, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	executor := postgres_pool.ExecutorFromContext(ctxTimeout, r.ConnPool)

	var count uint64
	var userExists bool
	if err := executor.QueryRow(ctxTimeout, query, userID).Scan(&count, &userExists); err != nil {
		return 0, false, fmt.Errorf("get follow count: %w", err)
	}

	return count, userExists, nil
}

func (r *UsersRepository) getFollowList(ctx context.Context, query string, viewerID, userID uuid.UUID, limit, offset uint64) ([]domain.UserSummary, error) {
	ctxTimeout, cancel := context.WithTimeout(ctx, r.ConnPool.OpTimeout())
	defer cancel()

	executor := postgres_pool.ExecutorFromContext(ctxTimeout, r.ConnPool)

	rows, err := executor.Query(ctxTimeout, query, viewerID, userID, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("query follow list: %w", err)
	}

	models, err := pgx.CollectRows(rows, pgx.RowToStructByName[followUserModel])
	if err != nil {
		return nil, fmt.Errorf("collect rows: %w", err)
	}

	users := make([]domain.UserSummary, 0, len(models))
	for _, model := range models {
		users = append(users, domain.UserSummary{
			ID:             model.ID,
			Username:       model.Username,
			DisplayName:    model.DisplayName,
			AvatarURL:      model.AvatarURL,
			IsFollowing:    model.IsFollowing,
			FollowersCount: model.FollowersCount,
			FollowingCount: model.FollowingCount,
		})
	}

	return users, nil
}
