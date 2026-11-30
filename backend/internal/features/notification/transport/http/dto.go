package notification_transport

import (
	"actualiteco/actualite/internal/core/domain"
	"time"
	"uuid"
)

type NotificationDTOResponse struct {
	ID          uuid.UUID  `json:"id"`
	Type        string     `json:"type"`
	ActorID     uuid.UUID  `json:"actor_id"`
	Username    string     `json:"username"`
	DisplayName *string    `json:"display_name"`
	AvatarURL   *string    `json:"avatar_url"`
	PostID      *uuid.UUID `json:"post_id"`
	CommentID   *uuid.UUID `json:"comment_id"`
	IsRead      bool       `json:"is_read"`
	CreatedAt   time.Time  `json:"created_at"`
}

type paginationDTO struct {
	Page       uint64 `json:"page"`
	PageSize   uint64 `json:"page_size"`
	Total      uint64 `json:"total"`
	TotalPages uint64 `json:"total_pages"`
}

type NotificationsWithPaginationDTOResponse struct {
	Notifications []NotificationDTOResponse `json:"notifications"`
	Pagination    paginationDTO             `json:"pagination"`
	UnreadCount   *uint64                   `json:"unread_count,omitempty"`
}

type MarkAllReadResponse struct {
	Message string `json:"message"`
}

func toNotificationResponse(n domain.NotificationWithActor) NotificationDTOResponse {
	return NotificationDTOResponse{
		ID:          n.ID,
		Type:        string(n.Type),
		ActorID:     n.ActorID,
		Username:    n.Actor.Username,
		DisplayName: n.Actor.DisplayName,
		AvatarURL:   n.Actor.AvatarURL,
		PostID:      n.PostID,
		CommentID:   n.CommentID,
		IsRead:      n.IsRead,
		CreatedAt:   n.CreatedAt,
	}
}

func toNotificationsResponse(notifications []domain.NotificationWithActor) []NotificationDTOResponse {
	result := make([]NotificationDTOResponse, len(notifications))
	for i, n := range notifications {
		result[i] = toNotificationResponse(n)
	}
	return result
}

func toPaginationResponse(p domain.Pagination) paginationDTO {
	return paginationDTO{
		Page:       p.Page,
		PageSize:   p.PageSize,
		Total:      p.Total,
		TotalPages: p.TotalPages,
	}
}

func toNotificationsWithPaginationResponse(notifications []domain.NotificationWithActor, pagination domain.Pagination, unreadCount *uint64) NotificationsWithPaginationDTOResponse {
	return NotificationsWithPaginationDTOResponse{
		Notifications: toNotificationsResponse(notifications),
		Pagination:    toPaginationResponse(pagination),
		UnreadCount:   unreadCount,
	}
}
