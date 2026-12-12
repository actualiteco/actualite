package domain

import (
	"errors"
	"testing"
)

func TestNewTag(t *testing.T) {
	tests := []struct {
		name    string
		input   string
		want    Tag
		wantErr bool
	}{
		{name: "valid tag", input: "golang", want: "golang"},
		{name: "strips leading hash", input: "#GoLang", want: "golang"},
		{name: "lowercases", input: "HeLLo", want: "hello"},
		{name: "mixed letters and digits", input: "go2025", want: "go2025"},
		{name: "empty", input: "", wantErr: true},
		{name: "too short", input: "a", wantErr: true},
		{name: "too long", input: string(make([]rune, MaxTagLength+1)), wantErr: true},
		{name: "numeric only", input: "12345", wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := NewTag(tt.input)

			if tt.wantErr {
				if err == nil {
					t.Fatalf("NewTag(%q) expected error, got nil", tt.input)
				}
				if !errors.Is(err, ErrValidation) {
					t.Fatalf("NewTag(%q) error = %v, want wrapped %v", tt.input, err, ErrValidation)
				}
				return
			}

			if err != nil {
				t.Fatalf("NewTag(%q) unexpected error: %v", tt.input, err)
			}
			if got != tt.want {
				t.Fatalf("NewTag(%q) = %q, want %q", tt.input, got, tt.want)
			}
		})
	}
}

func TestExtractTags(t *testing.T) {
	tests := []struct {
		name  string
		input string
		want  []Tag
	}{
		{name: "no tags", input: "just a regular post", want: nil},
		{name: "single tag", input: "hello #world", want: []Tag{"world"}},
		{name: "multiple tags", input: "#Go and #rust are great", want: []Tag{"go", "rust"}},
		{name: "duplicates removed case-insensitive", input: "#Go #go #GO", want: []Tag{"go"}},
		{name: "tags inside urls ignored", input: "link https://example.com/#anchor #real", want: []Tag{"real"}},
		{name: "ignores middle of word", input: "abc#def #valid", want: []Tag{"valid"}},
		{name: "skips too short tags", input: "#a #ok", want: []Tag{"ok"}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := ExtractTags(tt.input)

			if len(got) != len(tt.want) {
				t.Fatalf("ExtractTags(%q) = %v, want %v", tt.input, got, tt.want)
			}
			for i := range tt.want {
				if got[i] != tt.want[i] {
					t.Fatalf("ExtractTags(%q)[%d] = %q, want %q", tt.input, i, got[i], tt.want[i])
				}
			}
		})
	}
}
