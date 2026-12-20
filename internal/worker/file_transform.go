package worker

import (
	"bytes"
	"encoding/csv"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strings"
)

func transformContent(from, to, content string) (string, int, error) {
	switch {
	case from == "csv" && to == "json":
		output, rows, err := csvToJSON(content)
		return output, rows, err
	case from == "json" && to == "csv":
		output, rows, err := jsonToCSV(content)
		return output, rows, err
	default:
		return "", 0, fmt.Errorf("unsupported transform %s to %s", from, to)
	}
}

func csvToJSON(content string) (string, int, error) {
	content = strings.TrimPrefix(content, "\ufeff")
	reader := csv.NewReader(strings.NewReader(content))
	reader.FieldsPerRecord = -1
	reader.TrimLeadingSpace = false
	headers, err := reader.Read()
	if errors.Is(err, io.EOF) {
		return "", 0, errors.New("CSV input is empty")
	}
	if err != nil {
		return "", 0, fmt.Errorf("invalid CSV header: %w", err)
	}
	if len(headers) == 0 {
		return "", 0, errors.New("CSV header is empty")
	}
	seen := make(map[string]bool, len(headers))
	for i, header := range headers {
		header = strings.TrimSpace(header)
		if header == "" {
			return "", 0, fmt.Errorf("CSV header column %d is empty", i+1)
		}
		if seen[header] {
			return "", 0, fmt.Errorf("CSV header %q is duplicated", header)
		}
		seen[header] = true
		headers[i] = header
	}
	rows := []map[string]string{}
	for {
		record, err := reader.Read()
		if errors.Is(err, io.EOF) {
			break
		}
		if err != nil {
			return "", 0, fmt.Errorf("invalid CSV row %d: %w", len(rows)+2, err)
		}
		if len(record) != len(headers) {
			return "", 0, fmt.Errorf("CSV row %d has %d columns, expected %d", len(rows)+2, len(record), len(headers))
		}
		row := make(map[string]string, len(headers))
		for i, header := range headers {
			row[header] = record[i]
		}
		rows = append(rows, row)
	}
	encoded, err := json.Marshal(rows)
	if err != nil {
		return "", 0, err
	}
	return string(encoded), len(rows), nil
}

func jsonToCSV(content string) (string, int, error) {
	decoder := json.NewDecoder(strings.NewReader(content))
	decoder.UseNumber()
	var raw any
	if err := decoder.Decode(&raw); err != nil {
		return "", 0, fmt.Errorf("invalid JSON: %w", err)
	}
	if decoder.More() {
		return "", 0, errors.New("JSON must contain one array")
	}
	var rows []map[string]any
	switch value := raw.(type) {
	case []any:
		rows = make([]map[string]any, 0, len(value))
		for i, item := range value {
			row, ok := item.(map[string]any)
			if !ok {
				return "", 0, fmt.Errorf("JSON row %d must be an object", i+1)
			}
			rows = append(rows, row)
		}
	default:
		return "", 0, errors.New("JSON input must be an array of objects")
	}
	headers := []string{}
	seen := map[string]bool{}
	for _, row := range rows {
		for key := range row {
			if !seen[key] {
				seen[key] = true
				headers = append(headers, key)
			}
		}
	}
	if len(rows) > 0 && len(headers) == 0 {
		return "", 0, errors.New("JSON objects must have at least one field")
	}
	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)
	if len(headers) > 0 {
		if err := writer.Write(headers); err != nil {
			return "", 0, err
		}
	}
	for _, row := range rows {
		record := make([]string, len(headers))
		for i, header := range headers {
			record[i] = csvCell(row[header])
		}
		if err := writer.Write(record); err != nil {
			return "", 0, err
		}
	}
	writer.Flush()
	if err := writer.Error(); err != nil {
		return "", 0, err
	}
	return buf.String(), len(rows), nil
}

func csvCell(value any) string {
	switch v := value.(type) {
	case nil:
		return ""
	case string:
		return v
	case json.Number:
		return v.String()
	case bool:
		if v {
			return "true"
		}
		return "false"
	default:
		encoded, err := json.Marshal(v)
		if err != nil {
			return fmt.Sprint(v)
		}
		return string(encoded)
	}
}
