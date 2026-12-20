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
	if err := Validate("0 0 31 2 *", "UTC"); err == nil {
		t.Fatal("impossible cron accepted")
	}
}

func TestCronStepsAndDOMDOW(t *testing.T) {
	loc, _ := time.LoadLocation("UTC")
	c, err := Parse("5/10 * * * *")
	if err != nil {
		t.Fatal(err)
	}
	next := c.Next(time.Date(2026, 1, 1, 10, 5, 0, 0, loc), loc)
	if want := time.Date(2026, 1, 1, 10, 15, 0, 0, loc); !next.Equal(want) {
		t.Fatalf("step next = %v, want %v", next, want)
	}
	c, err = Parse("0 0 */2 * MON")
	if err != nil {
		t.Fatal(err)
	}
	next = c.Next(time.Date(2025, 12, 31, 23, 0, 0, 0, loc), loc)
	if want := time.Date(2026, 1, 1, 0, 0, 0, 0, loc); !next.Equal(want) {
		t.Fatalf("dom/dow next = %v, want %v", next, want)
	}
}

func TestCronDSTSpringForward(t *testing.T) {
	loc, err := time.LoadLocation("America/New_York")
	if err != nil {
		t.Fatal(err)
	}
	c, _ := Parse("0 9 * * *")
	start := time.Date(2026, 3, 8, 0, 0, 0, 0, loc)
	next := c.Next(start, loc)
	if next.In(loc).Hour() != 9 || next.In(loc).Day() != 8 {
		t.Fatalf("9am across DST = %v", next.In(loc))
	}
	c, _ = Parse("30 2 * * *")
	next = c.Next(start, loc)
	if next.In(loc).Day() != 9 || next.In(loc).Hour() != 2 || next.In(loc).Minute() != 30 {
		t.Fatalf("skipped 2:30 should land next day, got %v", next.In(loc))
	}
}

func TestLagosDailyNineIsEightUTC(t *testing.T) {
	after := time.Date(2026, 12, 20, 0, 0, 0, 0, time.UTC)
	next, err := NextRun(after, "0 9 * * *", "Africa/Lagos")
	if err != nil {
		t.Fatalf("next run: %v", err)
	}
	want := time.Date(2026, 12, 20, 8, 0, 0, 0, time.UTC)
	if !next.Equal(want) {
		t.Fatalf("daily 09:00 Africa/Lagos = %v, want %v", next, want)
	}
}
