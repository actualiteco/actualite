package redisclient

import (
	"context"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

type Client struct {
	cfg    config
	client *redis.Client
}

func New(ctx context.Context) (*Client, error) {
	cfg, err := newConfig()
	if err != nil {
		return nil, fmt.Errorf("config: %w", err)
	}

	rdb := redis.NewClient(&redis.Options{
		Addr:         cfg.getAddr(),
		Password:     cfg.Password,
		DB:           cfg.DB,
		ReadTimeout:  cfg.ReadTimeout,
		WriteTimeout: cfg.WriteTimeout,
		DialTimeout:  cfg.DialTimeout,
	})

	ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()

	if err := rdb.Ping(ctx).Err(); err != nil {
		_ = rdb.Close()
		return nil, fmt.Errorf("redis ping: %w", err)
	}

	client := &Client{
		cfg:    cfg,
		client: rdb,
	}

	return client, nil
}

func (c *Client) Redis() *redis.Client { return c.client }

func (c *Client) Close() error { return c.client.Close() }
