package domain

import (
	"errors"
	"testing"
)

func TestNewPagination(t *testing.T) {
	page := func(v uint64) *uint64 { return &v }

	tests := []struct {
		name         string
		page         *uint64
		pageSize     *uint64
		wantPage     uint64
		wantPageSize uint64
	}{
		{name: "defaults when nil", wantPage: DefaultPage, wantPageSize: DefaultPageSize},
		{name: "explicit values", page: page(3), pageSize: page(10), wantPage: 3, wantPageSize: 10},
		{name: "page size clamped to max", page: page(1), pageSize: page(MaxPageSize + 15), wantPage: 1, wantPageSize: MaxPageSize},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := NewPagination(tt.page, tt.pageSize)

			if got.Page != tt.wantPage {
				t.Errorf("Page = %d, want %d", got.Page, tt.wantPage)
			}
			if got.PageSize != tt.wantPageSize {
				t.Errorf("PageSize = %d, want %d", got.PageSize, tt.wantPageSize)
			}
			if got.Total != 0 || got.TotalPages != 0 {
				t.Errorf("Total/TotalPages = %d/%d, want 0/0", got.Total, got.TotalPages)
			}
		})
	}
}

func TestPaginationGetOffsetLimit(t *testing.T) {
	t.Run("valid pagination", func(t *testing.T) {
		p := Pagination{Page: 3, PageSize: 10}

		offset, limit, err := p.GetOffsetLimit()
		if err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if offset != 20 {
			t.Errorf("offset = %d, want 20", offset)
		}
		if limit != 10 {
			t.Errorf("limit = %d, want 10", limit)
		}
	})

	t.Run("zero page is invalid", func(t *testing.T) {
		p := Pagination{Page: 0, PageSize: 10}

		if _, _, err := p.GetOffsetLimit(); !errors.Is(err, ErrValidation) {
			t.Fatalf("error = %v, want wrapped %v", err, ErrValidation)
		}
	})
}

func TestPaginationParseCount(t *testing.T) {
	t.Run("rounds up total pages", func(t *testing.T) {
		p := Pagination{PageSize: 10}
		p.ParseCount(25)

		if p.Total != 25 {
			t.Errorf("Total = %d, want 25", p.Total)
		}
		if p.TotalPages != 3 {
			t.Errorf("TotalPages = %d, want 3", p.TotalPages)
		}
	})

	t.Run("zero page size", func(t *testing.T) {
		p := Pagination{PageSize: 0}
		p.ParseCount(25)

		if p.TotalPages != 0 {
			t.Errorf("TotalPages = %d, want 0", p.TotalPages)
		}
	})
}
