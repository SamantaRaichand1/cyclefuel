package nutrition

import "testing"

// Day 2 (2026-12-31): IFCT 2017 raw pulses, raw ≠ cooked, katori math.
func TestPulses(t *testing.T) {
	if len(Pulses) != 8 {
		t.Fatalf("want 8 pulses, got %d", len(Pulses))
	}
	var masoor, kulthi Pulse
	maxIron, maxProtein := 0.0, 0.0
	for _, p := range Pulses {
		if p.CookedKcal100 > 0 && p.CookedKcal100 >= p.Kcal100Raw/2 {
			t.Errorf("%s cooked %.0f too close to raw %.0f", p.Name, p.CookedKcal100, p.Kcal100Raw)
		}
		if p.Iron100Mg > maxIron {
			maxIron = p.Iron100Mg
		}
		if p.Protein100 > maxProtein {
			maxProtein = p.Protein100
		}
		switch p.Name {
		case "Masoor dal":
			masoor = p
		case "Horse gram (kulthi)":
			kulthi = p
		}
	}
	if kulthi.Iron100Mg != maxIron || kulthi.Calcium100Mg != 269 {
		t.Errorf("kulthi should lead iron/calcium: %+v", kulthi)
	}
	if maxProtein != 35.6 {
		t.Errorf("soya protein leader 35.6, got %v", maxProtein)
	}
	kcal, _, _, protein, _, iron := PulsePortion(masoor, PulseKatoriDryG)
	if kcal != 97 || protein != 7.3 || iron != 2.1 {
		t.Errorf("30g masoor = %d kcal %.1fg protein %.1fmg iron, want 97/7.3/2.1", kcal, protein, iron)
	}
	if PulseMyPlateDayRaw != 85 || WomenIronRDAMg != 29 || IronGreens100Raw <= IronPulses100Raw {
		t.Error("My Plate / iron constants wrong")
	}
}
