package worker

import (
	"context"
	"errors"
	"fmt"
	"io"

	"github.com/MusaDauda/cadelora/internal/artifacts"
	"github.com/MusaDauda/cadelora/internal/store/postgres"
)

type storeArtifactFetcher struct {
	store *postgres.Store
	blobs artifacts.Store
}

func NewArtifactFetcher(store *postgres.Store, blobs artifacts.Store) ArtifactFetcher {
	if store == nil || blobs == nil {
		return nil
	}
	return &storeArtifactFetcher{store: store, blobs: blobs}
}

func (f *storeArtifactFetcher) FetchArtifact(ctx context.Context, orgID, artifactID string) ([]byte, error) {
	a, err := f.store.GetArtifact(ctx, orgID, artifactID)
	if err != nil {
		return nil, errors.New("could not load artifact")
	}
	if a == nil {
		return nil, errors.New("artifact not found")
	}
	if a.State != "ready" {
		return nil, fmt.Errorf("artifact is not ready (state %s)", a.State)
	}
	rc, err := f.blobs.Open(ctx, "artifacts/"+orgID+"/"+artifactID)
	if errors.Is(err, artifacts.ErrNotFound) {
		return nil, errors.New("artifact content not found")
	}
	if err != nil {
		return nil, errors.New("could not open artifact content")
	}
	defer rc.Close()
	data, err := io.ReadAll(io.LimitReader(rc, (1<<20)+1))
	if err != nil {
		return nil, errors.New("could not read artifact content")
	}
	if len(data) > 1<<20 {
		return nil, errors.New("artifact exceeds the 1 MiB transform limit")
	}
	return data, nil
}
