package postgres

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

type AssistantConversationSummary struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	UpdatedAt time.Time `json:"updatedAt"`
	CreatedAt time.Time `json:"createdAt"`
}

type AssistantConversation struct {
	ID        string          `json:"id"`
	Title     string          `json:"title"`
	Messages  json.RawMessage `json:"messages"`
	CreatedAt time.Time       `json:"createdAt"`
	UpdatedAt time.Time       `json:"updatedAt"`
}

func (s *Store) ListAssistantConversations(ctx context.Context, orgID, userID string, limit int) ([]AssistantConversationSummary, error) {
	if limit <= 0 || limit > 100 {
		limit = 50
	}
	rows, err := s.Pool.Query(ctx, `
		SELECT conversation_id::text, title, created_at, updated_at
		FROM cadelora.assistant_conversations
		WHERE org_id=$1::uuid AND user_id=$2
		ORDER BY updated_at DESC LIMIT $3`, orgID, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []AssistantConversationSummary{}
	for rows.Next() {
		var c AssistantConversationSummary
		if err := rows.Scan(&c.ID, &c.Title, &c.CreatedAt, &c.UpdatedAt); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

func (s *Store) GetAssistantConversation(ctx context.Context, orgID, userID, id string) (*AssistantConversation, error) {
	var c AssistantConversation
	err := s.Pool.QueryRow(ctx, `
		SELECT conversation_id::text, title, messages, created_at, updated_at
		FROM cadelora.assistant_conversations
		WHERE conversation_id=$1::uuid AND org_id=$2::uuid AND user_id=$3`, id, orgID, userID).Scan(&c.ID, &c.Title, &c.Messages, &c.CreatedAt, &c.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (s *Store) SaveAssistantConversation(ctx context.Context, orgID, userID, id, title string, messages json.RawMessage) (*AssistantConversation, error) {
	title = strings.TrimSpace(title)
	if len([]rune(title)) > 120 {
		title = string([]rune(title)[:120])
	}
	if title == "" {
		title = "New conversation"
	}
	if len(messages) == 0 || !json.Valid(messages) {
		messages = json.RawMessage(`[]`)
	}
	if id != "" {
		if _, err := uuid.Parse(id); err != nil {
			return nil, ErrInvalidState
		}
		var c AssistantConversation
		err := s.Pool.QueryRow(ctx, `
			UPDATE cadelora.assistant_conversations
			SET title=$4, messages=$5::jsonb, updated_at=now()
			WHERE conversation_id=$1::uuid AND org_id=$2::uuid AND user_id=$3
			RETURNING conversation_id::text, title, messages, created_at, updated_at`,
			id, orgID, userID, title, string(messages)).Scan(&c.ID, &c.Title, &c.Messages, &c.CreatedAt, &c.UpdatedAt)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		if err != nil {
			return nil, err
		}
		return &c, nil
	}
	var c AssistantConversation
	err := s.Pool.QueryRow(ctx, `
		INSERT INTO cadelora.assistant_conversations (conversation_id, org_id, user_id, title, messages)
		VALUES (gen_random_uuid(), $1::uuid, $2, $3, $4::jsonb)
		RETURNING conversation_id::text, title, messages, created_at, updated_at`,
		orgID, userID, title, string(messages)).Scan(&c.ID, &c.Title, &c.Messages, &c.CreatedAt, &c.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &c, nil
}
