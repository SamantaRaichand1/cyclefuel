package nutrition

import "math"

// "Dal & pulses, honestly" (Day 2 research, 2026-12-31). Raw values are
// IFCT 2017 per 100g raw/dry edible portion; cooked plain boiled pulses
// are ~105-164 kcal/100g cooked. Raw and cooked are never the same number.
// Mirrors docs/pulses.js; keep both in sync.
type Pulse struct {
	Name             string  `json:"name"`
	Native           string  `json:"native"`
	Region           string  `json:"region"`
	Kcal100Raw       float64 `json:"kcal_100g_raw"`
	Protein100       float64 `json:"protein_100g_raw"`
	Fibre100         float64 `json:"fibre_100g_raw"`
	Iron100Mg        float64 `json:"iron_100g_raw_mg"`
	Calcium100Mg     float64 `json:"calcium_100g_raw_mg"`
	Folate100Ug      float64 `json:"folate_100g_raw_ug,omitempty"` // 0 = not in source
	CookedKcal100    float64 `json:"kcal_100g_cooked,omitempty"`   // 0 = count by dry grams
	CookedProtein100 float64 `json:"protein_100g_cooked,omitempty"`
	Note             string  `json:"note"`
}

var Pulses = []Pulse{
	{"Masoor dal", "मसूर दाल", "Bengal/UP — masoor dal, dal tadka", 322, 24.4, 10.4, 7.06, 44, 50, 116, 9.0,
		"Protein + iron leader among split dals; folate is its weak spot — rotate dals."},
	{"Moong dal (split)", "मूंग दाल · ಹೆಸರು ಬೇಳೆ", "All India — moong dal, pesarattu base", 326, 23.9, 9.4, 3.93, 43, 92, 105, 7.0,
		"Gentlest, quickest dal. Whole moong keeps the coat: 17.0g fibre/100g raw."},
	{"Toor / arhar dal", "तूर दाल · ತೊಗರಿ ಬೇಳೆ", "South/West — sambar, dal fry, varan", 331, 21.7, 9.1, 3.9, 72, 108, 121, 6.8,
		"Sambar dal. Thin sambar = less dal per katori than the dry grams suggest — count dry."},
	{"Chana dal", "चना दाल · ಕಡಲೆ ಬೇಳೆ", "Maharashtra/Bengal — chana dal usal, cholar dal", 329, 21.6, 15.2, 6.08, 46, 182, 164, 8.9,
		"Fibre + folate strong; besan is this dal ground — same dry-weight rule."},
	{"Rajma (red)", "राजमा", "Punjab/J&K — rajma-chawal", 299, 19.9, 16.6, 6.13, 126, 316, 127, 8.7,
		"Folate star. Soak overnight, pressure-cook fully soft — undercooked rajma is unsafe."},
	{"Horse gram (kulthi)", "कुलथी · ಹುರಳಿ", "Karnataka/Tamil Nadu — hurali saaru, kollu rasam", 330, 21.7, 7.9, 8.76, 269, 0, 0, 0,
		"Iron + calcium leader of all IFCT pulses — the underrated women's dal."},
	{"Moth / matki", "मटकी · ಮಡಕೆ ಕಾಳು", "Maharashtra — matki usal, misal", 309, 19.8, 15.1, 7.9, 154, 0, 0, 0,
		"Sprouts beautifully for misal/usal; sprouting also frees its iron."},
	{"Soya bean (whole)", "सोयाबीन", "MP — soya curry, soya chunks (label varies)", 381, 35.6, 21.6, 8.29, 239, 0, 0, 0,
		"Protein outlier, but also fattiest pulse (19.8g fat/100g raw) — portion by dry grams."},
}

const (
	PulseKatoriDryG    = 30 // dry dal in one thick katori (~150g cooked)
	PulseMyPlateDayRaw = 85 // g pulses raw/day, 2000 kcal vegetarian My Plate
	WomenIronRDAMg     = 29 // RDA/EAR 2020
	WomenIronEARMg     = 15
	// ICMR-NIN 2024 average iron per 100g raw food group.
	IronGreens100Raw = 8.07 // fresh weight
	IronPulses100Raw = 6.25 // dry weight
	IronMilk100Raw   = 0.18 // best calcium, poor iron
)

// PulsePortion scales raw values to a dry-gram portion (e.g. 30g katori).
func PulsePortion(p Pulse, dryGrams float64) (kcal, calciumMg, folateUg int, protein, fibre, ironMg float64) {
	f := dryGrams / 100
	return int(math.Round(p.Kcal100Raw * f)), int(math.Round(p.Calcium100Mg * f)),
		int(math.Round(p.Folate100Ug * f)),
		math.Round(p.Protein100*f*10) / 10, math.Round(p.Fibre100*f*10) / 10,
		math.Round(p.Iron100Mg*f*10) / 10
}

// 7-day dal rotation planner (approved idea, 2026-12-31): folate stars
// (rajma/chana) alternate with iron leaders (kulthi/matki/masoor) and
// gentle split dals (moong/toor). Two servings a day, portion in DRY
// grams. Mirrors CF_DAL_ROTATION in docs/pulses.js.
type DalRotationDay struct {
	LunchPulse  string `json:"lunch_pulse"`
	LunchDish   string `json:"lunch_dish"`
	DinnerPulse string `json:"dinner_pulse"`
	DinnerDish  string `json:"dinner_dish"`
	Focus       string `json:"focus"`
	Prep        string `json:"prep"`
	VitaminC    string `json:"vitamin_c"`
}

var DalRotationPlan = []DalRotationDay{
	{"Rajma (red)", "Rajma-chawal + lemon-onion salad", "Moong dal (split)", "Moong dal + roti, ghee tadka",
		"Folate star, gentle evening", "Soak rajma overnight; pressure-cook fully soft", "lemon on the salad"},
	{"Horse gram (kulthi)", "Hurali saaru (Karnataka) + ragi mudde / rice", "Toor / arhar dal", "Sambar + rice, drumstick & vegetables",
		"Iron + calcium leader day", "Soak kulthi overnight, discard soak water", "tomato in the sambar + guava after"},
	{"Chana dal", "Cholar dal (Bengal) / chana dal usal + roti", "Moth / matki", "Sprouted matki usal + bhakri",
		"Folate + fibre, sprouted iron", "Start matki sprouting 1–2 days ahead", "lemon + coriander-green-chilli chutney"},
	{"Masoor dal", "Masoor dal tadka + jeera rice", "Soya bean (whole)", "Soya curry + roti (portion by dry grams)",
		"Split-dal iron + protein outlier", "Soak soya overnight; masoor needs no soak", "amla chutney or orange with the meal"},
	{"Moong dal (split)", "Pesarattu (Andhra) / moong dal + rice", "Chana dal", "Chana dal + methi roti",
		"Light lunch, folate evening", "No soak for split moong; chana dal 1 hour if time", "ginger-lemon in the pesarattu batter plate"},
	{"Moth / matki", "Misal (Maharashtra) — sprouted matki, farsan on top is the treat part", "Rajma (red)", "Rajma + rice, weekend style",
		"Sprout day + folate again", "Sprout matki ahead; soak rajma overnight", "lemon wedge on misal + onion-tomato"},
	{"Horse gram (kulthi)", "Kollu rasam (Tamil Nadu) + rice", "Masoor dal", "Masoor dal + roti, garlic tadka",
		"Iron leaders close the week", "Soak kulthi overnight; rasam is thin — count dry grams", "tamarind-tomato rasam + pineapple/guava"},
}

// DalRotationWeekTotals returns per-day averages from dal alone at the
// given dry grams per serving (two servings/day), plus the week's dry
// shopping grams per pulse. Folate is a lower bound: IFCT folate is
// missing for kulthi/matki/soya.
func DalRotationWeekTotals(dryPerServing float64) (avgProtein, avgIronMg float64, avgFolateKnownUg int, shoppingDryG map[string]float64) {
	byName := map[string]Pulse{}
	for _, p := range Pulses {
		byName[p.Name] = p
	}
	shoppingDryG = map[string]float64{}
	var protein, iron float64
	var folate int
	for _, d := range DalRotationPlan {
		for _, name := range []string{d.LunchPulse, d.DinnerPulse} {
			_, _, f, pr, _, ir := PulsePortion(byName[name], dryPerServing)
			protein += pr
			iron += ir
			folate += f
			shoppingDryG[name] += dryPerServing
		}
	}
	return math.Round(protein/7*10) / 10, math.Round(iron/7*10) / 10,
		int(math.Round(float64(folate) / 7)), shoppingDryG
}
