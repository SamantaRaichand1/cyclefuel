// Package nutrition contains the deterministic, testable core of CycleFuel.
//
// It deliberately uses conservative, published formulas and hard safety
// floors. The AI layer may only rephrase/personalise the result of this
// package; it can never change the numbers.
package nutrition

import (
	"errors"
	"fmt"
	"math"
	"strings"
)

type Activity string

const (
	Sedentary Activity = "sedentary"
	Light     Activity = "light"
	Moderate  Activity = "moderate"
	Active    Activity = "active"
	Athlete   Activity = "athlete"
)

func (a Activity) Factor() (float64, bool) {
	switch a {
	case Sedentary:
		return 1.2, true
	case Light:
		return 1.375, true
	case Moderate:
		return 1.55, true
	case Active:
		return 1.725, true
	case Athlete:
		return 1.9, true
	}
	return 0, false
}

type Diet string

const (
	Vegetarian    Diet = "vegetarian"
	NonVegetarian Diet = "non_vegetarian"
	Vegan         Diet = "vegan"
	Eggetarian    Diet = "eggetarian"
)

type Input struct {
	AgeYears        int      `json:"age_years"`
	HeightCm        float64  `json:"height_cm"`
	CurrentWeightKg float64  `json:"current_weight_kg"`
	GoalWeightKg    float64  `json:"goal_weight_kg"`
	Activity        Activity `json:"activity"`
	CycleDay        int      `json:"cycle_day"`    // 1 = first day of period
	CycleLengthDays int      `json:"cycle_length"` // typical 21-35
	Diet            Diet     `json:"diet"`
	// State is an Indian state/UT (e.g. "Karnataka", "Bihar"); meals are
	// built from that region's locally available dishes. Optional.
	State string `json:"state,omitempty"`
	// WaistCm is optional; >80cm in women is an added-risk marker in
	// ICMR-NIN guidance and only produces an informational warning.
	WaistCm float64 `json:"waist_cm,omitempty"`
	// PCOS asks for PCOD/PCOS-friendly guidance alongside the plan.
	// Education only; it never changes calories or diagnoses anything.
	PCOS     bool     `json:"pcos,omitempty"`
	Cravings []string `json:"cravings,omitempty"`
	// WeeksToGoal is optional; when set the pace is derived from it but
	// still capped to the safe rate below.
	WeeksToGoal int `json:"weeks_to_goal,omitempty"`
	// Variant is the rebuild/shuffle counter. Dish selection is otherwise
	// deterministic (same inputs -> same meals), so a user who dislikes the
	// result increments Variant to get different meals at identical
	// calories/protein. 0 = the original plan.
	Variant int `json:"variant,omitempty"`
	// DislikedDishes are dish names to never serve (remembered client-side).
	DislikedDishes []string `json:"disliked_dishes,omitempty"`
	// MealSwaps maps "dayIndex:slot" (dayIndex 0-6, slot
	// breakfast/lunch/snack/dinner) to how many times that meal was swapped.
	MealSwaps map[string]int `json:"meal_swaps,omitempty"`
}

func (in Input) Validate() error {
	switch {
	case in.AgeYears < 18 || in.AgeYears > 80:
		return errors.New("age_years must be between 18 and 80 (this tool is for adults)")
	case in.HeightCm < 120 || in.HeightCm > 220:
		return errors.New("height_cm must be between 120 and 220")
	case in.CurrentWeightKg < 35 || in.CurrentWeightKg > 300:
		return errors.New("current_weight_kg must be between 35 and 300")
	case in.GoalWeightKg < 35 || in.GoalWeightKg > 300:
		return errors.New("goal_weight_kg must be between 35 and 300")
	case in.CycleLengthDays < 21 || in.CycleLengthDays > 40:
		return errors.New("cycle_length must be between 21 and 40 days")
	case in.CycleDay < 1 || in.CycleDay > in.CycleLengthDays:
		return errors.New("cycle_day must be between 1 and cycle_length")
	case in.WaistCm < 0 || in.WaistCm > 250:
		return errors.New("waist_cm must be between 0 and 250")
	case in.WeeksToGoal < 0 || in.WeeksToGoal > 260:
		return errors.New("weeks_to_goal must be between 0 and 260")
	case in.Variant < 0 || in.Variant > 100000:
		return errors.New("variant must be between 0 and 100000")
	case len(in.DislikedDishes) > 500:
		return errors.New("disliked_dishes must have at most 500 entries")
	case len(in.MealSwaps) > 28:
		return errors.New("meal_swaps must have at most 28 entries")
	}
	for k, v := range in.MealSwaps {
		if v < 0 || v > 1000 {
			return fmt.Errorf("meal_swaps[%q] must be between 0 and 1000", k)
		}
	}
	if _, ok := in.Activity.Factor(); !ok {
		return fmt.Errorf("activity must be one of sedentary, light, moderate, active, athlete")
	}
	switch in.Diet {
	case Vegetarian, NonVegetarian, Vegan, Eggetarian:
	default:
		return fmt.Errorf("diet must be one of vegetarian, non_vegetarian, vegan, eggetarian")
	}
	if _, _, err := RegionForState(in.State); err != nil {
		return err
	}
	// Guard against goals that would imply a dangerously low BMI.
	bmi := in.GoalWeightKg / math.Pow(in.HeightCm/100, 2)
	if bmi < 18.5 {
		return fmt.Errorf("goal weight implies a BMI of %.1f, below the healthy range (18.5+); please choose a higher goal or talk to a clinician", bmi)
	}
	return nil
}

type Phase string

const (
	Menstrual  Phase = "menstrual"
	Follicular Phase = "follicular"
	Ovulation  Phase = "ovulation"
	Luteal     Phase = "luteal"
)

// PhaseFor maps a cycle day to a phase. Ovulation is estimated 14 days
// before the next period, which adapts to cycle length.
func PhaseFor(day, length int) Phase {
	ovulationDay := length - 14
	switch {
	case day <= 5:
		return Menstrual
	case day >= ovulationDay-1 && day <= ovulationDay+1:
		return Ovulation
	case day > ovulationDay+1:
		return Luteal
	default:
		return Follicular
	}
}

type PhaseGuide struct {
	Phase           Phase    `json:"phase"`
	Headline        string   `json:"headline"`
	WhatIsHappening string   `json:"what_is_happening"`
	FocusNutrients  []string `json:"focus_nutrients"`
	EatMore         []string `json:"eat_more"`
	HungerTip       string   `json:"hunger_tip"`
	// ExtraKcal is a small, evidence-informed allowance: resting energy
	// expenditure and appetite commonly rise in the luteal phase.
	ExtraKcal int `json:"extra_kcal"`
	// TreatShare is the guilt-free share of daily calories for fun food.
	TreatShare float64 `json:"treat_share"`
}

func Guide(p Phase) PhaseGuide {
	switch p {
	case Menstrual:
		return PhaseGuide{p, "Rest, iron and warmth",
			"Oestrogen and progesterone are low; you are losing iron and may feel tired or crampy.",
			[]string{"iron", "vitamin C (helps iron absorption)", "magnesium", "omega-3"},
			[]string{"lentils / rajma / chole with lemon", "spinach + paneer or tofu", "dates, raisins, sesame", "warm soups and khichdi"},
			"Warm, voluminous meals (soups, dal, khichdi) fill the stomach for fewer calories and ease cramps.", 0, 0.12}
	case Follicular:
		return PhaseGuide{p, "Energy rising — build the habit",
			"Oestrogen rises, energy and insulin sensitivity usually improve; this is often the easiest phase to stick to a plan.",
			[]string{"protein", "fibre", "fermented foods"},
			[]string{"eggs / Greek yoghurt / soya", "oats and millets", "colourful salads", "sprouts and curd / kefir"},
			"Front-load protein at breakfast (30g+) — it measurably reduces evening snacking.", 0, 0.10}
	case Ovulation:
		return PhaseGuide{p, "Peak energy — keep it light and fresh",
			"Oestrogen peaks around ovulation; appetite is often naturally lower and workouts feel easier.",
			[]string{"antioxidants", "fibre", "hydration"},
			[]string{"berries and citrus", "leafy greens", "quinoa / brown rice bowls", "nuts and seeds in small portions"},
			"Use the natural appetite dip — do not force extra food, but hit your protein target.", 0, 0.10}
	default: // Luteal
		return PhaseGuide{p, "Cravings are biology, not failure",
			"Progesterone rises, body temperature and resting energy use increase (~100-300 kcal/day in studies), and serotonin dips drive carb and sweet cravings, especially in the last week.",
			[]string{"complex carbs", "magnesium", "calcium", "vitamin B6", "protein"},
			[]string{"sweet potato, oats, whole-grain roti/rice", "banana, dark chocolate (small)", "curd / milk / fortified soya", "chickpeas, nuts, seeds"},
			"Plan a satisfying carb + protein snack at 4-5pm instead of fighting cravings until dinner — planned beats willpower.", 150, 0.15}
	}
}

type Macros struct {
	ProteinG int `json:"protein_g"`
	CarbsG   int `json:"carbs_g"`
	FatG     int `json:"fat_g"`
	FibreG   int `json:"fibre_g"`
}

type Meal struct {
	Name string `json:"name"`
	// Slot is breakfast/lunch/snack/dinner (for swap/dislike actions).
	Slot     string `json:"slot,omitempty"`
	Calories int    `json:"calories"`
	ProteinG int    `json:"protein_g"`
	CarbsG   int    `json:"carbs_g,omitempty"`
	// Nutrients this meal is designed to deliver (food sources named).
	Nutrients []string `json:"nutrients,omitempty"`
	Items     []string `json:"items"`
	// Dish is the authentic regional dish for this slot (native-script name,
	// ingredients, how it is made, women-focused nutrients). v0.4.
	Dish *Dish  `json:"dish,omitempty"`
	Why  string `json:"why"`
	// Regional detail (v0.2): locally available staples, how the same dish
	// is portioned for lose/maintain/gain, and the cycle-phase note.
	LocalIngredients []string `json:"local_ingredients,omitempty"`
	PortionGuide     string   `json:"portion_guide,omitempty"`
	// Quantity is the exact home measure for this dish at the user's goal
	// (pieces/grams/cups/tsp oil). HealthLabel marks paratha/fried/sweet
	// dishes occasional/treat-leaning, never a healthy staple. v0.4.1.
	Quantity      string `json:"quantity,omitempty"`
	HealthLabel   string `json:"health_label,omitempty"`
	HealthierSwap string `json:"healthier_swap,omitempty"`
	CycleNote     string `json:"cycle_note,omitempty"`
}

type Treat struct {
	Name     string `json:"name"`
	Portion  string `json:"portion"`
	Calories int    `json:"calories"`
}

type Plan struct {
	Phase          Phase      `json:"phase"`
	Guide          PhaseGuide `json:"guide"`
	BMR            int        `json:"bmr_kcal"`
	TDEE           int        `json:"tdee_kcal"`
	TargetCalories int        `json:"target_calories"`
	// NourishingCalories is target minus the treat allowance.
	NourishingCalories int     `json:"nourishing_calories"`
	TreatCalories      int     `json:"treat_calories"`
	TreatSharePct      int     `json:"treat_share_pct"`
	Macros             Macros  `json:"macros"`
	WeeklyChangeKg     float64 `json:"weekly_change_kg"` // negative = loss
	WeeksToGoal        int     `json:"weeks_to_goal_estimate"`
	Meals              []Meal  `json:"meals"`
	// Variant/DislikedDishes/MealSwaps echo the rebuild state used.
	Variant        int            `json:"variant,omitempty"`
	DislikedDishes []string       `json:"disliked_dishes,omitempty"`
	MealSwaps      map[string]int `json:"meal_swaps,omitempty"`
	TreatOptions   []Treat        `json:"treat_options"`
	HungerGuards   []string       `json:"hunger_guards"`
	// India / regional context (v0.2).
	Goal         Goal         `json:"goal"`
	State        string       `json:"state,omitempty"`
	Region       string       `json:"region"`
	RegionID     string       `json:"region_id"`
	CurrentBMI   float64      `json:"current_bmi"`
	BMICategory  string       `json:"bmi_category_india"`
	IndiaContext IndiaContext `json:"india_context"`
	// v0.3: 7-day varied chart, nutrient catalogue, PCOS guide (if asked).
	WeekPlan      []DayPlan  `json:"week_plan"`
	NutrientGuide []Nutrient `json:"nutrient_guide"`
	PCOSGuide     *PCOSGuide `json:"pcos_guide,omitempty"`
	Warnings      []string   `json:"warnings,omitempty"`
	Disclaimer    string     `json:"disclaimer"`
}

const Disclaimer = "General nutrition education only — not medical advice. Cycle tracking here is an estimate and is not contraception or a diagnosis. If you are pregnant, breastfeeding, under 18, have PCOS/endometriosis, diabetes, an eating disorder history, or take medication affected by diet, talk to a doctor or registered dietitian before changing how you eat."

const (
	// Never prescribe below this without clinical supervision.
	minCalories = 1400
	// ~0.5 kg/week is the widely used upper bound for sustainable loss.
	maxWeeklyLossKg = 0.5
	maxWeeklyGainKg = 0.25
	kcalPerKg       = 7700.0
)

// BMR uses Mifflin-St Jeor for women.
func BMR(weightKg, heightCm float64, age int) float64 {
	return 10*weightKg + 6.25*heightCm - 5*float64(age) + (-161)
}

func Build(in Input) (Plan, error) {
	if err := in.Validate(); err != nil {
		return Plan{}, err
	}
	factor, _ := in.Activity.Factor()
	bmr := BMR(in.CurrentWeightKg, in.HeightCm, in.AgeYears)
	tdee := bmr * factor
	phase := PhaseFor(in.CycleDay, in.CycleLengthDays)
	guide := Guide(phase)

	deltaKg := in.GoalWeightKg - in.CurrentWeightKg
	var dailyAdjust, weekly float64
	var warnings []string
	switch {
	case deltaKg < -0.5: // lose
		weekly = -maxWeeklyLossKg
		if in.WeeksToGoal > 0 {
			weekly = math.Max(deltaKg/float64(in.WeeksToGoal), -maxWeeklyLossKg)
			if deltaKg/float64(in.WeeksToGoal) < -maxWeeklyLossKg {
				warnings = append(warnings, "Your timeline implied faster loss than 0.5 kg/week, so the pace was capped for safety and sustainability.")
			}
		}
		dailyAdjust = weekly * kcalPerKg / 7
	case deltaKg > 0.5: // gain
		weekly = maxWeeklyGainKg
		if in.WeeksToGoal > 0 {
			weekly = math.Min(deltaKg/float64(in.WeeksToGoal), maxWeeklyGainKg)
		}
		dailyAdjust = weekly * kcalPerKg / 7
	default:
		weekly = 0
	}
	target := tdee + dailyAdjust + float64(guide.ExtraKcal)
	if target < minCalories {
		target = minCalories
		warnings = append(warnings, fmt.Sprintf("Calories were raised to the %d kcal safety floor; weight change will be slower than the headline pace. Do not eat below this without clinical supervision.", minCalories))
		// Recompute the honest pace at the floor.
		weekly = (target - float64(guide.ExtraKcal) - tdee) * 7 / kcalPerKg
	}
	targetInt := int(math.Round(target/10) * 10)
	treat := int(math.Round(float64(targetInt)*guide.TreatShare/10) * 10)

	protein := int(math.Round(1.6 * math.Min(in.CurrentWeightKg, in.GoalWeightKg+10)))
	if protein < 75 {
		protein = 75
	}
	fat := int(math.Round(float64(targetInt) * 0.28 / 9))
	carbs := (targetInt - protein*4 - fat*9) / 4
	if carbs < 100 {
		carbs = 100
	}
	fibre := targetInt / 1000 * 14
	if fibre < 30 { // ICMR-NIN recommends roughly 30-40 g/day for Indians
		fibre = 30
	}

	weeks := 0
	if weekly != 0 {
		weeks = int(math.Ceil(math.Abs(deltaKg / weekly)))
	}
	region, stateName, _ := RegionForState(in.State)
	goal := goalFor(in.CurrentWeightKg, in.GoalWeightKg)
	bmi := in.CurrentWeightKg / math.Pow(in.HeightCm/100, 2)
	bmiCat := "healthy (Indian/Asian range 18.5-22.9)"
	switch {
	case bmi < 18.5:
		bmiCat = "underweight (<18.5)"
		warnings = append(warnings, "Your current BMI is below 18.5. Please talk to a doctor or dietitian about healthy weight gain and rule out medical causes before following a calorie plan.")
	case bmi >= 27.5:
		bmiCat = "obese by Indian/Asian cut-off (27.5+)"
	case bmi >= 23:
		bmiCat = "overweight by Indian/Asian cut-off (23-27.4)"
	}
	if in.WaistCm > 80 {
		warnings = append(warnings, "Waist above 80 cm in women is linked to higher metabolic risk in ICMR-NIN guidance — worth discussing at your next health check, whatever the scale says.")
	}
	if goal == GoalGain && bmi >= 23 {
		warnings = append(warnings, "You chose a higher goal weight while already above the Indian healthy BMI range. This plan follows your goal, but consider discussing muscle-focused gain with a clinician or dietitian.")
	}

	var pcos *PCOSGuide
	if in.PCOS {
		g := pcosGuide(region)
		pcos = &g
	}
	week := weekPlan(region, in, goal, targetInt-treat, protein, carbs)
	return Plan{
		Phase: phase, Guide: guide,
		BMR: int(math.Round(bmr)), TDEE: int(math.Round(tdee)),
		TargetCalories: targetInt, NourishingCalories: targetInt - treat,
		TreatCalories: treat, TreatSharePct: int(guide.TreatShare * 100),
		Macros:         Macros{protein, carbs, fat, fibre},
		WeeklyChangeKg: math.Round(weekly*100) / 100,
		WeeksToGoal:    weeks,
		Meals:          week[0].Meals, // today == day 1 of the chart, swaps included
		Variant:        in.Variant,
		DislikedDishes: in.DislikedDishes,
		MealSwaps:      in.MealSwaps,
		WeekPlan:       week,
		NutrientGuide:  nutrientGuide,
		TreatOptions:   treats(treat, in.Cravings, region.Treats),
		Goal:           goal,
		State:          stateName,
		Region:         region.Name,
		RegionID:       region.ID,
		CurrentBMI:     math.Round(bmi*10) / 10,
		BMICategory:    bmiCat,
		IndiaContext:   indiaContext(targetInt),
		HungerGuards: []string{
			guide.HungerTip,
			"Protein at every meal + fibre 30g+/day (ICMR-NIN range for Indians): the two strongest levers against hunger.",
			"Fill half the plate with vegetables/salad — volume stretches the stomach with few calories.",
			"Sleep 7-9h: one short night raises ghrelin (hunger hormone) and next-day cravings.",
			"Eat the treat sitting down, slowly, after a protein-rich meal — planned, not snatched.",
			"If you are genuinely hungry, eat 150-200 kcal of protein/fibre food. One snack never ruins a week; quitting does.",
		},
		PCOSGuide:  pcos,
		Warnings:   warnings,
		Disclaimer: Disclaimer,
	}, nil
}

var treatCatalogue = []Treat{
	{"Dark chocolate", "4 squares (20g)", 110},
	{"Ice cream", "1 small scoop (80ml)", 150},
	{"Masala chips", "small pack (30g)", 160},
	{"Samosa", "1 medium", 180},
	{"Gulab jamun", "1 piece", 150},
	{"Cookies", "2 pieces", 160},
	{"Brownie", "half a café brownie", 200},
	{"Sweet chai / cold coffee", "1 cup with sugar", 120},
	{"Pizza", "1 slice", 280},
	{"Burger", "half a regular burger", 300},
	{"French fries", "small portion (70g)", 210},
	{"Cake / pastry", "1 small slice", 250},
}

// treats returns options that fit inside the allowance, craving matches first.
func treats(allowance int, cravings []string, regional ...[]Treat) []Treat {
	catalogue := treatCatalogue
	if len(regional) > 0 && len(regional[0]) > 0 {
		// Local treats first: the sweet from your own state, planned in.
		catalogue = append(append([]Treat{}, regional[0]...), treatCatalogue...)
	}
	var matched, rest []Treat
	for _, t := range catalogue {
		if t.Calories > allowance {
			continue
		}
		hit := false
		for _, c := range cravings {
			if strings.Contains(strings.ToLower(t.Name), strings.ToLower(strings.TrimSpace(c))) && strings.TrimSpace(c) != "" {
				hit = true
			}
		}
		if hit {
			matched = append(matched, t)
		} else {
			rest = append(rest, t)
		}
	}
	out := append(matched, rest...)
	if len(out) > 6 {
		out = out[:6]
	}
	return out
}
