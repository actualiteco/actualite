package redisclient

import (
	"fmt"
	"net"
	"time"

	"github.com/kelseyhightower/envconfig"
)

type config struct {
	Host         string        `envconfig:"HOST" required:"true"`
	Port         string        `envconfig:"PORT" required:"true"`
	Password     string        `envconfig:"PASSWORD" required:"true"`
	DB           int           `envconfig:"DB" default:"default"`
	ReadTimeout  time.Duration `envconfig:"READ_TIMEOUT" default:"100ms"`
	WriteTimeout time.Duration `envconfig:"WRITE_TIMEOUT" default:"100ms"`
	DialTimeout  time.Duration `envconfig:"DIAL_TIMEOUT" default:"100ms"`
}

func newConfig() (config, error) {
	var cfg config
	if err := envconfig.Process("REDIS", &cfg); err != nil {
		return config{}, fmt.Errorf("envconfig process: %w", err)
	}

	return cfg, nil
}

func (c *config) getAddr() string { return net.JoinHostPort(c.Host, c.Port) }
