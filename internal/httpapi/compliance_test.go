package httpapi

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"

	"github.com/MusaDauda/cadelora/internal/config"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
	"github.com/google/uuid"
)

func TestWorkspaceExportAndErasure(t *testing.T) {
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	pool, err := postgres.OpenPool(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	lockConn, err := pool.Acquire(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := lockConn.Exec(ctx, `SELECT pg_advisory_lock(742020)`); err != nil {
		lockConn.Release()
		t.Fatal(err)
	}
	defer func() {
		_, _ = lockConn.Exec(ctx, `SELECT pg_advisory_unlock(742020)`)
		lockConn.Release()
	}()
	if _, err := pool.Exec(ctx, `DROP SCHEMA IF EXISTS cadelora CASCADE`); err != nil {
		t.Fatal(err)
	}
	files, _ := filepath.Glob(filepath.Join("..", "..", "migrations", "*.sql"))
	sort.Strings(files)
	for _, f := range files {
		sql, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := pool.Exec(ctx, string(sql)); err != nil {
			t.Fatalf("migration %s: %v", f, err)
		}
	}
	store, err := postgres.Open(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	defer store.Close()
	orgID, queueID := uuid.NewString(), uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.orgs (org_id,name,slug) VALUES ($1::uuid,'Acme','acme')`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.queues (queue_id,org_id,name) VALUES ($1::uuid,$2::uuid,'default')`, queueID, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.users (user_id,email) VALUES ('user_a','a@example.com') ON CONFLICT DO NOTHING`); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_members (org_id,user_id,role) VALUES ($1::uuid,'user_a','admin')`, orgID); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.org_entitlements (org_id) VALUES ($1::uuid) ON CONFLICT DO NOTHING`, orgID); err != nil {
		t.Fatal(err)
	}
	job, err := store.AdmitJob(ctx, orgID, queueID, "echo", nil, "export-1")
	if err != nil {
		t.Fatal(err)
	}
	cfg := config.Config{ConsoleOrigin: "https://cadelora.test", ArtifactDir: t.TempDir(), EncryptionKey: "0102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f20"}
	adminSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "admin"}).Handler()
	viewerSrv := NewWithAuth(cfg, store, orgAuth{orgID: orgID, role: "viewer"}).Handler()
	key, err := store.CreateAPIKey(ctx, orgID, "compliance-test", "user_a")
	if err != nil {
		t.Fatal(err)
	}
	sbID := uuid.NewString()
	if _, err := pool.Exec(ctx, `INSERT INTO cadelora.sandboxes (sandbox_id,org_id,provider_ref,name,vcpu_count,mem_size_mib,created_by) VALUES ($1::uuid,$2::uuid,'ref-1','agent',1,512,'user_a')`, sbID, orgID); err != nil {
		t.Fatal(err)
	}
	if _, _, err := store.SyncSandboxUsage(ctx, orgID, sbID, 3600, 25); err != nil {
		t.Fatal(err)
	}

	rec := httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/orgs/me/export", nil))
	if rec.Code != 200 || !strings.Contains(rec.Header().Get("Content-Disposition"), "attachment") {
		t.Fatalf("export = %d headers=%v", rec.Code, rec.Header())
	}
	var export struct {
		Workspace struct{ Name string } `json:"workspace"`
		Jobs      []struct{ ID string } `json:"jobs"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &export); err != nil {
		t.Fatal(err)
	}
	if export.Workspace.Name != "Acme" || len(export.Jobs) != 1 || export.Jobs[0].ID != job.ID {
		t.Fatalf("export body = %+v", export)
	}
	if !strings.Contains(rec.Body.String(), `"metricCode":"sandbox_vcpu_seconds"`) || !strings.Contains(rec.Body.String(), `"sandboxId":"`+sbID+`"`) {
		t.Fatalf("export missing sandbox usage fields")
	}
	if !strings.Contains(rec.Body.String(), `"prefix":"`+key.APIKey.Prefix+`"`) || strings.Contains(rec.Body.String(), key.Token) || strings.Contains(rec.Body.String(), "keyHash") {
		t.Fatalf("export API key metadata wrong or leaked token")
	}
	var exportAudit int
	_ = pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.audit_log WHERE org_id=$1::uuid AND action='org.exported'`, orgID).Scan(&exportAudit)
	if exportAudit != 1 {
		t.Fatalf("export audit count = %d", exportAudit)
	}
	rec = httptest.NewRecorder()
	viewerSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/orgs/me/export", nil))
	if rec.Code != 403 {
		t.Fatalf("viewer export = %d", rec.Code)
	}
	req := httptest.NewRequest(http.MethodGet, "/api/v1/orgs/me/export", nil)
	req.Header.Set("Authorization", "Bearer "+key.Token)
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, req)
	if rec.Code != 403 {
		t.Fatalf("api key export = %d", rec.Code)
	}

	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/orgs/me/erasure", strings.NewReader(`{"confirm":"wrong"}`)))
	if rec.Code != 400 {
		t.Fatalf("erasure wrong confirm = %d", rec.Code)
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/orgs/me/erasure", strings.NewReader(`{"confirm":"ERASE WORKSPACE","reason":"test"}`)))
	if rec.Code != 200 || !strings.Contains(rec.Body.String(), `"jobs":1`) {
		t.Fatalf("erasure = %d %s", rec.Code, rec.Body.String())
	}
	var orgCount int
	if err := pool.QueryRow(ctx, `SELECT count(*) FROM cadelora.orgs WHERE org_id=$1::uuid`, orgID).Scan(&orgCount); err != nil {
		t.Fatal(err)
	}
	if orgCount != 0 {
		t.Fatalf("org still exists after erasure")
	}
	rec = httptest.NewRecorder()
	adminSrv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/orgs/me/export", nil))
	if rec.Code != 404 {
		t.Fatalf("export after erasure = %d", rec.Code)
	}
}
