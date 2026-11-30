package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"actualiteco/actualite/internal/core/middleware"

	"actualiteco/actualite/internal/core/logger"

	"go.uber.org/zap"
)

type HTTPServer struct {
	mux            *http.ServeMux
	cfg            Config
	log            *logger.Logger
	authMiddleware middleware.Middleware
	limiter        middleware.Limiter
}

type RouteProvider interface {
	Routes() []Route
}

func NewHTTPServer(config Config, logger *logger.Logger, authMiddleware middleware.Middleware, limiter middleware.Limiter) *HTTPServer {
	return &HTTPServer{
		mux:            http.NewServeMux(),
		cfg:            config,
		log:            logger,
		authMiddleware: authMiddleware,
		limiter:        limiter,
	}
}

func (s *HTTPServer) registerRoutes(routes ...Route) {
	for _, route := range routes {
		pattern := fmt.Sprintf("%s %s", route.Method, route.URL)

		middlewares := make([]middleware.Middleware, 0)
		if route.AuthRequired {
			middlewares = append(middlewares, s.authMiddleware)
		}

		middlewares = append(middlewares, route.AdditionalMiddleware...)

		if route.RateLimit != nil {
			middlewares = append(middlewares, s.rateLimitMiddleware(route))
		}

		handlerWithMiddleware := middleware.ChainMiddleware(
			route.Handler,
			middlewares...,
		)

		s.mux.Handle(pattern, handlerWithMiddleware)
	}
}

func (s *HTTPServer) rateLimitMiddleware(route Route) middleware.Middleware {
	if s.limiter == nil {
		panic(fmt.Sprintf("route %s %s: rate limit set, but limiter is not configured", route.Method, route.URL))
	}

	return middleware.RateLimitMiddleware(s.limiter, *route.RateLimit)
}

func (s *HTTPServer) RegisterRoutes(handlers ...RouteProvider) {
	for _, handler := range handlers {
		s.registerRoutes(handler.Routes()...)
	}
}

func (s *HTTPServer) Run(ctx context.Context) error {
	handler := middleware.ChainMiddleware(
		s.mux,
		middleware.PanicMiddleware(s.log),
		middleware.LogMiddleware(s.log),
		middleware.TraceMiddleware(),
		middleware.CORSMiddleware(),
	)

	server := &http.Server{
		Addr:    s.cfg.Addr,
		Handler: handler,
	}

	ch := make(chan error, 1)

	go func() {
		defer close(ch)

		s.log.Info("starting http server", zap.String("addr", s.cfg.Addr))
		err := server.ListenAndServe()

		if !errors.Is(err, http.ErrServerClosed) {
			ch <- err
		}
	}()

	select {
	case err := <-ch:
		if err != nil {
			return fmt.Errorf("error from server: %w", err)
		}
	case <-ctx.Done():
		s.log.Warn("shutdown http server...")

		shutdownCtx, cancel := context.WithTimeout(ctx, s.cfg.ShutdownTimeout)
		defer cancel()

		if err := server.Shutdown(shutdownCtx); err != nil {
			return fmt.Errorf("shutdown http server: %w", err)
		}

		s.log.Warn("http server stopped")
	}

	return nil
}
