package redisrepo

import (
	"context"
	_ "embed"
	"fmt"
	"time"
	"uuid"

	"github.com/redis/go-redis/v9"

	ratelimit "actualiteco/actualite/internal/core/ratelimiter"
	redisclient "actualiteco/actualite/internal/core/repository/redis/client"
)

//go:embed scripts/sliding_window.lua
var slidingWindowSrc string

var slidingWindow = redis.NewScript(slidingWindowSrc)

type RateLimiter struct {
	rdb    *redis.Client
	prefix string
}

func NewRateLimiter(c *redisclient.Client, prefix string) *RateLimiter {
	return &RateLimiter{rdb: c.Redis(), prefix: prefix}
}

func (r *RateLimiter) Allow(ctx context.Context, subject string, rule ratelimit.Rule) (ratelimit.Result, error) {
	key := fmt.Sprintf("%s:rl:%s:{%s}", r.prefix, rule.Action, subject)
	blockKey := fmt.Sprintf("%s:rl:block:%s:{%s}", r.prefix, rule.Action, subject)

	raw, err := slidingWindow.Run(ctx, r.rdb, []string{key, blockKey},
		rule.Limit,
		rule.Window.Milliseconds(),
		uuid.New().String(),
		rule.BlockFor.Milliseconds(),
	).Int64Slice()
	if err != nil {
		return ratelimit.Result{}, fmt.Errorf("ratelimit %s: %w", rule.Action, err)
	}

	return ratelimit.Result{
		Allowed:    raw[0] == 1,
		Remaining:  int(raw[1]),
		RetryAfter: time.Duration(raw[2]) * time.Millisecond,
		Blocked:    raw[3] == 1,
	}, nil
}
