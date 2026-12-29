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
	Cravings        []string `json:"cravings,omitempty"`
	// WeeksToGoal is optional; when set the pace is derived from it but
	// still capped to the safe rate below.
	WeeksToGoal int `json:"weeks_to_goal,omitempty"`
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
	case in.WeeksToGoal < 0 || in.WeeksToGoal > 260:
		return errors.New("weeks_to_goal must be between 0 and 260")
	}
	if _, ok := in.Activity.Factor(); !ok {
		return fmt.Errorf("activity must be one of sedentary, light, moderate, active, athlete")
	}
	switch in.Diet {
	case Vegetarian, NonVegetarian, Vegan, Eggetarian:
	default:
		return fmt.Errorf("diet must be one of vegetarian, non_vegetarian, vegan, eggetarian")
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
	Name     string   `json:"name"`
	Calories int      `json:"calories"`
	ProteinG int      `json:"protein_g"`
	Items    []string `json:"items"`
	Why      string   `json:"why"`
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
	NourishingCalories int      `json:"nourishing_calories"`
	TreatCalories      int      `json:"treat_calories"`
	TreatSharePct      int      `json:"treat_share_pct"`
	Macros             Macros   `json:"macros"`
	WeeklyChangeKg     float64  `json:"weekly_change_kg"` // negative = loss
	WeeksToGoal        int      `json:"weeks_to_goal_estimate"`
	Meals              []Meal   `json:"meals"`
	TreatOptions       []Treat  `json:"treat_options"`
	HungerGuards       []string `json:"hunger_guards"`
	Warnings           []string `json:"warnings,omitempty"`
	Disclaimer         string   `json:"disclaimer"`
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
	if fibre < 25 {
		fibre = 25
	}

	weeks := 0
	if weekly != 0 {
		weeks = int(math.Ceil(math.Abs(deltaKg / weekly)))
	}

	return Plan{
		Phase: phase, Guide: guide,
		BMR: int(math.Round(bmr)), TDEE: int(math.Round(tdee)),
		TargetCalories: targetInt, NourishingCalories: targetInt - treat,
		TreatCalories: treat, TreatSharePct: int(guide.TreatShare * 100),
		Macros:         Macros{protein, carbs, fat, fibre},
		WeeklyChangeKg: math.Round(weekly*100) / 100,
		WeeksToGoal:    weeks,
		Meals:          meals(in.Diet, phase, targetInt-treat, protein),
		TreatOptions:   treats(treat, in.Cravings),
		HungerGuards: []string{
			guide.HungerTip,
			"Protein at every meal + fibre 25g+/day: the two strongest levers against hunger.",
			"Fill half the plate with vegetables/salad — volume stretches the stomach with few calories.",
			"Sleep 7-9h: one short night raises ghrelin (hunger hormone) and next-day cravings.",
			"Eat the treat sitting down, slowly, after a protein-rich meal — planned, not snatched.",
			"If you are genuinely hungry, eat 150-200 kcal of protein/fibre food. One snack never ruins a week; quitting does.",
		},
		Warnings:   warnings,
		Disclaimer: Disclaimer,
	}, nil
}

func proteinFood(d Diet) (breakfast, lunch, dinner string) {
	switch d {
	case NonVegetarian:
		return "2 eggs + egg whites", "grilled chicken / fish (120g)", "chicken curry or fish (120g) with dal"
	case Vegan:
		return "tofu scramble + soya milk", "soya chunks / tempeh (80g dry)", "lentil + tofu curry"
	case Eggetarian:
		return "2-3 eggs", "paneer / soya (100g)", "egg curry + dal"
	default:
		return "Greek yoghurt / hung curd + whey or soya", "paneer / soya chunks (100g)", "dal + paneer/tofu sabzi"
	}
}

func meals(d Diet, phase Phase, nourishing, protein int) []Meal {
	b, l, dn := proteinFood(d)
	iron := ""
	if phase == Menstrual {
		iron = " + lemon/amla for iron absorption"
	}
	split := func(share float64) int { return int(math.Round(float64(nourishing)*share/10) * 10) }
	return []Meal{
		{"Breakfast", split(0.27), protein * 30 / 100,
			[]string{b, "oats / poha / idli-sambar / whole-grain toast", "fruit (banana/berries/apple)", "tea/coffee without sugar or with little"},
			"Protein-first breakfast steadies blood sugar and cravings all day."},
		{"Lunch", split(0.35), protein * 35 / 100,
			[]string{l, "1.5 cups cooked rice or 3 rotis (adjust to hunger)", "big salad / sabzi (half plate)", "dal or curd" + iron},
			"The biggest meal: protein + fibre + volume so the afternoon is not a snack hunt."},
		{"Planned snack", split(0.13), protein * 10 / 100,
			[]string{"curd / chaas / soya milk, or roasted chana/makhana", "fruit or a small handful of nuts"},
			"Especially in the luteal phase, a planned 4-5pm snack prevents the 7pm binge."},
		{"Dinner", split(0.25), protein * 25 / 100,
			[]string{dn, "vegetables / soup", "1 cup rice or 2 rotis"},
			"Lighter than lunch, still protein-anchored so you do not wake up ravenous."},
	}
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
func treats(allowance int, cravings []string) []Treat {
	var matched, rest []Treat
	for _, t := range treatCatalogue {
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
