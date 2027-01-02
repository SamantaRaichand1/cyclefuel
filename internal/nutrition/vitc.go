package nutrition

import (
	"math"
	"regexp"
	"strings"
)

// Vitamin-C-with-dal pairing nudge (approved idea, 2027-01-02). Plant
// iron in dal/pulses absorbs better with vitamin C on the same plate
// (ICMR-NIN 2024). Quantities use Day 4 IFCT 2017 RAW edible values
// (fruits.go): amla 252mg, guava 214mg, papaya 43.1mg, orange/mosambi
// 42.7mg vitamin C per 100g; women's RDA 65mg/day. Lemon is a squeeze
// with no mg claim (no sourced lemon value). Mirrors docs/vitc.js.
type VitCPairing struct {
	Food         string  `json:"food"`
	Native       string  `json:"native"`
	Grams        float64 `json:"grams_as_eaten"`
	VitCPer100Mg float64 `json:"vitamin_c_100g_raw_mg"`
	How          string  `json:"how"`
}

var VitCPairings = []VitCPairing{
	{"Guava (amrood)", "अमरूद · ಸೀಬೆಹಣ್ಣು", 50, 214,
		"half a medium guava with or just after the meal"},
	{"Amla (Indian gooseberry)", "आंवला · ನೆಲ್ಲಿಕಾಯಿ", 30, 252,
		"amla chutney / a few amla pieces — sour, so small is right"},
	{"Papaya (ripe)", "पपीता · ಪರಂಗಿ ಹಣ್ಣು", 150, 43.1,
		"a katori of papaya cubes after the meal"},
	{"Orange / mosambi", "संतरा · ಕಿತ್ತಳೆ / ಮೊಸಂಬಿ", 100, 42.7,
		"one orange or mosambi, eaten whole in segments — not juice"},
}

// VitCPairingMg returns the portion's vitamin C mg and % of a woman's
// 65mg day, rounded as in docs/vitc.js.
func VitCPairingMg(p VitCPairing) (mg, dayPct int) {
	v := p.VitCPer100Mg * p.Grams / 100
	return int(math.Round(v)), int(math.Round(v / WomenVitCRdaMg * 100))
}

// PulseWords are dal/pulse words as they appear in meal items and dish
// names across regions; word-boundary matched ("dalia" is not dal).
var PulseWords = []string{"dal", "daal", "sambar", "rajma", "chole",
	"chana", "chickpea", "chickpeas", "moong", "masoor", "toor", "arhar",
	"urad", "kulthi", "horse gram", "matki", "moth bean", "sprout",
	"sprouts", "sprouted", "usal", "misal", "pesarattu", "lentil",
	"lentils", "pulse", "pulses", "gahat", "bhatt", "lobia", "black-eyed",
	"soya", "sattu", "khichdi", "pappu", "paruppu", "varan", "hurali",
	"kollu", "besan", "dhokla", "churkani", "gatte"}

// VitCWords are strong vitamin C foods only; tomato/onion salad alone
// does not count, so the nudge still fires.
var VitCWords = []string{"lemon", "nimbu", "amla", "guava", "amrood",
	"orange", "mosambi", "papaya", "pineapple", "citrus", "vitamin c",
	"vitamin-c"}

func wordHit(text string, words []string) bool {
	t := " " + strings.ToLower(text) + " "
	for _, w := range words {
		re := regexp.MustCompile(`(^|[^a-z])` + regexp.QuoteMeta(w) + `([^a-z]|$)`)
		if re.MatchString(t) {
			return true
		}
	}
	return false
}

// MealHasPulse reports whether meal text (items + dish name/how/
// nutrients) contains dal/pulses.
func MealHasPulse(text string) bool { return wordHit(text, PulseWords) }

// MealHasVitC reports whether meal text already has a strong vitamin C
// food on the plate.
func MealHasVitC(text string) bool { return wordHit(text, VitCWords) }

// VitCNudgeKind classifies a meal: "" (no pulses, no nudge), "pair"
// (add vitamin C), or "paired" (vitamin C already on the plate).
func VitCNudgeKind(text string) string {
	if !MealHasPulse(text) {
		return ""
	}
	if MealHasVitC(text) {
		return "paired"
	}
	return "pair"
}
