package nutrition

import "testing"

func TestVitCPairingsMatchFruitsTable(t *testing.T) {
	if WomenVitCRdaMg != 65 {
		t.Fatalf("women vit C RDA = %d, want 65", WomenVitCRdaMg)
	}
	want := [][2]int{{107, 165}, {76, 116}, {65, 99}, {43, 66}}
	for i, p := range VitCPairings {
		mg, pct := VitCPairingMg(p)
		if mg != want[i][0] || pct != want[i][1] {
			t.Errorf("%s %gg = %dmg %d%%, want %dmg %d%%",
				p.Food, p.Grams, mg, pct, want[i][0], want[i][1])
		}
		found := false
		for _, f := range Fruits {
			if f.VitC100Mg == p.VitCPer100Mg {
				found = true
			}
		}
		if !found {
			t.Errorf("%s vitC/100g %v not in fruits table", p.Food, p.VitCPer100Mg)
		}
	}
}

func TestVitCNudgeKind(t *testing.T) {
	cases := map[string]string{
		"masoor dal tadka + jeera rice":    "pair",
		"hurali saaru + ragi mudde":        "pair",
		"dal + onion-tomato salad":         "pair",
		"rajma-chawal + lemon-onion salad": "paired",
		"sprouted matki usal + guava":      "paired",
		"banana + milk":                    "",
		"vegetable dalia with peas":        "",
		"grilled chicken + salad":          "",
		"gongura pappu + rice":             "pair",
		"roasted chana + amla":             "paired",
	}
	for text, want := range cases {
		if got := VitCNudgeKind(text); got != want {
			t.Errorf("VitCNudgeKind(%q) = %q, want %q", text, got, want)
		}
	}
}
