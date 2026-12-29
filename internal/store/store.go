// Package store persists anonymous plans. Postgres when DATABASE_URL is
// set, otherwise an in-memory ring so the app runs with zero setup.
package store

import (
	"context"
	"encoding/json"
	"sync"
	"time"

	"github.com/SamantaRaichand1/cyclefuel/internal/nutrition"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Record struct {
	ID        int64           `json:"id"`
	CreatedAt time.Time       `json:"created_at"`
	Input     nutrition.Input `json:"input"`
	Plan      nutrition.Plan  `json:"plan"`
	CoachNote string          `json:"coach_note,omitempty"`
	Source    string          `json:"source"` // "ai" or "rules"
}

type Store interface {
	Save(ctx context.Context, r Record) (Record, error)
	Recent(ctx context.Context, limit int) ([]Record, error)
	Close()
}

// --- in-memory ---

type Memory struct {
	mu   sync.Mutex
	rows []Record
	next int64
}

func NewMemory() *Memory { return &Memory{next: 1} }

func (m *Memory) Save(_ context.Context, r Record) (Record, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	r.ID = m.next
	m.next++
	r.CreatedAt = time.Now().UTC()
	m.rows = append([]Record{r}, m.rows...)
	if len(m.rows) > 200 {
		m.rows = m.rows[:200]
	}
	return r, nil
}

func (m *Memory) Recent(_ context.Context, limit int) ([]Record, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if limit > len(m.rows) {
		limit = len(m.rows)
	}
	out := make([]Record, limit)
	copy(out, m.rows[:limit])
	return out, nil
}

func (m *Memory) Close() {}

// --- Postgres ---

type Postgres struct{ pool *pgxpool.Pool }

func NewPostgres(ctx context.Context, url string) (*Postgres, error) {
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		return nil, err
	}
	_, err = pool.Exec(ctx, `CREATE TABLE IF NOT EXISTS plans (
		id BIGSERIAL PRIMARY KEY,
		created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
		input JSONB NOT NULL,
		plan JSONB NOT NULL,
		coach_note TEXT NOT NULL DEFAULT '',
		source TEXT NOT NULL DEFAULT 'rules'
	)`)
	if err != nil {
		pool.Close()
		return nil, err
	}
	return &Postgres{pool}, nil
}

func (p *Postgres) Save(ctx context.Context, r Record) (Record, error) {
	in, _ := json.Marshal(r.Input)
	pl, _ := json.Marshal(r.Plan)
	err := p.pool.QueryRow(ctx,
		`INSERT INTO plans(input, plan, coach_note, source) VALUES($1,$2,$3,$4) RETURNING id, created_at`,
		in, pl, r.CoachNote, r.Source).Scan(&r.ID, &r.CreatedAt)
	return r, err
}

func (p *Postgres) Recent(ctx context.Context, limit int) ([]Record, error) {
	rows, err := p.pool.Query(ctx,
		`SELECT id, created_at, input, plan, coach_note, source FROM plans ORDER BY id DESC LIMIT $1`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Record
	for rows.Next() {
		var r Record
		var in, pl []byte
		if err := rows.Scan(&r.ID, &r.CreatedAt, &in, &pl, &r.CoachNote, &r.Source); err != nil {
			return nil, err
		}
		_ = json.Unmarshal(in, &r.Input)
		_ = json.Unmarshal(pl, &r.Plan)
		out = append(out, r)
	}
	return out, rows.Err()
}

func (p *Postgres) Close() { p.pool.Close() }
