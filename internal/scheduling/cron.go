package scheduling

import (
	"fmt"
	"strconv"
	"strings"
	"time"
)

// Cron is a parsed 5-field cron expression: minute hour day-of-month month day-of-week.
type Cron struct {
	minute  [60]bool
	hour    [24]bool
	dom     [32]bool
	month   [13]bool
	dow     [7]bool
	domStar bool
	dowStar bool
}

var monthNames = map[string]int{
	"JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6,
	"JUL": 7, "AUG": 8, "SEP": 9, "OCT": 10, "NOV": 11, "DEC": 12,
}

var dowNames = map[string]int{
	"SUN": 0, "MON": 1, "TUE": 2, "WED": 3, "THU": 4, "FRI": 5, "SAT": 6,
}

func Parse(expr string) (*Cron, error) {
	fields := strings.Fields(strings.TrimSpace(expr))
	if len(fields) != 5 {
		return nil, fmt.Errorf("cron expression needs 5 fields, got %d", len(fields))
	}
	c := &Cron{}
	if err := parseField(fields[0], 0, 59, nil, c.minute[:]); err != nil {
		return nil, fmt.Errorf("minute: %w", err)
	}
	if err := parseField(fields[1], 0, 23, nil, c.hour[:]); err != nil {
		return nil, fmt.Errorf("hour: %w", err)
	}
	if err := parseField(fields[2], 1, 31, nil, c.dom[:]); err != nil {
		return nil, fmt.Errorf("day of month: %w", err)
	}
	if err := parseField(fields[3], 1, 12, monthNames, c.month[:]); err != nil {
		return nil, fmt.Errorf("month: %w", err)
	}
	dow := make([]bool, 8)
	if err := parseField(fields[4], 0, 7, dowNames, dow); err != nil {
		return nil, fmt.Errorf("day of week: %w", err)
	}
	for i := 0; i < 7; i++ {
		c.dow[i] = dow[i]
	}
	if dow[7] {
		c.dow[0] = true
	}
	c.domStar = fields[2] == "*"
	c.dowStar = fields[4] == "*"
	return c, nil
}

func parseField(field string, min, max int, names map[string]int, out []bool) error {
	for _, part := range strings.Split(field, ",") {
		part = strings.TrimSpace(part)
		if part == "" {
			return fmt.Errorf("empty value")
		}
		step := 1
		rangePart := part
		if strings.Contains(part, "/") {
			pieces := strings.Split(part, "/")
			if len(pieces) != 2 {
				return fmt.Errorf("invalid step %q", part)
			}
			rangePart = pieces[0]
			n, err := strconv.Atoi(pieces[1])
			if err != nil || n <= 0 {
				return fmt.Errorf("invalid step %q", pieces[1])
			}
			step = n
		}
		start, end := min, max
		if rangePart != "*" {
			if strings.Contains(rangePart, "-") {
				bounds := strings.Split(rangePart, "-")
				if len(bounds) != 2 {
					return fmt.Errorf("invalid range %q", rangePart)
				}
				a, err := parseValue(bounds[0], names)
				if err != nil {
					return err
				}
				b, err := parseValue(bounds[1], names)
				if err != nil {
					return err
				}
				if a < min || b > max || a > b {
					return fmt.Errorf("range %q out of bounds", rangePart)
				}
				start, end = a, b
			} else {
				v, err := parseValue(rangePart, names)
				if err != nil {
					return err
				}
				if v < min || v > max {
					return fmt.Errorf("value %d out of bounds", v)
				}
				start, end = v, v
				if strings.Contains(part, "/") {
					end = max
				}
			}
		}
		for v := start; v <= end; v += step {
			if v >= 0 && v < len(out) {
				out[v] = true
			}
		}
	}
	return nil
}

func parseValue(s string, names map[string]int) (int, error) {
	if names != nil {
		if v, ok := names[strings.ToUpper(s)]; ok {
			return v, nil
		}
	}
	v, err := strconv.Atoi(s)
	if err != nil {
		return 0, fmt.Errorf("invalid value %q", s)
	}
	return v, nil
}

// Next returns the first matching instant strictly after the given time.
// Iterating absolute minutes keeps progress monotonic across DST changes:
// spring-forward gaps are skipped and repeated fall-back minutes are distinct.
func (c *Cron) Next(after time.Time, loc *time.Location) time.Time {
	t := after.Truncate(time.Minute).Add(time.Minute)
	limit := t.AddDate(5, 0, 0)
	for !t.After(limit) {
		local := t.In(loc)
		if c.month[int(local.Month())] && c.dayMatches(local) && c.hour[local.Hour()] && c.minute[local.Minute()] {
			return t
		}
		t = t.Add(time.Minute)
	}
	return time.Time{}
}

func (c *Cron) dayMatches(t time.Time) bool {
	domMatch := c.dom[t.Day()]
	dowMatch := c.dow[int(t.Weekday())]
	if c.domStar && c.dowStar {
		return true
	}
	if c.domStar {
		return dowMatch
	}
	if c.dowStar {
		return domMatch
	}
	return domMatch || dowMatch
}

// Validate checks the expression, IANA timezone and that an occurrence exists.
func Validate(expr, timezone string) error {
	c, err := Parse(expr)
	if err != nil {
		return err
	}
	loc, err := time.LoadLocation(timezone)
	if err != nil {
		return fmt.Errorf("invalid timezone %q", timezone)
	}
	if c.Next(time.Now().UTC(), loc).IsZero() {
		return fmt.Errorf("cron expression has no upcoming occurrences")
	}
	return nil
}

// NextRun validates and returns the next occurrence after the given instant in UTC.
func NextRun(after time.Time, expr, timezone string) (time.Time, error) {
	c, err := Parse(expr)
	if err != nil {
		return time.Time{}, err
	}
	loc, err := time.LoadLocation(timezone)
	if err != nil {
		return time.Time{}, fmt.Errorf("invalid timezone %q", timezone)
	}
	next := c.Next(after, loc)
	if next.IsZero() {
		return time.Time{}, fmt.Errorf("no occurrence found within five years")
	}
	return next.UTC(), nil
}
