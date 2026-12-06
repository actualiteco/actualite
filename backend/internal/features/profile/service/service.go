package profile_service

import (
	"actualiteco/actualite/internal/core/domain"
	"context"
	"io"
	"uuid"
)

type ProfileService struct {
	repo      usersRepo
	notifRepo notificationsRepo
	storage   fileStorage
	txManager txManager
}

type fileStorage interface {
	Upload(ctx context.Context, filename string, file io.Reader) (string, error)
}

type txManager interface {
	DoWrite(ctx context.Context, fn func(context.Context) error) error
	Do(ctx context.Context, fn func(ctx context.Context) error) error
}

type notificationsRepo interface {
	Create(ctx context.Context, n domain.Notification) error
	DeleteFollow(ctx context.Context, actorID, recipientID uuid.UUID) error
}

type usersRepo interface {
	GetOwnProfile(ctx context.Context, id uuid.UUID) (domain.User, error)
	GetUserByID(ctx context.Context, id, targetID uuid.UUID) (domain.User, error)
	UpdateProfile(ctx context.Context, id uuid.UUID, displayName, username, status *string) error
	Follow(ctx context.Context, followerID, followingID uuid.UUID) error
	Unfollow(ctx context.Context, followerID, followingID uuid.UUID) error
	GetFollowersCount(ctx context.Context, userID uuid.UUID) (uint64, bool, error)
	GetFollowingCount(ctx context.Context, userID uuid.UUID) (uint64, bool, error)
	GetFollowers(ctx context.Context, viewerID, userID uuid.UUID, limit, offset uint64) ([]domain.UserSummary, error)
	GetFollowing(ctx context.Context, viewerID, userID uuid.UUID, limit, offset uint64) ([]domain.UserSummary, error)
	IsUsernameTaken(ctx context.Context, username string) (bool, error)
	UpdateAvatar(ctx context.Context, id uuid.UUID, avatarURL string) error
}

func NewProfileService(repo usersRepo, notifRepo notificationsRepo, storage fileStorage, txManager txManager) *ProfileService {
	return &ProfileService{
		repo:      repo,
		notifRepo: notifRepo,
		storage:   storage,
		txManager: txManager,
	}
}
