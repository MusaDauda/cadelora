package notify

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

type fakeStore struct {
	jobs       []postgres.DeliveryJob
	delivered  []string
	failed     []string
	failReason string
}

func (f *fakeStore) ClaimDueDeliveries(context.Context, int) ([]postgres.DeliveryJob, error) {
	return f.jobs, nil
}
func (f *fakeStore) MarkDeliveryDelivered(_ context.Context, id string) error {
	f.delivered = append(f.delivered, id)
	return nil
}
func (f *fakeStore) MarkDeliveryFailed(_ context.Context, id, msg string, _ int) error {
	f.failed = append(f.failed, id)
	f.failReason = msg
	return nil
}

func TestCryptoRoundTrip(t *testing.T) {
	key, err := ParseKey(strings.Repeat("ab", 32))
	if err != nil {
		t.Fatal(err)
	}
	plain, err := GenerateSecret()
	if err != nil || !strings.HasPrefix(plain, "whsec_") {
		t.Fatalf("secret = %q err=%v", plain, err)
	}
	cipher, err := EncryptSecret(key, []byte(plain))
	if err != nil {
		t.Fatal(err)
	}
	got, err := DecryptSecret(key, cipher)
	if err != nil || string(got) != plain {
		t.Fatalf("decrypt = %q err=%v", got, err)
	}
	if _, err := ParseKey("short"); err == nil {
		t.Fatal("short key accepted")
	}
}

func TestDispatcherWebhookSignature(t *testing.T) {
	var gotEvent, gotDelivery, gotSig string
	var gotBody []byte
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotEvent = r.Header.Get("X-Cadelora-Event")
		gotDelivery = r.Header.Get("X-Cadelora-Delivery")
		gotSig = r.Header.Get("X-Cadelora-Signature")
		gotBody, _ = io.ReadAll(r.Body)
		w.WriteHeader(202)
	}))
	defer srv.Close()
	key, _ := ParseKey(strings.Repeat("cd", 32))
	plainSecret, _ := GenerateSecret()
	cipher, _ := EncryptSecret(key, []byte(plainSecret))
	store := &fakeStore{jobs: []postgres.DeliveryJob{{
		ID: "del_1", EventType: "run.dead_lettered", Payload: json.RawMessage(`{"event":"run.dead_lettered"}`),
		Kind: "webhook", Target: srv.URL, SecretCipher: cipher,
	}}}
	d := NewDispatcher(store, key, "", "")
	d.Client = srv.Client()
	n, err := d.ProcessDue(context.Background(), 10)
	if err != nil || n != 1 || len(store.delivered) != 1 {
		t.Fatalf("n=%d err=%v delivered=%v", n, err, store.delivered)
	}
	if gotEvent != "run.dead_lettered" || gotDelivery != "del_1" {
		t.Fatalf("headers event=%q delivery=%q", gotEvent, gotDelivery)
	}
	parts := strings.Split(gotSig, ",")
	ts := strings.TrimPrefix(parts[0], "t=")
	sig := strings.TrimPrefix(parts[1], "v1=")
	mac := hmac.New(sha256.New, []byte(plainSecret))
	mac.Write([]byte(ts + "."))
	mac.Write(gotBody)
	if hex.EncodeToString(mac.Sum(nil)) != sig {
		t.Fatalf("signature mismatch: %q", gotSig)
	}
}

func TestDispatcherEmailAndFailure(t *testing.T) {
	var gotAuth, gotBody string
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotAuth = r.Header.Get("Authorization")
		b, _ := io.ReadAll(r.Body)
		gotBody = string(b)
		w.WriteHeader(200)
	}))
	defer srv.Close()
	store := &fakeStore{jobs: []postgres.DeliveryJob{{
		ID: "del_email", EventType: "action.pending", Payload: json.RawMessage(`{"event":"action.pending","run":{"id":"run_1","task":"refund"},"action":{"kind":"refund","summary":"Confirm refund"}}`),
		Kind: "email", Target: "ops@example.com",
	}}}
	d := NewDispatcher(store, nil, "re_test", "Cadelora <alerts@example.com>")
	d.ResendBase = srv.URL
	d.Client = srv.Client()
	if n, err := d.ProcessDue(context.Background(), 10); err != nil || n != 1 {
		t.Fatalf("n=%d err=%v", n, err)
	}
	if gotAuth != "Bearer re_test" || !strings.Contains(gotBody, "ops@example.com") || !strings.Contains(gotBody, "Action needs a check") {
		t.Fatalf("resend auth=%q body=%s", gotAuth, gotBody)
	}
	// Failed webhook marks failed instead of delivered.
	bad := &fakeStore{jobs: []postgres.DeliveryJob{{ID: "del_bad", EventType: "run.succeeded", Payload: json.RawMessage(`{}`), Kind: "webhook", Target: "http://example.com/hook"}}}
	d2 := NewDispatcher(bad, nil, "", "")
	if _, err := d2.ProcessDue(context.Background(), 10); err == nil {
		t.Fatal("expected error")
	}
	if len(bad.failed) != 1 || len(bad.delivered) != 0 {
		t.Fatalf("failed=%v delivered=%v", bad.failed, bad.delivered)
	}
	_ = time.Second
}
