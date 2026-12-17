package main

import (
	"log"
	"time"
)

func main() {
	log.Println("cadelora-worker started (gRPC-only; no database credentials)")
	t := time.NewTicker(5 * time.Second)
	defer t.Stop()
	for range t.C {
		// claim and execute jobs through the worker gateway
	}
}
