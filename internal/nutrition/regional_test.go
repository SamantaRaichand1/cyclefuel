package nutrition

import (
	"strings"
	"testing"
)

// Every Indian state/UT must resolve, so no user is told her home food
// is not in the app.
func TestAllStatesCovered(t *testing.T) {
	states := AllStates()
	if len(states) != 36 { // 28 states + 8 UTs
		t.Fatalf("expected 36 states/UTs, got %d: %v", len(states), states)
	}
	for _, s := range states {
		r, name, err := RegionForState(s)
		if err != nil || name != s || len(r.Breakfast) == 0 || len(r.Lunch) == 0 ||
			len(r.Snack) == 0 || len(r.Dinner) == 0 || len(r.IronFoods) == 0 {
			t.Errorf("state %s incomplete: region=%s err=%v", s, r.ID, err)
		}
		for _, d := range []Diet{Vegetarian, Vegan, Eggetarian, NonVegetarian} {
			if r.Protein[d] == "" {
				t.Errorf("region %s missing protein for %s", r.ID, d)
			}
		}
	}
	// Aliases and case-insensitivity.
	if _, name, err := RegionForState("orissa"); err != nil || name != "Odisha" {
		t.Errorf("alias orissa -> %s, %v", name, err)
	}
	if _, _, err := RegionForState("Atlantis"); err == nil {
		t.Error("unknown state must error, not silently default")
	}
}

func TestRegionalMealsAndGoalPortions(t *testing.T) {
	in := base()
	in.State = "Karnataka"
	lose, err := Build(in)
	if err != nil {
		t.Fatal(err)
	}
	if lose.Goal != GoalLose || lose.RegionID != "karnataka" || lose.State != "Karnataka" {
		t.Errorf("lose plan metadata wrong: %+v", lose.Goal)
	}
	joined := ""
	for _, m := range lose.Meals {
		joined += strings.Join(m.Items, " ") + m.PortionGuide + m.CycleNote
		if !strings.Contains(m.PortionGuide, "Lose:") {
			t.Errorf("meal %s missing lose portion guide", m.Name)
		}
		if len(m.LocalIngredients) == 0 {
			t.Errorf("meal %s missing local ingredients", m.Name)
		}
	}
	if !strings.Contains(strings.ToLower(joined), "ragi") && !strings.Contains(strings.ToLower(joined), "idli") {
		t.Errorf("Karnataka plan should contain local dishes, got: %s", joined)
	}

	in.GoalWeightKg = in.CurrentWeightKg
	maintain, _ := Build(in)
	if maintain.Goal != GoalMaintain || !strings.Contains(maintain.Meals[0].PortionGuide, "Maintain:") {
		t.Error("maintain portion guide expected")
	}
	in.CurrentWeightKg, in.GoalWeightKg = 48, 55
	gain, _ := Build(in)
	if gain.Goal != GoalGain || !strings.Contains(gain.Meals[0].PortionGuide, "Gain:") ||
		gain.TargetCalories <= gain.TDEE {
		t.Error("gain plan with surplus and gain portions expected")
	}
	// Same state, different goal: same cuisine, different portions/calories.
	if lose.Meals[1].Items[0] != maintain.Meals[1].Items[0] {
		t.Error("goal should change portions, not abandon local food")
	}
}

func TestDietRespectedInEveryRegion(t *testing.T) {
	for _, s := range AllStates() {
		for _, d := range []Diet{Vegetarian, Vegan} {
			in := base()
			in.State, in.Diet = s, d
			p, err := Build(in)
			if err != nil {
				t.Fatalf("%s/%s: %v", s, d, err)
			}
			for _, m := range p.Meals {
				text := strings.ToLower(strings.Join(m.Items, " "))
				for _, banned := range []string{"chicken", "fish curry", "egg"} {
					if strings.Contains(text, banned) {
						t.Errorf("%s %s meal %s contains %q: %s", s, d, m.Name, banned, text)
					}
				}
				if d == Vegan && strings.Contains(text, "Protein: paneer") {
					t.Errorf("%s vegan meal served paneer protein", s)
				}
			}
		}
	}
}

func TestIndiaContextAndAsianBMI(t *testing.T) {
	in := base() // 68kg, 162cm -> BMI 25.9: overweight by Indian cut-off
	in.State, in.WaistCm = "Bihar", 86
	p, err := Build(in)
	if err != nil {
		t.Fatal(err)
	}
	if p.CurrentBMI < 25 || !strings.Contains(p.BMICategory, "overweight by Indian") {
		t.Errorf("Asian BMI categorisation wrong: %.1f %s", p.CurrentBMI, p.BMICategory)
	}
	ic := p.IndiaContext
	if ic.IronRDAMg != 29 || ic.CalciumRDAMg != 1000 || ic.SaltMaxG != 5 ||
		ic.ReferenceWomanKcal["sedentary"] != 1660 || ic.MyPlateRawGrams["vegetables_greens"] == 0 {
		t.Errorf("India context wrong: %+v", ic)
	}
	if ic.AddedSugarMaxG*4 > p.TargetCalories*5/100+4 {
		t.Error("added sugar cap must stay under 5% of energy")
	}
	foundWaist := false
	for _, w := range p.Warnings {
		if strings.Contains(w, "80 cm") {
			foundWaist = true
		}
	}
	if !foundWaist {
		t.Error("waist >80cm should produce an informational warning")
	}
	if p.Macros.FibreG < 30 {
		t.Errorf("fibre %dg below ICMR-NIN 30g floor", p.Macros.FibreG)
	}
	// Bihar plan must be recognisably Bihari and menstrual note iron-aware.
	in.CycleDay = 2
	p, _ = Build(in)
	text := strings.ToLower(p.Meals[0].Items[0] + p.Meals[1].Items[0] + p.Meals[0].CycleNote)
	if !strings.Contains(text, "sattu") && !strings.Contains(text, "litti") && !strings.Contains(text, "chura") {
		t.Errorf("Bihar dishes expected, got %s", text)
	}
	if !strings.Contains(p.Meals[0].CycleNote, "iron") {
		t.Error("menstrual cycle note must cover iron")
	}
}
