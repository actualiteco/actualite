package domain

import (
	"errors"
	"testing"
)

func TestValidateUsername(t *testing.T) {
	tests := []struct {
		name     string
		username string
		wantErr  bool
	}{
		{name: "valid", username: "john_doe"},
		{name: "valid with digits", username: "user123"},
		{name: "too short", username: "abc", wantErr: true},
		{name: "too long", username: "abcdefghijklmnop", wantErr: true},
		{name: "contains disallowed char", username: "john-doe", wantErr: true},
		{name: "contains space", username: "john doe", wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := ValidateUsername(tt.username)

			if tt.wantErr {
				if !errors.Is(err, ErrValidation) {
					t.Fatalf("ValidateUsername(%q) error = %v, want wrapped %v", tt.username, err, ErrValidation)
				}
				return
			}
			if err != nil {
				t.Fatalf("ValidateUsername(%q) unexpected error: %v", tt.username, err)
			}
		})
	}
}

func TestUserUpdateDisplayName(t *testing.T) {
	u := User{}

	if err := u.UpdateDisplayName("Jane Doe"); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if u.DisplayName != "Jane Doe" {
		t.Errorf("DisplayName = %q, want %q", u.DisplayName, "Jane Doe")
	}

	if err := u.UpdateDisplayName(""); !errors.Is(err, ErrValidation) {
		t.Fatalf("empty display name error = %v, want wrapped %v", err, ErrValidation)
	}
}
