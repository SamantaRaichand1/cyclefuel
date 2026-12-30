package nutrition

import "math"

// "Millets, honestly" (Day 1 research, 2026-12-30). Raw values are
// IFCT 2017 per 100g raw edible portion; cooked plain millet is
// ~119 kcal/100g cooked. Raw and cooked are never the same number.
// Mirrors docs/millets.js; keep both in sync.
type Millet struct {
	Name         string  `json:"name"`
	Native       string  `json:"native"`
	Region       string  `json:"region"`
	Kcal100Raw   float64 `json:"kcal_100g_raw"`
	Protein100   float64 `json:"protein_100g_raw"`
	Fibre100     float64 `json:"fibre_100g_raw"`
	Calcium100Mg float64 `json:"calcium_100g_raw_mg"`
	Iron100Mg    float64 `json:"iron_100g_raw_mg"`
	Note         string  `json:"note"`
}

var Millets = []Millet{
	{"Ragi", "ರಾಗಿ · रागी", "Karnataka — ragi mudde, ragi ambali", 321, 7.16, 11.18, 364, 4.62,
		"Calcium star: 40g flour ≈146mg calcium, ~15% of a woman's 1000mg RDA."},
	{"Bajra", "बाजरा", "Rajasthan/Haryana — bajra khichdi, bajra roti", 348, 10.96, 11.49, 27.35, 6.42,
		"Iron + protein leader of the three big millets; winter-warming."},
	{"Jowar", "ज्वार · ಜೋಳ", "Maharashtra/Karnataka — jowar bhakri, jonna rotte", 334, 9.97, 10.22, 27.60, 3.95,
		"Bhakri flour is counted dry: 1 bhakri from 40g flour ≈134 kcal."},
	{"Samai (little millet)", "சாமை · कुटकी", "Tamil Nadu — samai pongal, samai upma", 346, 10.13, 7.72, 16.06, 1.26,
		"Rice-like small grain; pongal portions by dry grain, not cooked scoop."},
	{"Kodo (varagu)", "வரகு · कोदो", "Tamil Nadu/Chhattisgarh — varagu pongal, kodo khichdi", 332, 8.92, 6.39, 15.27, 2.34,
		"Honest label: good fibre, modest iron/calcium — pair with dal + greens."},
}

// CookedMilletKcal100 is plain cooked millet per 100g cooked —
// deliberately far below every raw value above.
const CookedMilletKcal100 = 119

// My Plate refinements (ICMR-NIN Dietary Guidelines 2024, 2000 kcal ref).
const (
	VegGreensG         = 100 // green leafy
	VegOtherG          = 250
	VegRootsG          = 50 // 100+250+50 = 400g vegetables
	MilletShareMinPct  = 30 // millets 30–40% of cereals by raw weight
	MilletShareMaxPct  = 40
	OilSedentaryWomenG = 20
	Oil2000KcalG       = 27
	GuidelineKatoriMl  = 200 // guideline sample menus use a 200ml katori
)

// MilletPortion scales raw values to a dry flour/grain portion.
func MilletPortion(m Millet, grams float64) (kcal, calciumMg int, protein, fibre, ironMg float64) {
	f := grams / 100
	return int(math.Round(m.Kcal100Raw * f)), int(math.Round(m.Calcium100Mg * f)),
		math.Round(m.Protein100*f*10) / 10, math.Round(m.Fibre100*f*10) / 10,
		math.Round(m.Iron100Mg*f*10) / 10
}

// OilGuidanceG: 20g/day sedentary women, ~27g at 2000 kcal, capped.
func OilGuidanceG(targetKcal int) int {
	if targetKcal <= 1660 {
		return OilSedentaryWomenG
	}
	g := int(math.Round(float64(Oil2000KcalG) * float64(targetKcal) / 2000))
	if g > Oil2000KcalG {
		return Oil2000KcalG
	}
	return g
}
