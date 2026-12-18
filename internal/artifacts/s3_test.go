package artifacts

import (
	"bytes"
	"context"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestS3StorePutOpenDelete(t *testing.T) {
	objects := map[string][]byte{}
	var lastAuth, lastPath string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		lastAuth = r.Header.Get("Authorization")
		lastPath = r.URL.Path
		key := strings.TrimPrefix(r.URL.Path, "/test-bucket/")
		switch r.Method {
		case http.MethodPut:
			b, _ := io.ReadAll(r.Body)
			objects[key] = b
			w.WriteHeader(http.StatusOK)
		case http.MethodGet:
			b, ok := objects[key]
			if !ok {
				w.Header().Set("Content-Type", "application/xml")
				w.WriteHeader(http.StatusNotFound)
				_, _ = w.Write([]byte(`<Error><Code>NoSuchKey</Code><Message>not found</Message></Error>`))
				return
			}
			_, _ = w.Write(b)
		case http.MethodDelete:
			delete(objects, key)
			w.WriteHeader(http.StatusNoContent)
		default:
			w.WriteHeader(http.StatusMethodNotAllowed)
		}
	}))
	defer srv.Close()
	store, err := NewS3(context.Background(), Options{
		S3Endpoint: srv.URL, S3Region: "us-east-1", S3Bucket: "test-bucket",
		S3AccessKey: "test-access", S3SecretKey: "test-secret", S3PathStyle: true,
	})
	if err != nil {
		t.Fatal(err)
	}
	ctx := context.Background()
	body := []byte("hello s3")
	size, sum, err := store.Put(ctx, "artifacts/org/a1", bytes.NewReader(body), MaxBytes)
	if err != nil {
		t.Fatalf("put: %v", err)
	}
	if size != int64(len(body)) || len(sum) != 64 {
		t.Fatalf("size=%d sum=%q", size, sum)
	}
	if !strings.Contains(lastAuth, "AWS4-HMAC-SHA256") || lastPath != "/test-bucket/artifacts/org/a1" {
		t.Fatalf("auth=%q path=%q", lastAuth, lastPath)
	}
	rc, err := store.Open(ctx, "artifacts/org/a1")
	if err != nil {
		t.Fatalf("open: %v", err)
	}
	got, _ := io.ReadAll(rc)
	rc.Close()
	if !bytes.Equal(got, body) {
		t.Fatalf("got %q", got)
	}
	if err := store.Delete(ctx, "artifacts/org/a1"); err != nil {
		t.Fatalf("delete: %v", err)
	}
	if _, err := store.Open(ctx, "artifacts/org/a1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("open missing err = %v", err)
	}
	if _, _, err := store.Put(ctx, "artifacts/org/big", strings.NewReader(strings.Repeat("x", 20)), 10); !errors.Is(err, ErrTooLarge) {
		t.Fatalf("too large err = %v", err)
	}
	if _, err := NewS3(ctx, Options{S3Bucket: "", S3AccessKey: "a", S3SecretKey: "b"}); err == nil {
		t.Fatal("missing bucket accepted")
	}
}

func TestFactorySelectsProvider(t *testing.T) {
	ctx := context.Background()
	if _, err := New(ctx, Options{Provider: "local", Dir: t.TempDir()}); err != nil {
		t.Fatal(err)
	}
	if _, err := New(ctx, Options{Provider: "bogus"}); err == nil {
		t.Fatal("unknown provider accepted")
	}
}
