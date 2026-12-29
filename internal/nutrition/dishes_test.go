package nutrition

import (
	"strings"
	"testing"
)

// v0.4: authentic regional dish library — variety, native names, diet safety.
func TestDishLibraryCoverage(t *testing.T) {
	if len(DishesByRegion) != 15 {
		t.Fatalf("regions = %d, want 15", len(DishesByRegion))
	}
	total := 0
	for rid, slots := range DishesByRegion {
		for _, slot := range []string{"breakfast", "lunch", "snack", "dinner"} {
			ds := slots[slot]
			if len(ds) < 7 {
				t.Errorf("%s/%s: %d dishes, want >=7", rid, slot, len(ds))
			}
			seen := map[string]bool{}
			veg, vegan := 0, 0
			for _, d := range ds {
				total++
				if d.Name == "" || d.Native == "" || d.Ingredients == "" || d.How == "" || d.Nutrients == "" {
					t.Errorf("%s/%s: incomplete dish %+v", rid, slot, d)
				}
				if seen[d.Name] {
					t.Errorf("%s/%s: duplicate dish %q", rid, slot, d.Name)
				}
				seen[d.Name] = true
				if !strings.ContainsAny(d.Tags, "en") {
					veg++
				}
				if strings.Contains(d.Tags, "v") && !strings.ContainsAny(d.Tags, "Den") {
					vegan++
				}
			}
			if veg < 7 || vegan < 7 {
				t.Errorf("%s/%s: veg pool %d, vegan pool %d, want both >=7", rid, slot, veg, vegan)
			}
		}
	}
	if total < 450 {
		t.Errorf("total dishes = %d, want >=450", total)
	}
}

func TestWeekChartNeverRepeatsDish(t *testing.T) {
	for _, diet := range []Diet{Vegetarian, Vegan, Eggetarian, NonVegetarian} {
		for _, state := range []string{"Bihar", "Karnataka", "Kerala", "Assam", "Rajasthan", "West Bengal", "Gujarat", "Tamil Nadu"} {
			p, err := Build(Input{AgeYears: 28, HeightCm: 162, CurrentWeightKg: 68, GoalWeightKg: 60,
				Activity: Light, CycleDay: 24, CycleLengthDays: 28, Diet: diet, State: state})
			if err != nil {
				t.Fatal(err)
			}
			for slot := 0; slot < 4; slot++ {
				seen := map[string]bool{}
				for _, day := range p.WeekPlan {
					m := day.Meals[slot]
					if m.Dish == nil || m.Dish.Native == "" {
						t.Fatalf("%s/%s slot %d: meal without authentic dish", diet, state, slot)
					}
					if seen[m.Dish.Name] {
						t.Errorf("%s/%s slot %d: dish %q repeats in 7-day chart", diet, state, slot, m.Dish.Name)
					}
					seen[m.Dish.Name] = true
				}
			}
		}
	}
}
