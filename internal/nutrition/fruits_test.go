package nutrition

import "testing"

func TestFruitsHonestly(t *testing.T) {
	if len(Fruits) != 8 {
		t.Fatalf("want 8 fruits, got %d", len(Fruits))
	}
	byName := map[string]Fruit{}
	maxVitC, maxFibre := 0.0, 0.0
	for _, f := range Fruits {
		byName[f.Name] = f
		if f.Kcal100Raw > 105 {
			t.Errorf("%s kcal %.0f too high for fresh fruit", f.Name, f.Kcal100Raw)
		}
		if f.VitC100Mg > maxVitC {
			maxVitC = f.VitC100Mg
		}
		if f.Fibre100 > maxFibre {
			maxFibre = f.Fibre100
		}
	}
	if maxVitC != 252 || byName["Guava (amrood)"].VitC100Mg != 214 {
		t.Errorf("amla should lead vitamin C at 252, guava 214; got %.0f", maxVitC)
	}
	if maxFibre != 9.6 {
		t.Errorf("chikoo should lead fibre at 9.6, got %.1f", maxFibre)
	}
	if byName["Pomegranate (anar)"].Iron100Mg != 0.31 {
		t.Errorf("pomegranate iron myth guard: want 0.31mg")
	}
	kcal, vitC, pct, _, _ := FruitPortion(byName["Papaya (ripe)"], 150)
	if kcal != 36 || vitC != 65 || pct != 99 {
		t.Errorf("150g papaya: kcal %d vitC %d pct %d, want 36/65/99", kcal, vitC, pct)
	}
	if FruitMyPlateDayG != 100 || WomenVitCRdaMg != 65 || DatesKcal100 != 320 {
		t.Errorf("My Plate / RDA / dried constants changed")
	}
}
