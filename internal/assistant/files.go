package assistant

import (
	"archive/zip"
	"bytes"
	"context"
	"encoding/base64"
	"encoding/xml"
	"errors"
	"io"
	"path/filepath"
	"strings"
	"unicode/utf8"

	"github.com/MusaDauda/cadelora/internal/fireworks"
	"github.com/MusaDauda/cadelora/internal/mcp"
	"github.com/dslipak/pdf"
)

const (
	maxAttachmentFiles      = 3
	maxAttachmentBytes      = 5 * 1024 * 1024
	maxAttachmentTotal      = 10 * 1024 * 1024
	maxOutputFiles          = 3
	maxOutputBytes          = 1024 * 1024
	maxAttachmentChars      = 20000
	maxAttachmentTotalChars = 40000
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

func prepareAttachments(ctx context.Context, client *fireworks.Client, attachments []Attachment) (string, error) {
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
			return "", &ValidationError{Message: "attachment " + name + " is larger than 5 MB"}
		}
		totalBytes += len(data)
		if totalBytes > maxAttachmentTotal {
			return "", &ValidationError{Message: "attachments total more than 10 MB"}
		}
		b.WriteString("\n--- file: ")
		b.WriteString(name)
		b.WriteString(" (")
		b.WriteString(mediaType)
		b.WriteString(", ")
		b.WriteString(itoa(len(data)))
		b.WriteString(" bytes) ---\n")
		text, kind, extractErr := extractAttachmentText(ctx, client, mediaType, name, data)
		if extractErr != nil {
			b.WriteString("[could not read " + kind + ": " + extractErr.Error() + "]\n")
			continue
		}
		if text == "" {
			b.WriteString("[binary file attached; no readable text extracted]\n")
			continue
		}
		if !utf8.ValidString(text) {
			b.WriteString("[binary content omitted]\n")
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
		if kind != "" && kind != "text" {
			b.WriteString("[" + kind + "]\n")
		}
		b.WriteString(text)
		if !strings.HasSuffix(text, "\n") {
			b.WriteString("\n")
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

func isDOCX(mediaType, name string) bool {
	return strings.EqualFold(filepath.Ext(name), ".docx") || strings.Contains(strings.ToLower(mediaType), "wordprocessingml")
}

func isPDF(mediaType, name string) bool {
	return strings.EqualFold(filepath.Ext(name), ".pdf") || strings.EqualFold(mediaType, "application/pdf")
}

func isMedia(mediaType, name string) bool {
	mt := strings.ToLower(mediaType)
	if strings.HasPrefix(mt, "audio/") || strings.HasPrefix(mt, "video/") {
		return true
	}
	switch strings.ToLower(filepath.Ext(name)) {
	case ".mp3", ".wav", ".m4a", ".ogg", ".flac", ".aac", ".webm", ".mp4", ".mov", ".mkv", ".avi":
		return true
	}
	return false
}

func extractAttachmentText(ctx context.Context, client *fireworks.Client, mediaType, name string, data []byte) (string, string, error) {
	if isTextAttachment(mediaType, name) {
		return string(data), "text", nil
	}
	if isDOCX(mediaType, name) {
		text, err := extractDOCX(data)
		return text, "document text", err
	}
	if isPDF(mediaType, name) {
		text, err := extractPDF(data)
		return text, "document text", err
	}
	if isMedia(mediaType, name) {
		if client == nil {
			return "", "media transcript", errors.New("audio transcription is not configured")
		}
		text, err := client.Transcribe(ctx, name, data)
		return text, "media transcript", err
	}
	return "", "", nil
}

func extractDOCX(data []byte) (string, error) {
	zr, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		return "", errors.New("not a valid DOCX file")
	}
	var doc *zip.File
	for _, f := range zr.File {
		if f.Name == "word/document.xml" {
			doc = f
			break
		}
	}
	if doc == nil {
		return "", errors.New("DOCX has no word/document.xml")
	}
	rc, err := doc.Open()
	if err != nil {
		return "", err
	}
	defer rc.Close()
	decoder := xml.NewDecoder(io.LimitReader(rc, 16<<20))
	var out strings.Builder
	inText := false
	for {
		tok, err := decoder.Token()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return "", errors.New("could not parse DOCX XML")
		}
		switch t := tok.(type) {
		case xml.StartElement:
			switch t.Name.Local {
			case "t":
				inText = true
			case "tab":
				out.WriteByte('\t')
			case "br", "cr":
				out.WriteByte('\n')
			}
		case xml.EndElement:
			switch t.Name.Local {
			case "t":
				inText = false
			case "p":
				out.WriteByte('\n')
			case "tc":
				out.WriteString("\t")
			}
		case xml.CharData:
			if inText {
				out.Write(t)
			}
		}
	}
	text := strings.TrimSpace(out.String())
	if text == "" {
		return "", errors.New("DOCX has no readable text")
	}
	return text, nil
}

func extractPDF(data []byte) (string, error) {
	reader, err := pdf.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		return "", errors.New("not a valid PDF file")
	}
	plain, err := reader.GetPlainText()
	if err != nil {
		return "", errors.New("could not extract PDF text")
	}
	raw, err := io.ReadAll(io.LimitReader(plain, 4<<20))
	if err != nil {
		return "", errors.New("could not read PDF text")
	}
	text := strings.TrimSpace(string(raw))
	if text == "" {
		return "", errors.New("PDF has no readable text")
	}
	return text, nil
}
