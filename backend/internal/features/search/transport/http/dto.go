package search_transport

import (
	"actualiteco/actualite/internal/core/domain"
	"uuid"
)

const (
	postIDPathValueKey = "postID"
	userIDPathValueKey = "userID"
	hashtagsQueryKey   = "hashtags"
)

type UserSearchDTOResponse struct {
	ID             uuid.UUID `json:"id" example:"3fa85f64-5717-4562-b3fc-2c963f66afa6"`
	Username       string    `json:"username"`
	DisplayName    *string   `json:"display_name"`
	AvatarURL      *string   `json:"avatar_url"`
	IsFollowing    bool      `json:"is_following"`
	FollowersCount uint64    `json:"followers_count"`
	FollowingCount uint64    `json:"following_count"`
}

type SearchPostsByQueryRequest struct {
	Query string `json:"query" validate:"required,min=1"`
}

func toUserSearchResponse(users []domain.UserSummary) []UserSearchDTOResponse {
	result := make([]UserSearchDTOResponse, len(users))
	for i, user := range users {
		result[i] = UserSearchDTOResponse{
			ID:             user.ID,
			Username:       user.Username,
			DisplayName:    user.DisplayName,
			AvatarURL:      user.AvatarURL,
			IsFollowing:    user.IsFollowing,
			FollowersCount: user.FollowersCount,
			FollowingCount: user.FollowingCount,
		}
	}
	return result
}
