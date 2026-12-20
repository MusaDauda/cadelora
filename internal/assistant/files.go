package assistant

import (
	"encoding/base64"
	"errors"
	"path/filepath"
	"strings"
	"unicode/utf8"

	"github.com/MusaDauda/cadelora/internal/mcp"
)

const (
	maxAttachmentFiles      = 3
	maxAttachmentBytes      = 512 * 1024
	maxAttachmentTotal      = 1536 * 1024
	maxOutputFiles          = 3
	maxOutputBytes          = 1024 * 1024
	maxAttachmentChars      = 12000
	maxAttachmentTotalChars = 24000
)

type Attachment struct {
	Name       string `json:"name"`
	MediaType  string `json:"mediaType"`
	DataBase64 string `json:"dataBase64"`
}

type OutputFile struct {
	Name       string `json:"name"`
	MediaType  string `json:"mediaType"`
	DataBase64 string `json:"dataBase64"`
	Size       int    `json:"size"`
}

type ValidationError struct{ Message string }

func (e *ValidationError) Error() string { return e.Message }

func sanitizeFileName(name string) string {
	name = strings.ReplaceAll(name, "\\", "/")
	name = filepath.Base(strings.TrimSpace(name))
	name = strings.Map(func(r rune) rune {
		if r < 32 || r == 127 || r == '/' || r == '\\' {
			return -1
		}
		return r
	}, name)
	name = strings.TrimSpace(name)
	if name == "" || name == "." {
		name = "file"
	}
	if len([]rune(name)) > 120 {
		name = string([]rune(name)[:120])
	}
	return name
}

func mediaTypeForFile(name, fallback string) string {
	fallback = strings.TrimSpace(fallback)
	if fallback != "" {
		return fallback
	}
	switch strings.ToLower(filepath.Ext(name)) {
	case ".txt", ".log":
		return "text/plain"
	case ".md", ".markdown":
		return "text/markdown"
	case ".csv":
		return "text/csv"
	case ".json":
		return "application/json"
	case ".html", ".htm":
		return "text/html"
	case ".svg":
		return "image/svg+xml"
	case ".xml":
		return "application/xml"
	case ".yaml", ".yml":
		return "application/yaml"
	case ".png":
		return "image/png"
	case ".jpg", ".jpeg":
		return "image/jpeg"
	case ".gif":
		return "image/gif"
	case ".webp":
		return "image/webp"
	case ".pdf":
		return "application/pdf"
	default:
		return "application/octet-stream"
	}
}

func isTextAttachment(mediaType, name string) bool {
	mediaType = strings.ToLower(strings.TrimSpace(mediaType))
	if strings.HasPrefix(mediaType, "text/") {
		return true
	}
	switch mediaType {
	case "application/json", "application/xml", "application/javascript", "application/yaml", "application/x-yaml", "application/csv", "image/svg+xml":
		return true
	}
	switch strings.ToLower(filepath.Ext(name)) {
	case ".txt", ".md", ".markdown", ".csv", ".json", ".log", ".yaml", ".yml", ".xml", ".html", ".htm", ".svg", ".js", ".ts", ".tsx", ".jsx", ".go", ".py", ".rb", ".sh", ".sql", ".css", ".toml", ".ini":
		return true
	}
	return false
}

func prepareAttachments(attachments []Attachment) (string, error) {
	if len(attachments) == 0 {
		return "", nil
	}
	if len(attachments) > maxAttachmentFiles {
		return "", &ValidationError{Message: "attach at most 3 files per message"}
	}
	var b strings.Builder
	totalBytes := 0
	totalChars := 0
	for _, a := range attachments {
		name := sanitizeFileName(a.Name)
		mediaType := mediaTypeForFile(name, a.MediaType)
		encoded := strings.TrimSpace(a.DataBase64)
		if encoded == "" {
			return "", &ValidationError{Message: "attachment " + name + " is empty"}
		}
		data, err := base64.StdEncoding.DecodeString(encoded)
		if err != nil {
			return "", &ValidationError{Message: "attachment " + name + " is not valid base64"}
		}
		if len(data) == 0 {
			return "", &ValidationError{Message: "attachment " + name + " is empty"}
		}
		if len(data) > maxAttachmentBytes {
			return "", &ValidationError{Message: "attachment " + name + " is larger than 512 KiB"}
		}
		totalBytes += len(data)
		if totalBytes > maxAttachmentTotal {
			return "", &ValidationError{Message: "attachments total more than 1.5 MiB"}
		}
		b.WriteString("\n--- file: ")
		b.WriteString(name)
		b.WriteString(" (")
		b.WriteString(mediaType)
		b.WriteString(", ")
		b.WriteString(itoa(len(data)))
		b.WriteString(" bytes) ---\n")
		if isTextAttachment(mediaType, name) {
			text := string(data)
			if !utf8.ValidString(text) {
				b.WriteString("[binary content omitted]")
				b.WriteString("\n")
				continue
			}
			runes := []rune(text)
			if len(runes) > maxAttachmentChars {
				text = string(runes[:maxAttachmentChars]) + "\n[content truncated]"
			}
			if totalChars+len([]rune(text)) > maxAttachmentTotalChars {
				remaining := maxAttachmentTotalChars - totalChars
				if remaining <= 0 {
					text = "[content omitted: attachment text limit reached]"
				} else {
					text = string([]rune(text)[:remaining]) + "\n[content truncated]"
				}
			}
			totalChars += len([]rune(text))
			b.WriteString(text)
			if !strings.HasSuffix(text, "\n") {
				b.WriteString("\n")
			}
		} else {
			b.WriteString("[binary file attached; content is not shown to the model]\n")
		}
	}
	return "\n\nAttached files:" + b.String(), nil
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var buf [20]byte
	i := len(buf)
	for n > 0 {
		i--
		buf[i] = byte('0' + n%10)
		n /= 10
	}
	return string(buf[i:])
}

func newOutputFile(name, mediaType string, data []byte) (OutputFile, error) {
	name = sanitizeFileName(name)
	if len(data) == 0 {
		return OutputFile{}, errors.New("output file is empty")
	}
	if len(data) > maxOutputBytes {
		return OutputFile{}, errors.New("output file is larger than 1 MiB")
	}
	return OutputFile{
		Name: name, MediaType: mediaTypeForFile(name, mediaType), DataBase64: base64.StdEncoding.EncodeToString(data), Size: len(data),
	}, nil
}

func addOutputFile(files []OutputFile, f OutputFile) []OutputFile {
	if len(files) >= maxOutputFiles {
		return files
	}
	for _, existing := range files {
		if existing.Name == f.Name && existing.DataBase64 == f.DataBase64 {
			return files
		}
	}
	return append(files, f)
}

func createFileFromArgs(args map[string]any) (OutputFile, error) {
	name, _ := args["name"].(string)
	mediaType, _ := args["media_type"].(string)
	content, _ := args["content"].(string)
	if strings.TrimSpace(name) == "" {
		return OutputFile{}, errors.New("name is required")
	}
	if content == "" {
		return OutputFile{}, errors.New("content is required")
	}
	return newOutputFile(name, mediaType, []byte(content))
}

func extractSandboxOutputFile(tool string, result any) (OutputFile, bool, any) {
	if tool != "download_sandbox_file" {
		return OutputFile{}, false, result
	}
	m, ok := result.(map[string]any)
	if !ok {
		return OutputFile{}, false, result
	}
	encoded, _ := m["contentBase64"].(string)
	path, _ := m["path"].(string)
	if encoded == "" {
		return OutputFile{}, false, result
	}
	data, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		return OutputFile{}, false, result
	}
	name := sanitizeFileName(path)
	file, err := newOutputFile(name, "", data)
	if err != nil {
		return OutputFile{}, false, result
	}
	clean := make(map[string]any, len(m))
	for k, v := range m {
		if k == "contentBase64" {
			continue
		}
		clean[k] = v
	}
	clean["attachedOutputFile"] = map[string]any{"name": file.Name, "mediaType": file.MediaType, "size": file.Size}
	return file, true, clean
}

func createFileToolSpec() mcp.ToolSpec {
	return mcp.ToolSpec{
		Name:        "create_file",
		Description: "Create a downloadable output file for the user, such as a report, CSV, JSON, Markdown, HTML, SVG or text file. Provide the full file content as text.",
		Parameters: map[string]any{
			"type": "object",
			"properties": map[string]any{
				"name":       map[string]any{"type": "string", "description": "File name with extension, for example report.md"},
				"media_type": map[string]any{"type": "string", "description": "MIME type, for example text/markdown or text/csv"},
				"content":    map[string]any{"type": "string", "description": "Full UTF-8 file content"},
			},
			"required":             []string{"name", "content"},
			"additionalProperties": false,
		},
	}
}
