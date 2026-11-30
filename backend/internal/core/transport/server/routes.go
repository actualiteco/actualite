package server

import (
	"net/http"

	"actualiteco/actualite/internal/core/middleware"
	ratelimit "actualiteco/actualite/internal/core/ratelimiter"
)

type Route struct {
	Method               string
	URL                  string
	Handler              http.HandlerFunc
	AdditionalMiddleware []middleware.Middleware
	AuthRequired         bool
	RateLimit            *ratelimit.Rule
}
