package nutrition

import (
	"strings"
	"testing"
)

func TestWeekPlanVarietyAndNutrients(t *testing.T) {
	p, err := Build(Input{AgeYears: 28, HeightCm: 162, CurrentWeightKg: 68, GoalWeightKg: 60,
		Activity: Light, CycleDay: 24, CycleLengthDays: 28, Diet: Vegetarian, State: "Karnataka", PCOS: true})
	if err != nil {
		t.Fatal(err)
	}
	if len(p.WeekPlan) != 7 {
		t.Fatalf("week days = %d", len(p.WeekPlan))
	}
	breakfasts := map[string]bool{}
	for _, d := range p.WeekPlan {
		if len(d.Meals) != 4 || d.Fruit == "" || d.NutrientFocus == "" {
			t.Fatalf("incomplete day %+v", d)
		}
		breakfasts[d.Meals[0].Items[0]] = true
		for _, m := range d.Meals {
			if len(m.Nutrients) == 0 || m.CarbsG == 0 {
				t.Fatalf("meal missing nutrients/carbs: %+v", m)
			}
		}
	}
	if len(breakfasts) < 4 {
		t.Fatalf("breakfast variety = %d, want >=4", len(breakfasts))
	}
	if p.PCOSGuide == nil || !strings.Contains(p.PCOSGuide.Myths[0], "dairy") {
		t.Fatal("PCOS guide missing/myth note missing")
	}
	joined := ""
	for _, n := range p.NutrientGuide {
		joined += n.Name + " " + strings.Join(n.FoodSources, " ") + "\n"
	}
	for _, want := range []string{"retinol", "niacinamide", "Omega-3", "Vitamin B12", "folate", "Magnesium"} {
		if !strings.Contains(joined, want) {
			t.Errorf("nutrient guide missing %s", want)
		}
	}
}

func TestEveryRegionExhaustiveFoods(t *testing.T) {
	for _, r := range Regions() {
		if len(r.Fruits) < 5 || len(r.Vegetables) < 6 || len(r.Greens) < 3 ||
			len(r.Pulses) < 4 || len(r.Grains) < 3 || len(r.NutsSeeds) < 2 || len(r.Fermented) < 2 {
			t.Errorf("%s food library too thin", r.ID)
		}
		if len(r.Breakfast) < 4 || len(r.Lunch) < 4 || len(r.Snack) < 4 || len(r.Dinner) < 4 {
			t.Errorf("%s dishes per slot <4", r.ID)
		}
	}
}
