package httpapi

import (
	"context"
	"embed"
	"encoding/json"
	"io/fs"
	"log"
	"net/http"
	"time"

	"github.com/SamantaRaichand1/cyclefuel/internal/ai"
	"github.com/SamantaRaichand1/cyclefuel/internal/nutrition"
	"github.com/SamantaRaichand1/cyclefuel/internal/store"
)

//go:embed static
var staticFS embed.FS

type Server struct {
	Store store.Store
	Coach *ai.Coach // may be nil -> rule-based notes
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{"status": "ok", "ai_configured": s.Coach != nil})
	})
	mux.HandleFunc("GET /api/regions", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, 200, map[string]any{
			"states":  nutrition.AllStates(),
			"regions": nutrition.Regions(),
		})
	})
	mux.HandleFunc("POST /api/plan", s.plan)
	mux.HandleFunc("GET /api/plans", s.recent)
	sub, _ := fs.Sub(staticFS, "static")
	mux.Handle("/", http.FileServer(http.FS(sub)))
	return mux
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

func (s *Server) plan(w http.ResponseWriter, r *http.Request) {
	var in nutrition.Input
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 64<<10))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		writeJSON(w, 400, map[string]string{"error": "invalid JSON: " + err.Error()})
		return
	}
	p, err := nutrition.Build(in)
	if err != nil {
		writeJSON(w, 422, map[string]string{"error": err.Error()})
		return
	}
	note, source := ruleNote(p), "rules"
	if s.Coach != nil {
		ctx, cancel := context.WithTimeout(r.Context(), 25*time.Second)
		defer cancel()
		if n, err := s.Coach.Personalise(ctx, in, p); err == nil {
			note, source = n, "ai"
		} else {
			log.Printf("ai personalise failed, using rules: %v", err)
		}
	}
	rec, err := s.Store.Save(r.Context(), store.Record{Input: in, Plan: p, CoachNote: note, Source: source})
	if err != nil {
		log.Printf("save plan: %v", err)
		rec = store.Record{Input: in, Plan: p, CoachNote: note, Source: source}
	}
	writeJSON(w, 200, rec)
}

func (s *Server) recent(w http.ResponseWriter, r *http.Request) {
	rows, err := s.Store.Recent(r.Context(), 20)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": "could not load plans"})
		return
	}
	if rows == nil {
		rows = []store.Record{}
	}
	writeJSON(w, 200, rows)
}

func ruleNote(p nutrition.Plan) string {
	return p.Guide.Headline + ". " + p.Guide.WhatIsHappening +
		" Today: " + itoa(p.NourishingCalories) + " kcal of nourishing food plus " +
		itoa(p.TreatCalories) + " kcal of guilt-free treats you actually enjoy — planned, not earned, not punished. " +
		p.Guide.HungerTip
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	neg := n < 0
	if neg {
		n = -n
	}
	var b [12]byte
	i := len(b)
	for n > 0 {
		i--
		b[i] = byte('0' + n%10)
		n /= 10
	}
	if neg {
		i--
		b[i] = '-'
	}
	return string(b[i:])
}
