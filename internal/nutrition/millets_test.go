package nutrition

import "testing"

func TestMilletsHonestly(t *testing.T) {
	if len(Millets) != 5 {
		t.Fatalf("want 5 millets, got %d", len(Millets))
	}
	for _, m := range Millets {
		if CookedMilletKcal100 == int(m.Kcal100Raw) {
			t.Fatalf("%s raw=cooked per 100g", m.Name)
		}
	}
	ragi := Millets[0]
	kcal, calcium, _, _, _ := MilletPortion(ragi, 40)
	if kcal != 128 || calcium != 146 {
		t.Fatalf("40g ragi = %d kcal %dmg calcium, want 128/146", kcal, calcium)
	}
	kcal, calcium, _, _, _ = MilletPortion(ragi, 30)
	if kcal != 96 || calcium != 109 {
		t.Fatalf("30g ragi = %d kcal %dmg calcium, want 96/109", kcal, calcium)
	}
	if VegGreensG+VegOtherG+VegRootsG != 400 {
		t.Fatal("vegetable split must sum to 400g")
	}
	if OilGuidanceG(1510) != 20 || OilGuidanceG(2000) != 27 || OilGuidanceG(2720) != 27 {
		t.Fatal("oil guidance 20g sedentary / 27g at 2000 kcal capped")
	}
}
