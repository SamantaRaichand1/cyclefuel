package nutrition

import "math"

// "Greens, honestly" (Day 3 research, 2027-01-01). Raw values are IFCT 2017
// per 100g RAW fresh leaves; greens shrink when cooked, so portions count
// raw bunch weight. Mirrors docs/greens.js; keep both in sync.
type Green struct {
	Name         string  `json:"name"`
	Native       string  `json:"native"`
	Region       string  `json:"region"`
	Kcal100Raw   float64 `json:"kcal_100g_raw"`
	Protein100   float64 `json:"protein_100g_raw"`
	Fibre100     float64 `json:"fibre_100g_raw"`
	Iron100Mg    float64 `json:"iron_100g_raw_mg"`
	Calcium100Mg float64 `json:"calcium_100g_raw_mg"`
	Folate100Ug  float64 `json:"folate_100g_raw_ug,omitempty"` // 0 = not in source
	VitC100Mg    float64 `json:"vitamin_c_100g_raw_mg,omitempty"`
	Note         string  `json:"note"`
}

var Greens = []Green{
	{"Methi (fenugreek leaves)", "मेथी · ಮೆಂತ್ಯ ಸೊಪ್ಪು", "All India — methi thepla, methi dal, aloo methi",
		34, 3.7, 4.9, 5.69, 274, 75, 58,
		"Iron leader of everyday greens, and low oxalate (34mg) — its minerals are freer than palak's."},
	{"Chaulai (amaranth leaves)", "चौलाई · ದಂಟು ಸೊಪ್ಪು", "All India — chaulai saag, dantu soppu palya",
		31, 3.3, 4.4, 4.64, 330, 70, 84,
		"Calcium + vitamin C strong on paper; amaranth carries oxalate, so not all that calcium is absorbed."},
	{"Drumstick leaves (moringa)", "सहजन पत्ता · ನುಗ್ಗೆ ಸೊಪ್ಪು", "South — nugge soppu palya, murungai keerai poriyal",
		67, 6.4, 8.2, 4.56, 314, 43, 108,
		"Protein, fibre, vitamin C and beta-carotene leader here — a tree leaf that eats like a vegetable."},
	{"Palak (spinach)", "पालक · ಪಾಲಕ್", "All India — palak paneer, palak dal",
		24, 2.1, 2.4, 2.95, 82, 142, 30,
		"Folate star, iron/calcium modest — and high oxalate (592mg) locks part of both. Count paneer/milk/ragi for calcium, not palak."},
	{"Sarson (mustard leaves)", "सरसों का साग", "Punjab winter — sarson da saag + makki roti",
		30, 3.5, 3.9, 2.84, 191, 110, 60,
		"Seasonal winter green; long slow cooking is tradition — vitamin C pays for it, so lemon on top helps iron."},
	{"Gongura leaves", "గోంగూర", "Andhra/Telangana — gongura pappu, gongura pachadi",
		36, 1.9, 4.6, 7.65, 145, 0, 0,
		"Iron leader of all 26 IFCT greens (7.65mg/100g raw) — sour leaves, usually eaten with dal."},
	{"Agathi leaves", "அகத்தி கீரை", "Tamil Nadu — agathi keerai poriyal",
		71, 8.0, 8.6, 4.36, 901, 0, 121,
		"Calcium outlier (901mg/100g raw) + most protein of any green — regional, not a daily market green everywhere."},
	{"Bathua leaves", "बथुआ", "North winter — bathua raita, bathua paratha filling",
		28, 2.5, 4.0, 2.66, 211, 0, 0,
		"Winter weed-green, free/cheap in season; rotate it in when palak gets boring."},
}

const (
	GreenHandfulRawG      = 50  // one handful of raw leaves
	GreenMyPlateDayRawG   = 100 // g greens raw/day inside 400g vegetables
	VegetablesDayG        = 400 // 100g greens + 250g other + 50g roots/tubers
	WhatIndiaEatsVegRural = 8.8 // % adults meeting vegetable recommendation
	WhatIndiaEatsVegUrban = 17.0
)

// GreenPortion scales raw-leaf values to a raw bunch weight (e.g. 100g day).
func GreenPortion(g Green, rawGrams float64) (kcal, calciumMg, folateUg int, protein, fibre, ironMg float64) {
	f := rawGrams / 100
	return int(math.Round(g.Kcal100Raw * f)), int(math.Round(g.Calcium100Mg * f)),
		int(math.Round(g.Folate100Ug * f)),
		math.Round(g.Protein100*f*10) / 10, math.Round(g.Fibre100*f*10) / 10,
		math.Round(g.Iron100Mg*f*10) / 10
}

// Bunch-to-katori visual (approved idea, 2027-01-01). IFCT 2017 lists raw
// values only, so shrinkage is a typical kitchen range, not a per-green
// cooked yield: roughly 100-200g raw leaves wilt to about one loosely
// filled 200ml katori of cooked saag. Nutrients stay counted on raw grams.
// Mirrors cfBunchToKatori in docs/greens.js.
const (
	KatoriMl            = 200
	RawPerKatoriLowG    = 100 // loose saag fills a katori sooner
	RawPerKatoriHighG   = 200 // tight-squeezed leaves pack down
	BunchSliderMinRawG  = 50
	BunchSliderMaxRawG  = 200
	BunchSliderStepRawG = 10
)

// BunchToKatori converts a raw bunch weight to a cooked-katori range.
func BunchToKatori(rawGrams float64) (clampedRaw, katorisLow, katorisHigh, katorisTypical float64, myPlateDayPct int) {
	clampedRaw = math.Min(BunchSliderMaxRawG, math.Max(BunchSliderMinRawG, rawGrams))
	katorisLow = clampedRaw / RawPerKatoriHighG
	katorisHigh = clampedRaw / RawPerKatoriLowG
	katorisTypical = (katorisLow + katorisHigh) / 2
	myPlateDayPct = int(math.Round(clampedRaw / GreenMyPlateDayRawG * 100))
	return
}
