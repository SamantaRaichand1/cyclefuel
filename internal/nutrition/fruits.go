package nutrition

import "math"

// "Fruits, honestly" (Day 4 research, 2027-01-02). Values are IFCT 2017
// per 100g RAW edible portion; portions are edible grams as eaten.
// Fresh != dried != juice: dried fruit runs 306-320 kcal/100g, juice
// loses fibre. Mirrors docs/fruits.js; keep both in sync.
type Fruit struct {
	Name         string  `json:"name"`
	Native       string  `json:"native"`
	Region       string  `json:"region"`
	Kcal100Raw   float64 `json:"kcal_100g_raw"`
	Protein100   float64 `json:"protein_100g_raw"`
	Fibre100     float64 `json:"fibre_100g_raw"`
	Iron100Mg    float64 `json:"iron_100g_raw_mg"`
	Calcium100Mg float64 `json:"calcium_100g_raw_mg"`
	VitC100Mg    float64 `json:"vitamin_c_100g_raw_mg,omitempty"` // 0 = not in source
	Note         string  `json:"note"`
}

var Fruits = []Fruit{
	{"Amla (Indian gooseberry)", "आंवला · ನೆಲ್ಲಿಕಾಯಿ", "All India winter — amla murabba, amla chutney, amla rasam",
		24, 0.3, 7.8, 1.25, 20, 252,
		"Vitamin C leader of all 44 IFCT fruits (252mg/100g) — even 30g covers a woman's 65mg day. Sour, so small portions are the point."},
	{"Guava (amrood)", "अमरूद · ಸೀಬೆಹಣ್ಣು", "All India — guava chaat with chilli-salt, amrood sabzi",
		32, 1.4, 8.6, 0.32, 19, 214,
		"Cheapest vitamin C + fibre combo: one 100g guava = 214mg vitamin C (3x a woman's day) and 8.6g fibre for 32 kcal."},
	{"Papaya (ripe)", "पपीता · ಪರಂಗಿ ಹಣ್ಣು", "All India — papaya cubes with lemon, raw papaya sabzi",
		24, 0.4, 2.8, 0.23, 15, 43.1,
		"Volume fruit: a 150g katori of cubes is only ~36 kcal with ~65mg vitamin C — a full woman's day."},
	{"Orange / mosambi", "संतरा · ಕಿತ್ತಳೆ / ಮೊಸಂಬಿ", "Nagpur oranges, mosambi in the south — eaten whole, segments",
		37, 0.7, 1.3, 0.81, 20, 42.7,
		"Whole segments keep the fibre juice throws away; mosambi pulp is similar (27 kcal, 47mg vitamin C per 100g)."},
	{"Mango (ripe, seasonal)", "आम · ಮಾವಿನಹಣ್ಣು", "Summer — Alphonso, Kesar, Banganapalli, Himsagar by region",
		42, 0.5, 1.9, 0.51, 16, 33,
		"Beta-carotene star of this table (~1,168µg/100g, variety-dependent); enjoy in season at the 100g portion, not as aamras by the glass."},
	{"Banana (ripe)", "केला · ಬಾಳೆಹಣ್ಣು", "All India — elaichi/robusta; raw banana is a vegetable, not this",
		105, 1.2, 1.9, 0.28, 5, 4.8,
		"Most energy-dense fresh fruit here (105 kcal/100g) and almost no vitamin C — filling and handy, not a vitamin C food."},
	{"Chikoo (sapota)", "चीकू · ಚಿಕ್ಕು", "West/south — eaten ripe and soft, sapota shake (treat-leaning)",
		73, 0.9, 9.6, 0.49, 18, 0,
		"Fibre leader of all 44 IFCT fruits (9.6g/100g) but sweet and energy-dense for fresh fruit — portion it."},
	{"Pomegranate (anar)", "अनार · ದಾಳಿಂಬೆ", "Maharashtra/Karnataka — anar dana chaat, raita topping",
		55, 1.3, 2.8, 0.31, 11, 0,
		"Honest label: not an iron food (0.31mg/100g) despite the red colour and the myth — enjoy it as fruit, count dal/greens for iron."},
}

const (
	FruitMyPlateDayG      = 100 // g fresh fruit/day, whole not juice
	WomenVitCRdaMg        = 65  // RDA/EAR 2020
	JuiceFruitMaxLowG     = 100 // occasional juice from no more than
	JuiceFruitMaxHighG    = 150 // 100-150g fruit (ICMR-NIN 2024)
	DriedRaisinsKcal100   = 306
	DatesKcal100          = 320
	FruitAvgIntakeGDayRep = 20 // reported average, GBD diet analysis
)

// FruitPortion scales raw edible values to an eaten portion in grams.
func FruitPortion(f Fruit, grams float64) (kcal, vitCMg, vitCDayPct int, fibre, ironMg float64) {
	k := grams / 100
	vitCMg = int(math.Round(f.VitC100Mg * k))
	return int(math.Round(f.Kcal100Raw * k)), vitCMg,
		int(math.Round(f.VitC100Mg * k / WomenVitCRdaMg * 100)),
		math.Round(f.Fibre100*k*10) / 10, math.Round(f.Iron100Mg*k*100) / 100
}
