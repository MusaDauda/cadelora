package main

import (
	"log"
	"time"
)

func main() {
	log.Println("cadelora-scheduler started")
	t := time.NewTicker(5 * time.Second)
	defer t.Stop()
	for range t.C {
		// schedule, reaper, dunning and outbox loops will run here
	}
}
