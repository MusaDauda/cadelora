package artifacts

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io"
	"strings"
	"testing"
)

func TestLocalStorePutOpenDelete(t *testing.T) {
	s := NewLocal(t.TempDir())
	ctx := context.Background()
	body := []byte("hello artifact")
	size, sum, err := s.Put(ctx, "artifacts/org/a1", bytes.NewReader(body), MaxBytes)
	if err != nil {
		t.Fatal(err)
	}
	want := sha256.Sum256(body)
	if size != int64(len(body)) || sum != hex.EncodeToString(want[:]) {
		t.Fatalf("size=%d sum=%s", size, sum)
	}
	rc, err := s.Open(ctx, "artifacts/org/a1")
	if err != nil {
		t.Fatal(err)
	}
	got, _ := io.ReadAll(rc)
	rc.Close()
	if !bytes.Equal(got, body) {
		t.Fatalf("got %q", got)
	}
	if err := s.Delete(ctx, "artifacts/org/a1"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Open(ctx, "artifacts/org/a1"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("open after delete = %v", err)
	}
}

func TestLocalStoreLimitsAndKeys(t *testing.T) {
	s := NewLocal(t.TempDir())
	ctx := context.Background()
	if _, _, err := s.Put(ctx, "artifacts/org/big", strings.NewReader(strings.Repeat("x", 20)), 10); !errors.Is(err, ErrTooLarge) {
		t.Fatalf("too large err = %v", err)
	}
	for _, key := range []string{"", "../escape", "/abs", `artifacts\..\escape`} {
		if _, err := s.path(key); err == nil {
			t.Fatalf("key %q accepted", key)
		}
	}
}
