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
