package middleware

import (
	"context"
	"fmt"
	"math"
	"net/http"
	"strconv"

	"go.uber.org/zap"

	"actualiteco/actualite/internal/core/domain"
	"actualiteco/actualite/internal/core/logger"
	ratelimit "actualiteco/actualite/internal/core/ratelimiter"
	"actualiteco/actualite/internal/core/transport/response"
)

type limiter interface {
	Allow(ctx context.Context, subject string, rule ratelimit.Rule) (ratelimit.Result, error)
}

func getSubject(r *http.Request) (string, error) {
	id, err := GetUserUUIDFromCtx(r.Context())
	if err != nil {
		return "", err
	}
	return id.String(), nil
}

func RateLimitMiddleware(l limiter, rule ratelimit.Rule) Middleware {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := r.Context()
			log := logger.FromContext(ctx)
			respWriter := response.NewResponseHandler(log, w)

			subject, err := getSubject(r)
			if err != nil {
				respWriter.MapError(fmt.Errorf("ratelimit subject: %w", err))
				return
			}

			res, err := l.Allow(ctx, subject, rule)
			if err != nil {
				log.Warn("rate limiter unavailable, skipping", zap.String("action", rule.Action), zap.Error(err))
				next.ServeHTTP(w, r)
				return
			}

			w.Header().Set("X-RateLimit-Limit", strconv.Itoa(rule.Limit))
			w.Header().Set("X-RateLimit-Remaining", strconv.Itoa(res.Remaining))

			if !res.Allowed {
				retry := int(math.Ceil(res.RetryAfter.Seconds()))
				w.Header().Set("Retry-After", strconv.Itoa(retry))
				log.Debug("rate limit exceeded", zap.String("action", rule.Action), zap.String("subject", subject))
				respWriter.MapError(fmt.Errorf("action %s: %w", rule.Action, domain.ErrTooManyRequests))
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}
