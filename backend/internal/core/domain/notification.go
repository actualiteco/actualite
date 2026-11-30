package domain

import (
	"time"
	"uuid"
)

type NotificationType string

const (
	NotificationTypeFollow  NotificationType = "follow"
	NotificationTypeLike    NotificationType = "like"
	NotificationTypeComment NotificationType = "comment"
)

type Notification struct {
	ID          uuid.UUID
	RecipientID uuid.UUID
	ActorID     uuid.UUID
	Type        NotificationType
	PostID      *uuid.UUID
	CommentID   *uuid.UUID
	IsRead      bool
	CreatedAt   time.Time
}

func NewFollowNotification(recipientID, actorID uuid.UUID) Notification {
	return Notification{
		ID:          uuid.New(),
		RecipientID: recipientID,
		ActorID:     actorID,
		Type:        NotificationTypeFollow,
	}
}

func NewLikeNotification(recipientID, actorID, postID uuid.UUID) Notification {
	return Notification{
		ID:          uuid.New(),
		RecipientID: recipientID,
		ActorID:     actorID,
		Type:        NotificationTypeLike,
		PostID:      &postID,
	}
}

func NewCommentNotification(recipientID, actorID, postID, commentID uuid.UUID) Notification {
	return Notification{
		ID:          uuid.New(),
		RecipientID: recipientID,
		ActorID:     actorID,
		Type:        NotificationTypeComment,
		PostID:      &postID,
		CommentID:   &commentID,
	}
}

type NotificationWithActor struct {
	Notification
	Actor UserSummary
}
