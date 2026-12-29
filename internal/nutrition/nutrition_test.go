package nutrition

import "testing"

func base() Input {
	return Input{AgeYears: 28, HeightCm: 162, CurrentWeightKg: 68, GoalWeightKg: 60,
		Activity: Light, CycleDay: 24, CycleLengthDays: 28, Diet: Vegetarian}
}

func TestPhases(t *testing.T) {
	cases := map[int]Phase{1: Menstrual, 5: Menstrual, 9: Follicular, 14: Ovulation, 24: Luteal, 28: Luteal}
	for day, want := range cases {
		if got := PhaseFor(day, 28); got != want {
			t.Errorf("day %d: got %s want %s", day, got, want)
		}
	}
	// Longer cycle shifts ovulation later.
	if PhaseFor(14, 35) != Follicular || PhaseFor(21, 35) != Ovulation {
		t.Error("ovulation should adapt to cycle length")
	}
}

func TestLutealGetsMoreTreatsAndCalories(t *testing.T) {
	luteal, err := Build(base())
	if err != nil {
		t.Fatal(err)
	}
	in := base()
	in.CycleDay = 9
	fol, err := Build(in)
	if err != nil {
		t.Fatal(err)
	}
	if luteal.TreatCalories <= fol.TreatCalories {
		t.Errorf("luteal treats %d should exceed follicular %d", luteal.TreatCalories, fol.TreatCalories)
	}
	if luteal.TargetCalories <= fol.TargetCalories {
		t.Errorf("luteal target %d should exceed follicular %d", luteal.TargetCalories, fol.TargetCalories)
	}
	if luteal.NourishingCalories+luteal.TreatCalories != luteal.TargetCalories {
		t.Error("nourishing + treat must equal target")
	}
	for _, tr := range luteal.TreatOptions {
		if tr.Calories > luteal.TreatCalories {
			t.Errorf("treat %s exceeds allowance", tr.Name)
		}
	}
}

func TestSafetyFloorAndPaceCap(t *testing.T) {
	in := base()
	in.HeightCm, in.CurrentWeightKg, in.GoalWeightKg, in.Activity, in.WeeksToGoal = 155, 52, 48, Sedentary, 2
	p, err := Build(in)
	if err != nil {
		t.Fatal(err)
	}
	if p.TargetCalories < 1400 {
		t.Errorf("target %d below safety floor", p.TargetCalories)
	}
	if p.WeeklyChangeKg < -0.5 {
		t.Errorf("pace %v faster than 0.5kg/week", p.WeeklyChangeKg)
	}
	if len(p.Warnings) == 0 {
		t.Error("expected a safety warning")
	}
}

func TestRejectsUnderweightGoalAndMinors(t *testing.T) {
	in := base()
	in.GoalWeightKg = 42 // BMI ~16
	if _, err := Build(in); err == nil {
		t.Error("underweight goal must be rejected")
	}
	in = base()
	in.AgeYears = 16
	if _, err := Build(in); err == nil {
		t.Error("under-18 must be rejected")
	}
}

func TestMaintenanceAndGain(t *testing.T) {
	in := base()
	in.GoalWeightKg = in.CurrentWeightKg
	p, _ := Build(in)
	if p.WeeklyChangeKg != 0 || p.WeeksToGoal != 0 {
		t.Error("maintenance expected")
	}
	in.GoalWeightKg = 72
	p, _ = Build(in)
	if p.WeeklyChangeKg <= 0 || p.TargetCalories <= p.TDEE {
		t.Error("gain plan expected")
	}
}

func TestCravingMatchFirst(t *testing.T) {
	in := base()
	in.Cravings = []string{"samosa"}
	p, _ := Build(in)
	if len(p.TreatOptions) == 0 || p.TreatOptions[0].Name != "Samosa" {
		t.Errorf("craving should rank first, got %+v", p.TreatOptions)
	}
}
