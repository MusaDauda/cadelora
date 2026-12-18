package scheduling

import (
	"testing"
	"time"
)

func TestParseAndNextRun(t *testing.T) {
	loc, _ := time.LoadLocation("UTC")
	c, err := Parse("*/15 * * * *")
	if err != nil {
		t.Fatal(err)
	}
	start := time.Date(2026, 12, 18, 10, 7, 30, 0, loc)
	next := c.Next(start, loc)
	want := time.Date(2026, 12, 18, 10, 15, 0, 0, loc)
	if !next.Equal(want) {
		t.Fatalf("next = %v, want %v", next, want)
	}

	c, err = Parse("0 9 * * MON-FRI")
	if err != nil {
		t.Fatal(err)
	}
	next = c.Next(time.Date(2026, 12, 18, 9, 0, 0, 0, loc), loc) // Friday 09:00 -> Monday
	want = time.Date(2026, 12, 21, 9, 0, 0, 0, loc)
	if !next.Equal(want) {
		t.Fatalf("weekday next = %v, want %v", next, want)
	}

	nextRun, err := NextRun(time.Date(2026, 12, 18, 12, 0, 0, 0, loc), "0 9 * * *", "America/New_York")
	if err != nil {
		t.Fatal(err)
	}
	if nextRun.Location() != time.UTC {
		t.Fatalf("nextRun not UTC: %v", nextRun)
	}
	if nextRun.Hour() != 14 {
		t.Fatalf("9am New York should be 14:00 UTC in December, got %v", nextRun)
	}
}

func TestParseRejectsBadExpressions(t *testing.T) {
	for _, expr := range []string{"* * * *", "60 * * * *", "*/0 * * * *", "0 0 32 * *", "0 0 * 13 *", "x * * * *"} {
		if _, err := Parse(expr); err == nil {
			t.Fatalf("Parse(%q) succeeded", expr)
		}
	}
	if err := Validate("0 9 * * *", "Not/AZone"); err == nil {
		t.Fatal("bad timezone accepted")
	}
}
