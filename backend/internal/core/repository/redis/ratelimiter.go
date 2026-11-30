package redisrepo

import (
	"context"
	"fmt"
	"time"
	"uuid"

	"github.com/redis/go-redis/v9"

	ratelimit "actualiteco/actualite/internal/core/ratelimiter"
	redisclient "actualiteco/actualite/internal/core/repository/redis/client"
)

var slidingWindow = redis.NewScript(`
local key      = KEYS[1]
local blockKey = KEYS[2]
local limit    = tonumber(ARGV[1])
local window   = tonumber(ARGV[2])
local member   = ARGV[3]
local blockFor = tonumber(ARGV[4])

local blocked = redis.call('PTTL', blockKey)
if blocked > 0 then
  return {0, 0, blocked, 1}
end

local t = redis.call('TIME')
local now = t[1] * 1000 + math.floor(t[2] / 1000)

redis.call('ZREMRANGEBYSCORE', key, 0, now - window)
local count = redis.call('ZCARD', key)

if count < limit then
  redis.call('ZADD', key, now, member)
  redis.call('PEXPIRE', key, window)
  return {1, limit - count - 1, 0, 0}
end

if blockFor > 0 then
  redis.call('SET', blockKey, 1, 'PX', blockFor)
  redis.call('DEL', key)
  return {0, 0, blockFor, 1}
end

local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
return {0, 0, tonumber(oldest[2]) + window - now, 0}
`)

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
