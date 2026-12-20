package notify

import (
	"net/mail"
	"net/url"
	"strings"
)

// ValidateTarget checks a notification endpoint target and returns the trimmed value.
func ValidateTarget(kind, target string) (string, string) {
	target = strings.TrimSpace(target)
	switch kind {
	case "webhook":
		u, err := url.Parse(target)
		if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil {
			return "", "webhook target must be an absolute https URL"
		}
	case "email":
		addr, err := mail.ParseAddress(target)
		if err != nil || addr.Address != target {
			return "", "email target must be a valid email address"
		}
	default:
		return "", "kind must be webhook or email"
	}
	return target, ""
}
