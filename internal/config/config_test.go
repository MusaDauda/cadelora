package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoadReadsDotEnvWithoutOverridingEnv(t *testing.T) {
	dir := t.TempDir()
	content := "# local\nCADELORA_HTTP_ADDR=:9999\nFIREWORKS_API_KEY=from-dotenv\n"
	if err := os.WriteFile(filepath.Join(dir, ".env"), []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	t.Chdir(dir)
	t.Setenv("CADELORA_HTTP_ADDR", ":8888")
	t.Setenv("FIREWORKS_API_KEY", "")
	os.Unsetenv("FIREWORKS_API_KEY")
	cfg := Load()
	if cfg.HTTPAddr != ":8888" {
		t.Fatalf("env should win, got %q", cfg.HTTPAddr)
	}
	if cfg.FireworksAPIKey != "from-dotenv" {
		t.Fatalf("dotenv value = %q", cfg.FireworksAPIKey)
	}
}
