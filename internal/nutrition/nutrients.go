package nutrition

// Nutrient catalogue (v0.3): what each nutrient does for women, the
// ICMR-NIN 2020 RDA for adult women where one exists, and Indian food
// sources only — no supplements, no skincare claims. Retinol and
// niacinamide are explained as food nutrients (vitamin A / vitamin B3),
// not as cosmetics. Sources: docs/india-nutrition-data.md.
type Nutrient struct {
	Name        string   `json:"name"`
	RDAWomen    string   `json:"rda_women"`
	WhyWomen    string   `json:"why_for_women"`
	FoodSources []string `json:"indian_food_sources"`
	Tip         string   `json:"tip"`
}

var nutrientGuide = []Nutrient{
	{"Protein", "0.83 g/kg (plans target ~1.6 g/kg)", "Muscle, satiety, steady blood sugar; protects lean mass while losing fat", []string{"dal & pulses", "soya chunks/tofu", "paneer/curd/milk", "eggs", "fish/chicken", "sattu", "peanuts"}, "Protein at every meal, breakfast first."},
	{"Carbohydrates (complex)", "fill remaining energy after protein/fat", "Energy, cycle health, mood; very-low-carb can disturb periods in some women", []string{"millets (ragi, jowar, bajra)", "whole-wheat roti", "rice with dal", "oats/dalia", "sweet potato", "banana"}, "Pair carbs with protein/fibre; prefer whole grains and millets."},
	{"Fibre", "~30-40 g/day", "Gut health, fullness, steadier glucose — key for PCOS-friendly eating", []string{"pulses & sprouts", "vegetables & greens", "whole fruit", "millets & oats", "flaxseed"}, "Increase slowly with water."},
	{"Iron", "29 mg/day", "57% of Indian women 15-49 are anaemic (NFHS-5); periods increase losses", []string{"rajma/chole/kala chana", "ragi/bajra", "sarson/methi/palak saag", "til & jaggery (small)", "dates/raisins", "egg/meat/fish if eaten"}, "Add lemon/amla/citrus; keep tea/coffee 1-2h away from iron meals. Anaemia needs testing, not food alone."},
	{"Calcium", "1000 mg/day", "Bone strength; luteal-phase cravings ease for some women with enough calcium", []string{"milk/curd/paneer", "ragi", "til (sesame)", "moringa leaves", "small fish with bones", "fortified soya milk"}, "Ragi + curd days cover a lot without supplements."},
	{"Vitamin A — retinol & beta-carotene", "840 mcg RAE/day", "Vision, immunity, skin cell turnover. Retinol is preformed vitamin A (animal foods); beta-carotene from plants converts to retinol in the body", []string{"retinol: egg yolk, milk, curd, ghee (small), fish", "beta-carotene: carrot, pumpkin, sweet potato, mango, papaya, dark greens"}, "Eat orange vegetables/greens with a little fat for absorption. Food-first; high-dose retinol supplements can be harmful, especially in pregnancy — do not self-prescribe."},
	{"Vitamin B3 — niacin / niacinamide", "11 mg/day", "Energy metabolism, skin and nerve health. Niacinamide is the amide form of vitamin B3 found in food; this is nutrition, not a skincare treatment", []string{"groundnuts", "whole grains & millets", "pulses", "mushrooms", "egg, fish, chicken if eaten", "milk/curd (tryptophan converts to niacin)"}, "Peanut + dal + whole-grain days easily cover it."},
	{"Vitamin B1 (thiamine)", "1.4 mg/day", "Energy metabolism, nerves", []string{"whole grains & millets", "pulses", "groundnuts", "sunflower seeds"}, "Polished rice alone is poor in B1 — rotate millets."},
	{"Vitamin B2 (riboflavin)", "1.9 mg/day", "Energy, skin, eyes", []string{"milk/curd/paneer", "eggs", "greens", "almonds", "millets"}, "Daily curd/milk or fortified soya helps."},
	{"Vitamin B6", "1.9 mg/day", "Mood, PMS symptoms for some women, protein metabolism", []string{"banana", "chickpeas", "potato/sweet potato", "whole grains", "egg/fish/chicken if eaten"}, "Luteal banana + chana snack covers B6 + magnesium."},
	{"Vitamin B9 (folate)", "220 mcg/day (570 in pregnancy)", "Red blood cells; critical before/during early pregnancy", []string{"leafy greens", "dal & pulses", "groundnuts", "banana, papaya", "eggs"}, "Planning pregnancy? Ask a doctor about folic acid — food alone may not reach pregnancy needs."},
	{"Vitamin B12", "2.2 mcg/day", "Nerves, red blood cells; no reliable plant source", []string{"milk/curd/paneer", "eggs", "fish/chicken/meat if eaten", "fortified foods"}, "Vegans and many vegetarians should discuss B12 testing/supplement with a doctor."},
	{"Vitamin C", "65 mg/day", "Iron absorption, immunity, skin collagen", []string{"amla", "guava", "citrus & lemon", "capsicum", "tomato", "raw mango (season)"}, "Squeeze lemon on dal/saag — the cheapest iron upgrade."},
	{"Vitamin D", "600 IU/day", "Bones, immunity, mood; deficiency is common in India despite sun", []string{"sunlight on skin", "fatty fish (sardine/mackerel)", "egg yolk", "fortified milk"}, "Food alone rarely suffices; test if symptoms, supplement only on medical advice."},
	{"Vitamin E", "no single ICMR RDA; varied diet covers it", "Antioxidant, skin health", []string{"sunflower/mustard oil (measured)", "almonds", "peanuts", "seeds", "greens"}, "Nuts/seeds in small daily portions, not handfuls all day."},
	{"Vitamin K", "no single ICMR RDA; greens cover it", "Blood clotting, bones", []string{"sarson/methi/palak & all greens", "cabbage", "soybean oil"}, "A daily green sabzi is enough for most."},
	{"Omega-3 (ALA + EPA/DHA)", "no single ICMR RDA", "Heart, brain, inflammation balance; may help period pain for some", []string{"ALA: flaxseed (alsi), walnuts, mustard oil", "EPA/DHA: sardines, mackerel, other oily fish if eaten"}, "Vegetarian: 1 tbsp ground flaxseed daily. ALA converts poorly to EPA/DHA — fish eaters get both."},
	{"Magnesium", "~325 mg/day (approx.)", "Sleep, cramps, PMS, blood sugar", []string{"nuts & seeds", "whole grains/millets", "dal & pulses", "banana", "dark chocolate (small)"}, "Luteal-phase evenings: banana + nuts/seeds."},
	{"Zinc", "13 mg/day (approx.)", "Immunity, skin, wound healing", []string{"pulses & whole grains", "nuts/seeds", "milk/curd", "egg/meat/fish if eaten"}, "Soaking/sprouting pulses improves mineral absorption."},
	{"Potassium", "varied diet covers it", "Blood pressure, fluid balance, cramps", []string{"banana", "coconut water", "dal & pulses", "potato/sweet potato", "curd"}, "Whole fruit over juice, always."},
}

// PCOSGuide is education, not treatment. The 2023 International
// Evidence-based Guideline for PCOS found no single diet superior to
// another; healthy eating + movement help with or without weight loss.
type PCOSGuide struct {
	Headline string   `json:"headline"`
	Plate    []string `json:"plate"`
	Favour   []string `json:"favour"`
	Limit    []string `json:"limit_not_ban"`
	Swaps    []string `json:"indian_swaps"`
	Movement string   `json:"movement"`
	Myths    []string `json:"myths"`
	Note     string   `json:"note"`
}

func pcosGuide(r Region) PCOSGuide {
	return PCOSGuide{
		Headline: "PCOD/PCOS-friendly eating — no special diet, no bans",
		Plate: []string{
			"Half plate: non-starchy vegetables/salad (" + joinFirst(r.Vegetables, 4) + ")",
			"Quarter plate: protein (dal, soya, paneer/curd, eggs, fish/chicken as per your diet)",
			"Quarter plate: high-fibre carbs (" + joinFirst(r.Grains, 4) + " + pulses)",
			"Plus healthy fats in measured amounts: nuts/seeds, mustard/groundnut oil, flaxseed",
		},
		Favour: []string{
			"Pulses, sprouts and dals daily — low-GI, fibre + plant protein",
			"Millets and whole grains over refined flour most days",
			"Whole fruit (guava, berries, citrus, apple, papaya) instead of juice",
			"Omega-3: flaxseed/walnuts; oily fish (sardine/mackerel) if you eat fish",
			"Fermented foods you enjoy: curd, chaas, idli/dosa, kanji",
			"Protein + fibre at breakfast to steady glucose and cravings",
		},
		Limit: []string{
			"Sugary drinks, large juices, sweet chai/coffee — biggest easy win",
			"Refined snacks and bakery items as daily habits (treats stay planned, not banned)",
			"Deep-fried food and processed meat — less often, smaller portions",
			"Very-low-calorie or crash diets — they backfire hormonally and mentally",
		},
		Swaps: []string{
			"White rice alone → millet/rice + dal + double vegetables",
			"Sweet chai → unsweetened chai + planned treat later",
			"Maida snacks → roasted chana/makhana/sprout chaat",
			"Fruit juice → whole fruit + water/chaas",
			"Skipping breakfast → protein-first local breakfast",
		},
		Movement: "Guideline: 150-300 min/week moderate activity (or 75-150 vigorous) + muscle-strengthening 2 days/week; walking after meals helps glucose. Start where you are — some movement beats none.",
		Myths: []string{
			"You do NOT need to cut dairy, gluten or soya for PCOS unless you have an allergy/intolerance — evidence does not support routine elimination.",
			"No single 'PCOS diet' (low-carb, keto, etc.) is proven better than another; the best pattern is a healthy one you can sustain.",
			"Weight is not the whole story: sleep, movement, mood and metabolic health matter at every weight; avoid weight stigma, including self-stigma.",
		},
		Note: "PCOD/PCOS needs medical care alongside lifestyle: diagnosis, cycle, fertility, diabetes/lipid screening and medication decisions belong to your doctor. This guide is general education and does not treat PCOS.",
	}
}

func joinFirst(xs []string, n int) string {
	if len(xs) > n {
		xs = xs[:n]
	}
	out := ""
	for i, x := range xs {
		if i > 0 {
			out += ", "
		}
		out += x
	}
	return out
}

// DayPlan is one day of the 7-day chart.
type DayPlan struct {
	Day           int    `json:"day"` // 1..7 from today
	CycleDay      int    `json:"cycle_day"`
	Phase         Phase  `json:"phase"`
	Meals         []Meal `json:"meals"`
	Fruit         string `json:"fruit_of_the_day"`
	NutrientFocus string `json:"nutrient_focus"`
}

var nutrientFocusByPhase = map[Phase][]string{
	Menstrual:  {"Iron + vitamin C: dal/saag + lemon or amla", "Omega-3 + magnesium: flaxseed/walnuts, banana", "Vitamin A: carrot/pumpkin/greens with a little fat", "B12 + protein: curd/egg/soya anchor", "Folate: greens + pulses", "Calcium: ragi/curd/til", "Vitamin C fruit: guava/citrus + iron food"},
	Follicular: {"Protein-first breakfast + fermented curd/idli", "Fibre: sprouts + whole fruit", "Vitamin A greens + carrot", "Omega-3 flaxseed in chutney/raita", "Niacin (B3): peanuts + whole grains", "Iron + lemon on dal", "Calcium: curd/ragi day"},
	Ovulation:  {"Antioxidant fruit: berries/citrus/guava", "Greens + vitamin C salad", "Omega-3 fish or flaxseed", "Folate pulses + greens", "Vitamin E nuts/seeds (small)", "Hydration + potassium banana/coconut water", "Protein anchor every meal"},
	Luteal:     {"Magnesium: banana + nuts/seeds snack", "Calcium: curd/milk or fortified soya", "Complex carbs: millets/sweet potato", "Vitamin B6: chickpeas + banana", "Omega-3 flaxseed/walnuts", "Iron + vitamin C before period starts", "Planned treat + protein-rich dinner"},
}

func weekPlan(r Region, in Input, goal Goal, nourishing, protein, carbs int) []DayPlan {
	assignments := dishAssignments(r, in)
	days := make([]DayPlan, 0, 7)
	for i := 0; i < 7; i++ {
		cd := (in.CycleDay-1+i)%in.CycleLengthDays + 1
		phase := PhaseFor(cd, in.CycleLengthDays)
		dayIn := in // keep base cycle day; offset rotates dishes
		// Rotate dishes by chart day so the week varies even within a phase.
		meals := localMeals(r, dayIn, goal, phase, nourishing, protein, carbs, i, assignments[i])
		fruit := ""
		if len(r.Fruits) > 0 {
			fruit = r.Fruits[i%len(r.Fruits)]
		}
		focus := nutrientFocusByPhase[phase][i%7]
		days = append(days, DayPlan{Day: i + 1, CycleDay: cd, Phase: phase, Meals: meals, Fruit: fruit, NutrientFocus: focus})
	}
	return days
}

func mealNutrients(slot string, phase Phase, r Region, diet Diet) []string {
	base := map[string][]string{
		"Breakfast":     {"protein", "complex carbs", "fibre", "B-vitamins (B1/B3 niacin from grains/peanuts)", "vitamin C if fruit included"},
		"Lunch":         {"protein", "carbs", "iron + folate (dal/greens)", "vitamin A beta-carotene (greens/orange veg)", "vitamin C (lemon/salad)", "potassium"},
		"Planned snack": {"protein/fibre", "magnesium (nuts/seeds/banana)", "vitamin C (fruit)", "healthy fats"},
		"Dinner":        {"protein", "complex carbs", "calcium (curd/ragi/til)", "omega-3 if flaxseed/fish included", "vitamin K (greens)"},
	}[slot]
	if phase == Menstrual && slot == "Lunch" {
		base = append(base, "period focus: iron + vitamin C pairing")
	}
	if phase == Luteal && slot == "Planned snack" {
		base = append(base, "luteal focus: magnesium + B6 + calcium")
	}
	if diet == Vegan {
		base = append(base, "B12: use fortified foods; discuss testing with a doctor")
	}
	return base
}
