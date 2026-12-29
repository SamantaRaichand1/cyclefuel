package nutrition

import "testing"

// Rebuild/shuffle, per-meal swap and remembered dislikes (v0.5.1).
// Dish selection was deterministic, so identical inputs always served
// identical meals; Variant/MealSwaps/DislikedDishes are the explicit
// escape hatch, at unchanged calories and protein.
func rebuildBase() Input {
	in := base()
	in.State = "Karnataka"
	in.Cravings = []string{"samosa"}
	return in
}

func dishNames(p Plan) []string {
	names := make([]string, len(p.Meals))
	for i, m := range p.Meals {
		names[i] = m.Dish.Name
	}
	return names
}

func assertSameNumbers(t *testing.T, a, b Plan) {
	t.Helper()
	if a.TargetCalories != b.TargetCalories || a.NourishingCalories != b.NourishingCalories ||
		a.TreatCalories != b.TreatCalories || a.Macros != b.Macros {
		t.Errorf("numbers changed: %+v/%+v vs %+v/%+v",
			a.TargetCalories, a.Macros, b.TargetCalories, b.Macros)
	}
	for i := range a.Meals {
		if a.Meals[i].Calories != b.Meals[i].Calories || a.Meals[i].ProteinG != b.Meals[i].ProteinG {
			t.Errorf("meal %d kcal/protein changed: %d/%d vs %d/%d", i,
				a.Meals[i].Calories, a.Meals[i].ProteinG, b.Meals[i].Calories, b.Meals[i].ProteinG)
		}
	}
}

func assertWeekNoRepeats(t *testing.T, p Plan) {
	t.Helper()
	for slot := 0; slot < 4; slot++ {
		seen := map[string]bool{}
		for _, day := range p.WeekPlan {
			name := day.Meals[slot].Dish.Name
			if seen[name] {
				t.Errorf("slot %d dish %q repeats in week", slot, name)
			}
			seen[name] = true
		}
	}
}

func TestRebuildShuffleChangesEveryMealSameNumbers(t *testing.T) {
	orig, err := Build(rebuildBase())
	if err != nil {
		t.Fatal(err)
	}
	// Deterministic baseline: same input, same meals (the reported bug).
	again, _ := Build(rebuildBase())
	for i := range orig.Meals {
		if dishNames(orig)[i] != dishNames(again)[i] {
			t.Fatal("baseline plan should be deterministic")
		}
	}
	prev := orig
	for variant := 1; variant <= 3; variant++ {
		in := rebuildBase()
		in.Variant = variant
		p, err := Build(in)
		if err != nil {
			t.Fatal(err)
		}
		assertSameNumbers(t, orig, p)
		assertWeekNoRepeats(t, p)
		for i := range p.Meals {
			if dishNames(p)[i] == dishNames(prev)[i] {
				t.Errorf("variant %d meal %d unchanged: %q", variant, i, dishNames(p)[i])
			}
		}
		if p.Variant != variant {
			t.Errorf("plan variant = %d, want %d", p.Variant, variant)
		}
		prev = p
	}
}

func TestSwapOneMealKeepsWeekUnique(t *testing.T) {
	orig, _ := Build(rebuildBase())
	for slotIdx, slot := range mealSlots {
		in := rebuildBase()
		in.MealSwaps = map[string]int{"0:" + slot: 1}
		p, err := Build(in)
		if err != nil {
			t.Fatal(err)
		}
		assertSameNumbers(t, orig, p)
		assertWeekNoRepeats(t, p)
		if dishNames(p)[slotIdx] == dishNames(orig)[slotIdx] {
			t.Errorf("swap %s did not change meal: %q", slot, dishNames(p)[slotIdx])
		}
		for i := range p.Meals {
			if i != slotIdx && dishNames(p)[i] != dishNames(orig)[i] {
				t.Errorf("swap %s also changed meal %d", slot, i)
			}
		}
		// Swapping again must change it again, not bounce back to the same dish.
		in.MealSwaps["0:"+slot] = 2
		p2, _ := Build(in)
		assertWeekNoRepeats(t, p2)
		if dishNames(p2)[slotIdx] == dishNames(p)[slotIdx] {
			t.Errorf("second swap %s returned same dish %q", slot, dishNames(p2)[slotIdx])
		}
	}
	// A mid-week swap works too, and today stays day 1 of the chart.
	in := rebuildBase()
	in.MealSwaps = map[string]int{"3:lunch": 1}
	p, _ := Build(in)
	assertWeekNoRepeats(t, p)
	if p.WeekPlan[3].Meals[1].Dish.Name == orig.WeekPlan[3].Meals[1].Dish.Name {
		t.Error("mid-week lunch swap did not change dish")
	}
	for i := range p.Meals {
		if p.Meals[i].Dish.Name != p.WeekPlan[0].Meals[i].Dish.Name {
			t.Error("today must equal day 1 of week chart")
		}
	}
}

func TestDislikedDishesNeverServed(t *testing.T) {
	orig, _ := Build(rebuildBase())
	disliked := dishNames(orig) // dislike everything served today
	in := rebuildBase()
	in.DislikedDishes = disliked
	p, err := Build(in)
	if err != nil {
		t.Fatal(err)
	}
	assertSameNumbers(t, orig, p)
	banned := map[string]bool{}
	for _, d := range disliked {
		banned[d] = true
	}
	for _, day := range p.WeekPlan {
		for _, m := range day.Meals {
			if banned[m.Dish.Name] {
				t.Errorf("disliked dish %q served on day %d", m.Dish.Name, day.Day)
			}
		}
	}
	// Dislikes also hold across shuffles.
	in.Variant = 2
	p, _ = Build(in)
	for _, day := range p.WeekPlan {
		for _, m := range day.Meals {
			if banned[m.Dish.Name] {
				t.Errorf("disliked dish %q served after shuffle", m.Dish.Name)
			}
		}
	}
}

func TestRebuildValidation(t *testing.T) {
	in := rebuildBase()
	in.Variant = -1
	if _, err := Build(in); err == nil {
		t.Error("negative variant must be rejected")
	}
	in = rebuildBase()
	in.MealSwaps = map[string]int{"0:lunch": -1}
	if _, err := Build(in); err == nil {
		t.Error("negative swap count must be rejected")
	}
}
