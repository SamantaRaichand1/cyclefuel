package httpapi

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/SamantaRaichand1/cyclefuel/internal/store"
)

func TestPlanEndpointRulesFallback(t *testing.T) {
	s := &Server{Store: store.NewMemory()} // no AI coach -> rules
	body := []byte(`{"age_years":28,"height_cm":162,"current_weight_kg":68,"goal_weight_kg":60,"activity":"light","cycle_day":24,"cycle_length":28,"diet":"vegetarian","cravings":["chocolate"]}`)
	req := httptest.NewRequest(http.MethodPost, "/api/plan", bytes.NewReader(body))
	rec := httptest.NewRecorder()
	s.Handler().ServeHTTP(rec, req)
	if rec.Code != 200 {
		t.Fatalf("status %d: %s", rec.Code, rec.Body.String())
	}
	var out store.Record
	if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
		t.Fatal(err)
	}
	if out.Source != "rules" || out.Plan.TreatCalories <= 0 || out.CoachNote == "" {
		t.Errorf("unexpected record: %+v", out)
	}
}

func TestPlanEndpointRejectsBadInput(t *testing.T) {
	s := &Server{Store: store.NewMemory()}
	req := httptest.NewRequest(http.MethodPost, "/api/plan", bytes.NewReader([]byte(`{"age_years":12}`)))
	rec := httptest.NewRecorder()
	s.Handler().ServeHTTP(rec, req)
	if rec.Code != 422 {
		t.Fatalf("want 422 got %d", rec.Code)
	}
}
