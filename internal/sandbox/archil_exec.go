package sandbox

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/gorilla/websocket"
)

const (
	execInitialWindow = 8388608
	execWindowStep    = 262144
	execMaxOutput     = 2 * 1024 * 1024
)

type ExecResult struct {
	Stdout     string `json:"stdout"`
	Stderr     string `json:"stderr"`
	ExitCode   int    `json:"exitCode"`
	Status     string `json:"status"`
	DurationMs int64  `json:"durationMs"`
}

func (p *ArchilProvider) Exec(ctx context.Context, id, command string, timeoutSeconds int) (*ExecResult, error) {
	return p.ExecInput(ctx, id, command, nil, timeoutSeconds)
}

func (p *ArchilProvider) ExecInput(ctx context.Context, id, command string, input []byte, timeoutSeconds int) (*ExecResult, error) {
	var conn struct {
		Endpoint string `json:"endpoint"`
		URL      string `json:"url"`
		Token    string `json:"token"`
	}
	if err := p.do(ctx, http.MethodPost, "/api/sandboxes/"+url.PathEscape(id)+"/connections", nil, &conn); err != nil {
		return nil, err
	}
	endpoint := conn.Endpoint
	if endpoint == "" {
		endpoint = conn.URL
	}
	if endpoint == "" {
		return nil, fmt.Errorf("%w: missing connection endpoint", ErrUnavailable)
	}
	dialer := websocket.Dialer{
		HandshakeTimeout: 10 * time.Second,
		Subprotocols:     []string{"archil.connect.v2", "archil.token." + conn.Token},
	}
	ws, resp, err := dialer.DialContext(ctx, endpoint, nil)
	if err != nil {
		if resp != nil {
			resp.Body.Close()
		}
		return nil, fmt.Errorf("%w: process connection failed: %v", ErrUnavailable, err)
	}
	defer ws.Close()
	stopWatch := make(chan struct{})
	defer close(stopWatch)
	go func() {
		select {
		case <-ctx.Done():
			_ = ws.Close()
		case <-stopWatch:
		}
	}()

	started := time.Now()
	deadline := started.Add(time.Duration(timeoutSeconds+5) * time.Second)
	if ctxDeadline, ok := ctx.Deadline(); ok && ctxDeadline.Before(deadline) {
		deadline = ctxDeadline
	}
	_ = ws.SetReadDeadline(deadline)

	writeFrame := func(body []byte) error {
		_ = ws.SetWriteDeadline(time.Now().Add(5 * time.Second))
		return ws.WriteMessage(websocket.BinaryMessage, body)
	}
	startMsg := encodeStart(command, timeoutSeconds)
	if err := writeFrame(encodeClientFrame(1, 2, startMsg)); err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	window := encodeWindowUpdate(execInitialWindow - execWindowStep)
	if err := writeFrame(encodeClientFrame(1, 9, window)); err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
	}

	sendCredit := int64(execWindowStep)
	sent := 0
	closedStdin := false
	pumpStdin := func() error {
		for sent < len(input) {
			n := len(input) - sent
			if n > 65536 {
				n = 65536
			}
			cost := n
			if cost < 256 {
				cost = 256
			}
			if int64(cost) > sendCredit {
				break
			}
			if err := writeFrame(encodeClientFrame(1, 6, input[sent:sent+n])); err != nil {
				return err
			}
			sent += n
			sendCredit -= int64(cost)
		}
		if sent >= len(input) && !closedStdin {
			if err := writeFrame(encodeClientFrame(1, 7, []byte{})); err != nil {
				return err
			}
			closedStdin = true
		}
		return nil
	}
	if err := pumpStdin(); err != nil {
		return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
	}

	var stdout, stderr strings.Builder
	// Archil uses one byte cursor shared by stdout and stderr, so interleaved
	// streams must advance the same expected offset.
	cursor := 0
	appendOutput := func(out []byte, stream *strings.Builder) error {
		offset, chunk := decodeOutput(out)
		end := offset + len(chunk)
		if end <= cursor {
			return nil
		}
		if offset > cursor {
			return fmt.Errorf("%w: unexpected output offset", ErrUnavailable)
		}
		skip := cursor - offset
		if skip < len(chunk) {
			appendCapped(stream, chunk[skip:])
		}
		cursor = end
		if len(chunk) > 0 {
			credit := len(chunk)
			if credit < 256 {
				credit = 256
			}
			_ = writeFrame(encodeClientFrame(1, 9, encodeWindowUpdate(credit)))
		}
		return nil
	}
	for {
		if ctx.Err() != nil {
			return nil, ctx.Err()
		}
		_, data, err := ws.ReadMessage()
		if err != nil {
			if errors.Is(err, context.Canceled) || errors.Is(err, context.DeadlineExceeded) {
				return nil, err
			}
			return nil, fmt.Errorf("%w: process connection closed", ErrUnavailable)
		}
		fields, err := parseProto(data)
		if err != nil {
			return nil, fmt.Errorf("%w: invalid process frame", ErrUnavailable)
		}
		channelID, _ := fields.varint(1)
		if channelID != 1 {
			continue
		}
		if wu, ok := fields.bytesField(6); ok {
			wf, _ := parseProto(wu)
			credit, _ := wf.varint(1)
			sendCredit += int64(credit)
			if err := pumpStdin(); err != nil {
				return nil, fmt.Errorf("%w: %v", ErrUnavailable, err)
			}
			continue
		}
		if out, ok := fields.bytesField(4); ok {
			if err := appendOutput(out, &stdout); err != nil {
				return nil, err
			}
			continue
		}
		if out, ok := fields.bytesField(5); ok {
			if err := appendOutput(out, &stderr); err != nil {
				return nil, err
			}
			continue
		}
		if exit, ok := fields.bytesField(7); ok {
			status, exitCode, reason := decodeExit(exit)
			res := &ExecResult{
				Stdout: stdout.String(), Stderr: stderr.String(), ExitCode: exitCode, Status: status,
				DurationMs: time.Since(started).Milliseconds(),
			}
			if reason != "" && res.Stderr == "" {
				res.Stderr = reason
			}
			return res, nil
		}
		if errFrame, ok := fields.bytesField(8); ok {
			code, msg := decodeError(errFrame)
			if msg == "" {
				msg = code
			}
			return nil, ValidationError{Message: "sandbox command failed: " + msg}
		}
		if _, ok := fields.bytesField(9); ok {
			return &ExecResult{Stdout: stdout.String(), Stderr: stderr.String(), ExitCode: 137, Status: "killed", DurationMs: time.Since(started).Milliseconds()}, nil
		}
	}
}

func appendCapped(b *strings.Builder, chunk []byte) {
	if b.Len() >= execMaxOutput {
		return
	}
	remain := execMaxOutput - b.Len()
	if len(chunk) > remain {
		chunk = chunk[:remain]
	}
	b.Write(chunk)
}

// Minimal protobuf wire helpers for the archil.connect.v2 process protocol.

type protoFields struct {
	vals map[int][]protoVal
}

type protoVal struct {
	varint  uint64
	bytes   []byte
	isBytes bool
}

func (f protoFields) varint(field int) (uint64, bool) {
	vals := f.vals[field]
	if len(vals) == 0 || vals[0].isBytes {
		return 0, false
	}
	return vals[0].varint, true
}

func (f protoFields) bytesField(field int) ([]byte, bool) {
	vals := f.vals[field]
	if len(vals) == 0 || !vals[0].isBytes {
		return nil, false
	}
	return vals[0].bytes, true
}

func parseProto(data []byte) (protoFields, error) {
	out := protoFields{vals: map[int][]protoVal{}}
	i := 0
	for i < len(data) {
		tag, n, ok := readVarint(data[i:])
		if !ok || tag == 0 {
			return out, errors.New("bad tag")
		}
		i += n
		field := int(tag >> 3)
		wire := int(tag & 7)
		switch wire {
		case 0:
			v, n, ok := readVarint(data[i:])
			if !ok {
				return out, errors.New("bad varint")
			}
			i += n
			out.vals[field] = append(out.vals[field], protoVal{varint: v})
		case 2:
			l, n, ok := readVarint(data[i:])
			if !ok || uint64(len(data)-i-n) < l {
				return out, errors.New("bad length")
			}
			i += n
			out.vals[field] = append(out.vals[field], protoVal{bytes: data[i : i+int(l)], isBytes: true})
			i += int(l)
		case 1:
			if len(data)-i < 8 {
				return out, errors.New("bad fixed64")
			}
			i += 8
		case 5:
			if len(data)-i < 4 {
				return out, errors.New("bad fixed32")
			}
			i += 4
		default:
			return out, errors.New("unsupported wire type")
		}
	}
	return out, nil
}

func readVarint(b []byte) (uint64, int, bool) {
	var x uint64
	var s uint
	for i, c := range b {
		if i >= 10 {
			return 0, 0, false
		}
		if c < 0x80 {
			return x | uint64(c)<<s, i + 1, true
		}
		x |= uint64(c&0x7f) << s
		s += 7
	}
	return 0, 0, false
}

func appendVarint(dst []byte, v uint64) []byte {
	for v >= 0x80 {
		dst = append(dst, byte(v)|0x80)
		v >>= 7
	}
	return append(dst, byte(v))
}

func appendTag(dst []byte, field, wire int) []byte {
	return appendVarint(dst, uint64(field<<3|wire))
}

func appendBytesField(dst []byte, field int, data []byte) []byte {
	dst = appendTag(dst, field, 2)
	dst = appendVarint(dst, uint64(len(data)))
	return append(dst, data...)
}

func appendStringField(dst []byte, field int, s string) []byte {
	return appendBytesField(dst, field, []byte(s))
}

func appendVarintField(dst []byte, field int, v uint64) []byte {
	dst = appendTag(dst, field, 0)
	return appendVarint(dst, v)
}

func encodeStart(command string, timeoutSeconds int) []byte {
	var start []byte
	start = appendStringField(start, 1, command)
	if timeoutSeconds > 0 {
		start = appendVarintField(start, 5, uint64(timeoutSeconds))
	}
	return start
}

func encodeClientFrame(channel uint64, bodyField int, body []byte) []byte {
	frame := appendVarintField(nil, 1, channel)
	frame = appendBytesField(frame, bodyField, body)
	return frame
}

func encodeWindowUpdate(credit int) []byte {
	return appendVarintField(nil, 1, uint64(credit))
}

func decodeOutput(data []byte) (int, []byte) {
	fields, err := parseProto(data)
	if err != nil {
		return 0, nil
	}
	offset, _ := fields.varint(1)
	chunk, _ := fields.bytesField(2)
	return int(offset), chunk
}

func decodeExit(data []byte) (string, int, string) {
	fields, err := parseProto(data)
	if err != nil {
		return "failed", 1, ""
	}
	statusNum, _ := fields.varint(1)
	status := "failed"
	switch statusNum {
	case 1:
		status = "completed"
	case 2:
		status = "failed"
	case 3:
		status = "cancelled"
	case 4:
		status = "timed_out"
	}
	code, _ := fields.varint(2)
	reasonBytes, _ := fields.bytesField(3)
	return status, int(code), string(reasonBytes)
}

func decodeError(data []byte) (string, string) {
	fields, err := parseProto(data)
	if err != nil {
		return "", ""
	}
	codeBytes, _ := fields.bytesField(1)
	msgBytes, _ := fields.bytesField(2)
	return string(codeBytes), string(msgBytes)
}
