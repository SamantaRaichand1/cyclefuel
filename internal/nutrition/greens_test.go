package nutrition

import "testing"

func TestGreensHonestly(t *testing.T) {
	if len(Greens) != 8 {
		t.Fatalf("want 8 greens, got %d", len(Greens))
	}
	byName := map[string]Green{}
	maxIron, maxCalcium := 0.0, 0.0
	for _, g := range Greens {
		byName[g.Name] = g
		if g.Kcal100Raw >= 100 {
			t.Errorf("%s kcal %.0f too high for fresh leaves", g.Name, g.Kcal100Raw)
		}
		if g.Iron100Mg > maxIron {
			maxIron = g.Iron100Mg
		}
		if g.Calcium100Mg > maxCalcium {
			maxCalcium = g.Calcium100Mg
		}
	}
	if maxIron != byName["Gongura leaves"].Iron100Mg || maxIron != 7.65 {
		t.Errorf("gongura should lead iron at 7.65, got %.2f", maxIron)
	}
	if maxCalcium != 901 {
		t.Errorf("agathi should lead calcium at 901, got %.0f", maxCalcium)
	}
	_, _, folate, _, _, iron := GreenPortion(byName["Methi (fenugreek leaves)"], 100)
	if iron != 5.7 || folate != 75 {
		t.Errorf("100g methi: iron %.1f folate %d, want 5.7/75", iron, folate)
	}
	if GreenMyPlateDayRawG != 100 || VegetablesDayG != 400 {
		t.Errorf("My Plate greens/vegetables changed")
	}
}

func TestBunchToKatori(t *testing.T) {
	raw, low, high, typical, pct := BunchToKatori(100)
	if raw != 100 || low != 0.5 || high != 1 || typical != 0.75 || pct != 100 {
		t.Errorf("100g bunch: raw %.0f low %.2f high %.2f typical %.2f pct %d, want 100/0.5/1/0.75/100",
			raw, low, high, typical, pct)
	}
	if _, low, high, _, pct := BunchToKatori(200); low != 1 || high != 2 || pct != 200 {
		t.Errorf("200g bunch: low %.2f high %.2f pct %d, want 1/2/200", low, high, pct)
	}
	if raw, _, _, _, _ := BunchToKatori(999); raw != BunchSliderMaxRawG {
		t.Errorf("slider should clamp to %dg, got %.0f", BunchSliderMaxRawG, raw)
	}
	if KatoriMl != 200 {
		t.Errorf("katori standard changed: %dml", KatoriMl)
	}
}
