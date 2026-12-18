package artifacts

import (
	"context"
	"fmt"
	"strings"
)

type Options struct {
	Provider       string
	Dir            string
	S3Endpoint     string
	S3Region       string
	S3Bucket       string
	S3AccessKey    string
	S3SecretKey    string
	S3SessionToken string
	S3PathStyle    bool
}

func New(ctx context.Context, opts Options) (Store, error) {
	switch strings.ToLower(strings.TrimSpace(opts.Provider)) {
	case "", "local", "local_fs":
		return NewLocal(opts.Dir), nil
	case "s3", "minio", "r2", "archil":
		return NewS3(ctx, opts)
	default:
		return nil, fmt.Errorf("unsupported artifact provider %q", opts.Provider)
	}
}
