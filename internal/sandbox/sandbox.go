package sandbox

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"math"
	"path"
	"regexp"
	"strings"
	"time"

	"github.com/MusaDauda/cadelora/internal/billing"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

var (
	ErrNotConfigured = errors.New("sandboxes are not configured")
	ErrNotFound      = errors.New("sandbox not found")
	ErrConflict      = errors.New("sandbox conflict")
	ErrUnavailable   = errors.New("sandbox provider is unavailable")
	ErrCapExceeded   = errors.New("sandbox limit reached")
	ErrBudget        = errors.New("workspace usage or spend limit reached")
)

type ValidationError struct{ Message string }

func (e ValidationError) Error() string { return e.Message }

type RemoteSandbox struct {
	ID             string     `json:"sandbox_id"`
	Name           string     `json:"name"`
	Status         string     `json:"status"`
	VCPUCount      int        `json:"vcpu_count"`
	MemSizeMiB     int        `json:"mem_size_mib"`
	MaxTTLSeconds  int        `json:"max_ttl_seconds"`
	IdleTTLSeconds int        `json:"idle_ttl_seconds"`
	BaseImage      string     `json:"base_image"`
	CreatedAt      time.Time  `json:"created_at"`
	LastActiveAt   *time.Time `json:"last_active_at"`
}

type Port struct {
	Port     int    `json:"port"`
	Hostname string `json:"hostname"`
}

type File struct {
	Path string `json:"path"`
	Size int64  `json:"size"`
}

type Usage struct {
	VCPUHours      float64 `json:"vcpuHours"`
	MemoryGiBHours float64 `json:"memoryGiBHours"`
	CostUSD        float64 `json:"costUsd"`
	AsOf           string  `json:"asOf,omitempty"`
}

type CreateRequest struct {
	Name           string
	BaseImage      string
	VCPUCount      int
	MemSizeMiB     int
	MaxTTLSeconds  int
	IdleTTLSeconds int
}

type Provider interface {
	Create(ctx context.Context, req CreateRequest) (*RemoteSandbox, error)
	Get(ctx context.Context, id string) (*RemoteSandbox, error)
	List(ctx context.Context) ([]RemoteSandbox, error)
	Pause(ctx context.Context, id string) (*RemoteSandbox, error)
	Resume(ctx context.Context, id string) (*RemoteSandbox, error)
	Stop(ctx context.Context, id string) (*RemoteSandbox, error)
	Delete(ctx context.Context, id string) error
	Usage(ctx context.Context, id string) (*Usage, error)
	Exec(ctx context.Context, id, command string, timeoutSeconds int) (*ExecResult, error)
	ExecInput(ctx context.Context, id, command string, input []byte, timeoutSeconds int) (*ExecResult, error)
	ExposePort(ctx context.Context, id string, port int) (*Port, error)
	ListPorts(ctx context.Context, id string) ([]Port, error)
	UnexposePort(ctx context.Context, id string, port int) error
}

type Caps struct {
	MaxVCPU   int
	MaxMemMiB int
	MaxPerOrg int
}

var DefaultCaps = Caps{MaxVCPU: 4, MaxMemMiB: 8192, MaxPerOrg: 3}

type CreateInput struct {
	Name       string
	BaseImage  string
	VCPUCount  int
	MemSizeMiB int
}

type Service struct {
	Store    *postgres.Store
	Provider Provider
	Region   string
	Caps     Caps
}

func NewService(store *postgres.Store, provider Provider, region string) *Service {
	return &Service{Store: store, Provider: provider, Region: region, Caps: DefaultCaps}
}

// HourlyUSD estimates the provider's on-demand sandbox compute price.
func HourlyUSD(vcpu, memMiB int) float64 {
	return float64(vcpu)*0.055 + float64(memMiB)/1024*0.020
}

func storeErr(err error) error {
	if errors.Is(err, postgres.ErrNotFound) {
		return ErrNotFound
	}
	return err
}

var (
	sandboxNameRe  = regexp.MustCompile(`^[a-z0-9]([-a-z0-9]*[a-z0-9])?$`)
	sandboxImageRe = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._/:@-]{0,199}$`)
)

func (s *Service) List(ctx context.Context, orgID string) ([]postgres.Sandbox, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	rows, err := s.Store.ListSandboxes(ctx, orgID)
	if err != nil {
		return nil, err
	}
	remote, err := s.Provider.List(ctx)
	if err != nil {
		return rows, nil
	}
	statuses := make(map[string]string, len(remote))
	for _, r := range remote {
		statuses[r.ID] = r.Status
	}
	for i := range rows {
		if status, ok := statuses[rows[i].ProviderRef]; ok && status != "" && status != rows[i].Status {
			if updated, err := s.Store.UpdateSandboxStatus(ctx, orgID, rows[i].ID, status, "", "", ""); err == nil {
				rows[i] = *updated
			}
		}
	}
	return rows, nil
}

func (s *Service) History(ctx context.Context, orgID string) ([]postgres.Sandbox, error) {
	return s.Store.ListSandboxHistory(ctx, orgID, 100)
}

func (s *Service) HistoryGet(ctx context.Context, orgID, id string) (*postgres.Sandbox, error) {
	row, err := s.Store.GetSandboxHistory(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	return row, nil
}

func (s *Service) Get(ctx context.Context, orgID, id string) (*postgres.Sandbox, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	remote, err := s.Provider.Get(ctx, row.ProviderRef)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return nil, ErrNotFound
		}
		return row, nil
	}
	if remote.Status != "" && remote.Status != row.Status {
		if updated, err := s.Store.UpdateSandboxStatus(ctx, orgID, row.ID, remote.Status, "", "", ""); err == nil {
			row = updated
		}
	}
	return row, nil
}

func (s *Service) Create(ctx context.Context, orgID, actorType, actor string, in CreateInput) (*postgres.Sandbox, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	if len(orgID) < 8 {
		return nil, ValidationError{Message: "workspace is not ready for sandboxes"}
	}
	in.Name = strings.TrimSpace(in.Name)
	if len(in.Name) < 1 || len(in.Name) > 40 || !sandboxNameRe.MatchString(in.Name) {
		return nil, ValidationError{Message: "name must be 1-40 lowercase letters, numbers, or hyphens"}
	}
	in.BaseImage = strings.TrimSpace(in.BaseImage)
	if in.BaseImage == "" {
		in.BaseImage = "node:24-bookworm"
	}
	if !sandboxImageRe.MatchString(in.BaseImage) {
		return nil, ValidationError{Message: "baseImage must be a valid OCI image reference"}
	}
	if in.VCPUCount == 0 {
		in.VCPUCount = 1
	}
	if in.VCPUCount < 1 || in.VCPUCount > s.Caps.MaxVCPU {
		return nil, ValidationError{Message: "vcpuCount must be between 1 and 4"}
	}
	if in.MemSizeMiB == 0 {
		in.MemSizeMiB = 1024
	}
	if in.MemSizeMiB < 256 || in.MemSizeMiB > s.Caps.MaxMemMiB {
		return nil, ValidationError{Message: "memSizeMiB must be between 256 and 8192"}
	}
	if err := s.Store.Budget.CheckAdmission(ctx, orgID); err != nil {
		if errors.Is(err, billing.ErrLimitReached) || errors.Is(err, billing.ErrBlocked) || errors.Is(err, billing.ErrNoEntitlement) {
			return nil, ErrBudget
		}
		return nil, err
	}
	unlock, err := s.Store.AcquireOrgSandboxLock(ctx, orgID)
	if err != nil {
		return nil, err
	}
	defer unlock()
	active, err := s.Store.CountSandboxes(ctx, orgID)
	if err != nil {
		return nil, err
	}
	if active >= s.Caps.MaxPerOrg {
		return nil, ErrCapExceeded
	}
	remote, err := s.Provider.Create(ctx, CreateRequest{
		Name:      "cdlr-" + orgID[:8] + "-" + in.Name,
		BaseImage: in.BaseImage, VCPUCount: in.VCPUCount, MemSizeMiB: in.MemSizeMiB,
		MaxTTLSeconds: 86400, IdleTTLSeconds: 1800,
	})
	if err != nil {
		if errors.Is(err, ErrConflict) {
			return nil, ValidationError{Message: "a sandbox with this name already exists"}
		}
		return nil, err
	}
	row, err := s.Store.CreateSandbox(ctx, orgID, "archil", remote.ID, in.Name, in.BaseImage, in.VCPUCount, in.MemSizeMiB, s.Region, actorType, actor)
	if err != nil {
		_ = s.Provider.Delete(ctx, remote.ID)
		if errors.Is(err, postgres.ErrConflict) {
			return nil, ValidationError{Message: "a sandbox with this name already exists"}
		}
		return nil, storeErr(err)
	}
	if remote.Status != "" && remote.Status != row.Status {
		if updated, err := s.Store.UpdateSandboxStatus(ctx, orgID, row.ID, remote.Status, "", "", ""); err == nil {
			row = updated
		}
	}
	return row, nil
}

func (s *Service) act(ctx context.Context, orgID, actorType, actor, id, auditAction string, call func(context.Context, string) (*RemoteSandbox, error)) (*postgres.Sandbox, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	remote, err := call(ctx, row.ProviderRef)
	if err != nil {
		return nil, err
	}
	status := remote.Status
	if status == "" {
		status = row.Status
	}
	updated, err := s.Store.UpdateSandboxStatus(ctx, orgID, id, status, actorType, actor, auditAction)
	if err != nil {
		return nil, storeErr(err)
	}
	return updated, nil
}

func (s *Service) Pause(ctx context.Context, orgID, actorType, actor, id string) (*postgres.Sandbox, error) {
	return s.act(ctx, orgID, actorType, actor, id, "sandbox.paused", s.Provider.Pause)
}

func (s *Service) Resume(ctx context.Context, orgID, actorType, actor, id string) (*postgres.Sandbox, error) {
	return s.act(ctx, orgID, actorType, actor, id, "sandbox.resumed", s.Provider.Resume)
}

func (s *Service) Stop(ctx context.Context, orgID, actorType, actor, id string) (*postgres.Sandbox, error) {
	return s.act(ctx, orgID, actorType, actor, id, "sandbox.stopped", s.Provider.Stop)
}

func (s *Service) Delete(ctx context.Context, orgID, actorType, actor, id string) (*postgres.Sandbox, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	if usage, uerr := s.Provider.Usage(ctx, row.ProviderRef); uerr == nil {
		_, _, _ = s.Store.SyncSandboxUsage(ctx, orgID, id, int64(math.Round(usage.VCPUHours*3600)), int64(math.Ceil(usage.CostUSD*100)))
	}
	// The provider only deletes stopped, exited or failed sandboxes.
	if remote, gerr := s.Provider.Get(ctx, row.ProviderRef); gerr == nil {
		switch remote.Status {
		case "stopped", "exited", "failed":
		default:
			if _, err := s.Provider.Stop(ctx, row.ProviderRef); err != nil && !errors.Is(err, ErrNotFound) {
				return nil, err
			}
			stopped := false
			for i := 0; i < 30; i++ {
				got, err := s.Provider.Get(ctx, row.ProviderRef)
				if err != nil {
					break
				}
				if got.Status == "stopped" || got.Status == "exited" || got.Status == "failed" {
					stopped = true
					break
				}
				select {
				case <-ctx.Done():
					return nil, ctx.Err()
				case <-time.After(500 * time.Millisecond):
				}
			}
			if !stopped {
				return nil, ValidationError{Message: "sandbox is still stopping; try deleting again in a moment"}
			}
		}
	}
	if err := s.Provider.Delete(ctx, row.ProviderRef); err != nil && !errors.Is(err, ErrNotFound) {
		return nil, err
	}
	deleted, err := s.Store.DeleteSandbox(ctx, orgID, id, actorType, actor)
	if err != nil {
		return nil, storeErr(err)
	}
	return deleted, nil
}

func (s *Service) Exec(ctx context.Context, orgID, actorType, actor, id, command string, timeoutSeconds int) (*ExecResult, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	command = strings.TrimSpace(command)
	if command == "" {
		return nil, ValidationError{Message: "command is required"}
	}
	if len(command) > 4000 {
		return nil, ValidationError{Message: "command is too long"}
	}
	if timeoutSeconds == 0 {
		timeoutSeconds = 30
	}
	if timeoutSeconds < 1 || timeoutSeconds > 60 {
		return nil, ValidationError{Message: "timeoutSeconds must be between 1 and 60"}
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	// Status can change outside Cadelora (for example after a provider pause),
	// so refresh before running a command.
	if remote, err := s.Provider.Get(ctx, row.ProviderRef); err == nil && remote.Status != "" && remote.Status != row.Status {
		if updated, err := s.Store.UpdateSandboxStatus(ctx, orgID, row.ID, remote.Status, "", "", ""); err == nil {
			row = updated
		} else {
			row.Status = remote.Status
		}
	}
	if row.Status != "running" {
		return nil, ValidationError{Message: "sandbox is not running; resume or start it first"}
	}
	if err := s.Store.Budget.CheckAdmission(ctx, orgID); err != nil {
		if errors.Is(err, billing.ErrLimitReached) || errors.Is(err, billing.ErrBlocked) || errors.Is(err, billing.ErrNoEntitlement) {
			return nil, ErrBudget
		}
		return nil, err
	}
	result, err := s.Provider.Exec(ctx, row.ProviderRef, command, timeoutSeconds)
	sum := sha256.Sum256([]byte(command))
	meta := map[string]any{
		"commandLength": len(command),
		"commandSha256": hex.EncodeToString(sum[:]),
	}
	if err != nil {
		meta["status"] = "error"
		meta["error"] = err.Error()
	} else {
		meta["status"] = result.Status
		meta["exitCode"] = result.ExitCode
		meta["durationMs"] = result.DurationMs
	}
	auditCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = s.Store.RecordAudit(auditCtx, orgID, actorType, actor, "sandbox.exec", "sandbox", id, meta)
	if err != nil {
		return nil, err
	}
	return result, nil
}

func (s *Service) Usage(ctx context.Context, orgID, id string) (*Usage, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	usage, err := s.Provider.Usage(ctx, row.ProviderRef)
	if err != nil {
		return nil, err
	}
	if _, _, err := s.Store.SyncSandboxUsage(ctx, orgID, id, int64(math.Round(usage.VCPUHours*3600)), int64(math.Ceil(usage.CostUSD*100))); err != nil {
		return nil, err
	}
	return usage, nil
}

func (s *Service) ExposePort(ctx context.Context, orgID, actorType, actor, id string, port int) (*Port, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	if port < 1 || port > 65535 {
		return nil, ValidationError{Message: "port must be between 1 and 65535"}
	}
	row, err := s.refreshRunning(ctx, orgID, id)
	if err != nil {
		return nil, err
	}
	p, err := s.Provider.ExposePort(ctx, row.ProviderRef, port)
	if err != nil {
		return nil, err
	}
	_ = s.Store.RecordAudit(ctx, orgID, actorType, actor, "sandbox.port_exposed", "sandbox", id, map[string]any{"port": port, "hostname": p.Hostname})
	return p, nil
}

func (s *Service) ListPorts(ctx context.Context, orgID, id string) ([]Port, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	return s.Provider.ListPorts(ctx, row.ProviderRef)
}

func (s *Service) UnexposePort(ctx context.Context, orgID, actorType, actor, id string, port int) error {
	if s.Provider == nil {
		return ErrNotConfigured
	}
	if port < 1 || port > 65535 {
		return ValidationError{Message: "port must be between 1 and 65535"}
	}
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return storeErr(err)
	}
	if err := s.Provider.UnexposePort(ctx, row.ProviderRef, port); err != nil {
		return err
	}
	_ = s.Store.RecordAudit(ctx, orgID, actorType, actor, "sandbox.port_unexposed", "sandbox", id, map[string]any{"port": port})
	return nil
}

func cleanSandboxPath(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return "", ValidationError{Message: "path is required"}
	}
	if strings.ContainsAny(raw, "\x00\r\n\\") {
		return "", ValidationError{Message: "path contains invalid characters"}
	}
	for _, segment := range strings.Split(raw, "/") {
		if segment == ".." {
			return "", ValidationError{Message: "path may not contain .."}
		}
	}
	if !strings.HasPrefix(raw, "/") {
		raw = "/workspace/" + raw
	}
	clean := path.Clean(raw)
	if clean != "/workspace" && !strings.HasPrefix(clean, "/workspace/") {
		return "", ValidationError{Message: "files must be under /workspace"}
	}
	if len(clean) > 255 {
		return "", ValidationError{Message: "path is too long"}
	}
	for _, r := range clean {
		if !(r >= 'a' && r <= 'z' || r >= 'A' && r <= 'Z' || r >= '0' && r <= '9' || r == '.' || r == '_' || r == '-' || r == '/') {
			return "", ValidationError{Message: "path may only contain letters, numbers, dots, dashes, underscores and slashes"}
		}
	}
	return clean, nil
}

func (s *Service) refreshRunning(ctx context.Context, orgID, id string) (*postgres.Sandbox, error) {
	row, err := s.Store.GetSandbox(ctx, orgID, id)
	if err != nil {
		return nil, storeErr(err)
	}
	if remote, gerr := s.Provider.Get(ctx, row.ProviderRef); gerr == nil && remote.Status != "" && remote.Status != row.Status {
		if updated, uerr := s.Store.UpdateSandboxStatus(ctx, orgID, row.ID, remote.Status, "", "", ""); uerr == nil {
			row = updated
		} else {
			row.Status = remote.Status
		}
	}
	if row.Status != "running" {
		return nil, ValidationError{Message: "sandbox is not running; resume or start it first"}
	}
	return row, nil
}

func (s *Service) ListFiles(ctx context.Context, orgID, id, dir string) ([]File, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	row, err := s.refreshRunning(ctx, orgID, id)
	if err != nil {
		return nil, err
	}
	if strings.TrimSpace(dir) == "" {
		dir = "/workspace"
	}
	clean, err := cleanSandboxPath(dir)
	if err != nil {
		return nil, err
	}
	res, err := s.Provider.Exec(ctx, row.ProviderRef, "if [ -d '"+clean+"' ]; then find '"+clean+"' -maxdepth 3 -type f -printf '%s\\t%p\\n' 2>/dev/null | head -200; fi", 15)
	if err != nil {
		return nil, err
	}
	if res.ExitCode != 0 || res.Status != "completed" {
		return nil, ValidationError{Message: "couldn't list files in the sandbox"}
	}
	files := []File{}
	for _, line := range strings.Split(strings.TrimSpace(res.Stdout), "\n") {
		if line == "" {
			continue
		}
		parts := strings.SplitN(line, "\t", 2)
		if len(parts) != 2 {
			continue
		}
		var size int64
		_, _ = fmt.Sscanf(parts[0], "%d", &size)
		files = append(files, File{Path: parts[1], Size: size})
	}
	return files, nil
}

func (s *Service) UploadFile(ctx context.Context, orgID, actorType, actor, id, filePath string, data []byte) (*File, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	clean, err := cleanSandboxPath(filePath)
	if err != nil {
		return nil, err
	}
	if len(data) > 1024*1024 {
		return nil, ValidationError{Message: "files are limited to 1 MiB"}
	}
	row, err := s.refreshRunning(ctx, orgID, id)
	if err != nil {
		return nil, err
	}
	command := "mkdir -p \"$(dirname '" + clean + "')\" && cat > '" + clean + "'"
	res, err := s.Provider.ExecInput(ctx, row.ProviderRef, command, data, 30)
	if err != nil {
		return nil, err
	}
	if res.ExitCode != 0 || res.Status != "completed" {
		return nil, ValidationError{Message: "couldn't write the file in the sandbox"}
	}
	sum := sha256.Sum256(data)
	_ = s.Store.RecordAudit(ctx, orgID, actorType, actor, "sandbox.file_uploaded", "sandbox", id, map[string]any{
		"path": clean, "size": len(data), "sha256": hex.EncodeToString(sum[:]),
	})
	return &File{Path: clean, Size: int64(len(data))}, nil
}

func (s *Service) DownloadFile(ctx context.Context, orgID, id, filePath string) ([]byte, error) {
	if s.Provider == nil {
		return nil, ErrNotConfigured
	}
	clean, err := cleanSandboxPath(filePath)
	if err != nil {
		return nil, err
	}
	row, err := s.refreshRunning(ctx, orgID, id)
	if err != nil {
		return nil, err
	}
	res, err := s.Provider.Exec(ctx, row.ProviderRef, "base64 -w0 -- '"+clean+"'", 30)
	if err != nil {
		return nil, err
	}
	if res.ExitCode != 0 || res.Status != "completed" || strings.TrimSpace(res.Stdout) == "" {
		return nil, ErrNotFound
	}
	encoded := strings.TrimSpace(res.Stdout)
	if len(encoded) > base64.StdEncoding.EncodedLen(1024*1024)+8 {
		return nil, ValidationError{Message: "files are limited to 1 MiB"}
	}
	out, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		return nil, fmt.Errorf("%w: invalid file encoding", ErrUnavailable)
	}
	return out, nil
}

func (s *Service) DeleteFile(ctx context.Context, orgID, actorType, actor, id, filePath string) error {
	if s.Provider == nil {
		return ErrNotConfigured
	}
	clean, err := cleanSandboxPath(filePath)
	if err != nil {
		return err
	}
	row, err := s.refreshRunning(ctx, orgID, id)
	if err != nil {
		return err
	}
	res, err := s.Provider.Exec(ctx, row.ProviderRef, "rm -f -- '"+clean+"'", 15)
	if err != nil {
		return err
	}
	if res.ExitCode != 0 || res.Status != "completed" {
		return ValidationError{Message: "couldn't delete the file in the sandbox"}
	}
	_ = s.Store.RecordAudit(ctx, orgID, actorType, actor, "sandbox.file_deleted", "sandbox", id, map[string]any{"path": clean})
	return nil
}
