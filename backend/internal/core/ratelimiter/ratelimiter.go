package ratelimit

import (
	"context"
	"time"
)

type Rule struct {
	Action   string
	Limit    int
	Window   time.Duration
	BlockFor time.Duration
}

type Result struct {
	Allowed    bool
	Remaining  int
	RetryAfter time.Duration
	Blocked    bool
}

type Limiter interface {
	Allow(ctx context.Context, subject string, rule Rule) (Result, error)
}
