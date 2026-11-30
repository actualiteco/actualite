package search_repository

import (
	"context"
	"fmt"
	"strings"
	"uuid"

	"actualiteco/actualite/internal/core/domain"
	postgres_pool "actualiteco/actualite/internal/core/repository/postgres"

	"github.com/jackc/pgx/v5"
)

const userSearchLimit = 20

var escapeLike = strings.NewReplacer("\\", "\\\\", "%", "\\%", "_", "\\_")

func (r *SearchRepository) SearchUsers(ctx context.Context, query string, userID uuid.UUID) ([]domain.UserSummary, error) {
	ctx, cancel := context.WithTimeout(ctx, r.pool.OpTimeout())
	defer cancel()

	const sql = `
		SELECT id::uuid, username, display_name, avatar_url,
			(SELECT COUNT(*) FROM follows WHERE following_id = users.id) AS followers_count,
			(SELECT COUNT(*) FROM follows WHERE follower_id = users.id) AS following_count,
			EXISTS (
				SELECT 1
				FROM follows f
				WHERE f.follower_id = $1
					AND f.following_id = users.id
			) AS is_following
		FROM users
		WHERE username ILIKE $2 OR display_name ILIKE $2
		ORDER BY lower(username), id
		LIMIT $3
	`
	pattern := "%" + escapeLike.Replace(query) + "%"
	rows, err := postgres_pool.ExecutorFromContext(ctx, r.pool).Query(ctx, sql, userID, pattern, userSearchLimit)
	if err != nil {
		return nil, fmt.Errorf("query matching users: %w", err)
	}

	models, err := pgx.CollectRows(rows, pgx.RowToStructByName[userModel])
	if err != nil {
		return nil, fmt.Errorf("collect rows: %w", err)
	}

	return toUserSummaries(models), nil
}
