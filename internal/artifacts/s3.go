package artifacts

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"strings"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/aws/smithy-go"
)

type S3Store struct {
	client *s3.Client
	bucket string
}

func NewS3(_ context.Context, opts Options) (*S3Store, error) {
	bucket := strings.TrimSpace(opts.S3Bucket)
	if bucket == "" {
		return nil, errors.New("S3_BUCKET is required for the s3 artifact provider")
	}
	region := strings.TrimSpace(opts.S3Region)
	if region == "" {
		region = "us-east-1"
	}
	access := strings.TrimSpace(opts.S3AccessKey)
	secret := strings.TrimSpace(opts.S3SecretKey)
	if access == "" || secret == "" {
		return nil, errors.New("S3_ACCESS_KEY and S3_SECRET_KEY are required for the s3 artifact provider")
	}
	creds := credentials.NewStaticCredentialsProvider(access, secret, opts.S3SessionToken)
	client := s3.New(s3.Options{
		Region:       region,
		Credentials:  creds,
		BaseEndpoint: stringPtr(strings.TrimRight(strings.TrimSpace(opts.S3Endpoint), "/")),
		UsePathStyle: opts.S3PathStyle,
		// Archil rejects aws-chunked/STREAMING-* bodies with 501, so only send
		// checksum headers when the operation requires them.
		RequestChecksumCalculation: aws.RequestChecksumCalculationWhenRequired,
		ResponseChecksumValidation: aws.ResponseChecksumValidationWhenRequired,
	})
	return &S3Store{client: client, bucket: bucket}, nil
}

func stringPtr(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func (s *S3Store) Health(ctx context.Context) error {
	if _, err := s.client.HeadBucket(ctx, &s3.HeadBucketInput{Bucket: aws.String(s.bucket)}); err != nil {
		return fmt.Errorf("s3 head bucket: %w", err)
	}
	return nil
}

func (s *S3Store) Put(ctx context.Context, key string, r io.Reader, maxBytes int64) (int64, string, error) {
	if err := validateKey(key); err != nil {
		return 0, "", err
	}
	data, err := io.ReadAll(io.LimitReader(r, maxBytes+1))
	if err != nil {
		return 0, "", err
	}
	if int64(len(data)) > maxBytes {
		return 0, "", ErrTooLarge
	}
	sum := sha256.Sum256(data)
	if _, err := s.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:        aws.String(s.bucket),
		Key:           aws.String(key),
		Body:          bytes.NewReader(data),
		ContentLength: aws.Int64(int64(len(data))),
	}); err != nil {
		return 0, "", fmt.Errorf("s3 put object: %w", err)
	}
	return int64(len(data)), hex.EncodeToString(sum[:]), nil
}

func (s *S3Store) Open(ctx context.Context, key string) (io.ReadCloser, error) {
	if err := validateKey(key); err != nil {
		return nil, err
	}
	out, err := s.client.GetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(s.bucket),
		Key:    aws.String(key),
	})
	if err != nil {
		if isS3NotFound(err) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("s3 get object: %w", err)
	}
	return out.Body, nil
}

func (s *S3Store) Delete(ctx context.Context, key string) error {
	if err := validateKey(key); err != nil {
		return err
	}
	_, err := s.client.DeleteObject(ctx, &s3.DeleteObjectInput{
		Bucket: aws.String(s.bucket),
		Key:    aws.String(key),
	})
	if err != nil && !isS3NotFound(err) {
		return fmt.Errorf("s3 delete object: %w", err)
	}
	return nil
}

func validateKey(key string) error {
	if key == "" || strings.HasPrefix(key, "/") || strings.Contains(key, "\\") || strings.Contains(key, "..") {
		return errors.New("invalid object key")
	}
	return nil
}

func isS3NotFound(err error) bool {
	var apiErr smithy.APIError
	if errors.As(err, &apiErr) {
		switch apiErr.ErrorCode() {
		case "NoSuchKey", "NotFound", "NoSuchBucket", "404":
			return true
		}
	}
	return false
}
