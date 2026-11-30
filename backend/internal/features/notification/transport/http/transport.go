package notification_transport

import (
	"context"
	"net/http"
	"uuid"

	"actualiteco/actualite/internal/core/domain"
	"actualiteco/actualite/internal/core/transport/server"
)

type notificationService interface {
	GetAll(ctx context.Context, recipientID uuid.UUID, page, pageSize *uint64) ([]domain.NotificationWithActor, domain.Pagination, error)
	GetUnread(ctx context.Context, recipientID uuid.UUID, page, pageSize *uint64) ([]domain.NotificationWithActor, domain.Pagination, error)
	MarkAllRead(ctx context.Context, recipientID uuid.UUID) error
}

type NotificationHTTPHandler struct {
	service notificationService
}

func NewNotificationHTTPHandler(service notificationService) *NotificationHTTPHandler {
	return &NotificationHTTPHandler{service: service}
}

func (h *NotificationHTTPHandler) Routes() []server.Route {
	return []server.Route{
		{
			Method:       http.MethodGet,
			URL:          "/notifications",
			Handler:      h.GetAll,
			AuthRequired: true,
		},
		{
			Method:       http.MethodGet,
			URL:          "/notifications/unread",
			Handler:      h.GetUnread,
			AuthRequired: true,
		},
		{
			Method:       http.MethodPost,
			URL:          "/notifications/read",
			Handler:      h.MarkAllRead,
			AuthRequired: true,
		},
	}
}
