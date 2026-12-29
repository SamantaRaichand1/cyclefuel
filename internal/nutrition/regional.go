package nutrition

import (
	"fmt"
	"sort"
	"strings"
)

// Goal is derived from current vs goal weight. It changes portion guidance
// for the same local dishes: nobody has to abandon their home food to lose,
// maintain or gain weight — the plate proportions change, not the cuisine.
type Goal string

const (
	GoalLose     Goal = "lose"
	GoalMaintain Goal = "maintain"
	GoalGain     Goal = "gain"
)

func goalFor(current, goal float64) Goal {
	switch {
	case goal < current-0.5:
		return GoalLose
	case goal > current+0.5:
		return GoalGain
	default:
		return GoalMaintain
	}
}

// Region is a food culture, not just an administrative boundary. Several
// states share one (e.g. Punjab/Haryana/Delhi), and every Indian state and
// UT maps to exactly one region so a user always finds food from her area.
type Region struct {
	ID      string   `json:"id"`
	Name    string   `json:"name"`
	States  []string `json:"states"`
	Staples []string `json:"staples"`
	// Locally available iron sources — critical in India, where NFHS-5
	// found 57% of women 15-49 anaemic. Paired with vitamin C in plans.
	IronFoods []string `json:"iron_foods"`
	// Exhaustive local food library (v0.3, regional_extra.go).
	Fruits     []string `json:"fruits"`
	Vegetables []string `json:"vegetables"`
	Greens     []string `json:"greens"`
	Pulses     []string `json:"pulses"`
	Grains     []string `json:"grains"`
	NutsSeeds  []string `json:"nuts_seeds"`
	Fermented  []string `json:"fermented"`
	// Slot dishes are plant-based bases; a diet-appropriate local protein
	// is added per user, so vegetarian/vegan/eggetarian/non-vegetarian
	// users in the same state all eat recognisably local food.
	Breakfast []string        `json:"-"`
	Lunch     []string        `json:"-"`
	Snack     []string        `json:"-"`
	Dinner    []string        `json:"-"`
	Protein   map[Diet]string `json:"-"`
	// Local treats with approximate portions, merged into treat options.
	Treats []Treat `json:"-"`
}

func protein(veg, vegan, egg, nonveg string) map[Diet]string {
	return map[Diet]string{Vegetarian: veg, Vegan: vegan, Eggetarian: egg, NonVegetarian: nonveg}
}

var regions = []Region{
	{
		ID: "north-plains", Name: "Punjab, Haryana, Delhi & Himachal",
		States:    []string{"Punjab", "Haryana", "Delhi", "Himachal Pradesh", "Chandigarh"},
		Staples:   []string{"wheat roti", "bajra/makki roti", "rajma", "chole", "sarson/methi saag", "curd & lassi", "seasonal sabzi"},
		IronFoods: []string{"sarson/methi/bathua saag", "rajma & kala chana", "sesame (til) & jaggery", "dates & raisins"},
		Breakfast: []string{"moong-dal chilla with mint chutney + seasonal fruit", "vegetable dalia with peas and peanuts"},
		Lunch:     []string{"sarson or methi saag + makki/bajra roti + onion-tomato salad", "rajma or chole + jeera rice (measured) + big salad"},
		Snack:     []string{"roasted chana + guava or an orange", "sprouted moong chaat with lemon and cucumber"},
		Dinner:    []string{"dal tadka (1 tsp ghee) + seasonal sabzi + roti", "mixed dal + bhindi/gajar-matar sabzi + roti"},
		Protein: protein("paneer or hung curd (100g)", "soya chunks or tofu (80-100g) + peanuts",
			"2-3 eggs", "grilled chicken or fish (120g)"),
		Treats: []Treat{{"Jalebi", "2 small pieces", 160}, {"Sweet lassi", "1 small glass (200ml)", 180}, {"Aloo paratha (small, less ghee)", "half", 190}},
	},
	{
		ID: "up-uttarakhand", Name: "Uttar Pradesh & Uttarakhand",
		States:    []string{"Uttar Pradesh", "Uttarakhand"},
		Staples:   []string{"arhar/urad dal", "tehri", "mandua (ragi) & jhangora (barnyard millet)", "bhatt & gahat dal", "mustard greens", "amla & citrus"},
		IronFoods: []string{"bhatt/gahat dal", "mandua", "methi & chaulai greens", "til-jaggery ladoo (small)"},
		Breakfast: []string{"vegetable tehri or poha with peanuts + fruit", "mandua cheela with mint chutney"},
		Lunch:     []string{"arhar dal + seasonal sabzi + roti/rice + salad with lemon", "bhatt ki churkani or gahat dal + mandua roti + greens"},
		Snack:     []string{"roasted makhana or chana + amla/guava", "sprout chaat with lemon"},
		Dinner:    []string{"urad/masoor dal + aloo-methi or lauki sabzi + roti", "jhangora khichdi with vegetables and dal"},
		Protein:   protein("paneer or curd (100g)", "soya chunks (80g dry) or tofu", "2-3 eggs", "chicken curry (120g, home-style)"),
		Treats:    []Treat{{"Imarti / jalebi", "2 small pieces", 160}, {"Bal mithai", "1 small piece", 140}, {"Sweet chai", "1 cup with sugar", 120}},
	},
	{
		ID: "bihar-jharkhand", Name: "Bihar & Jharkhand",
		States:    []string{"Bihar", "Jharkhand"},
		Staples:   []string{"sattu", "litti (baked, less ghee)", "arhar/masoor dal", "rice", "mustard oil (measured)", "saag & seasonal vegetables", "makhana"},
		IronFoods: []string{"sattu & chana", "saag (sarson, bathua, chaulai)", "sesame & jaggery", "dates"},
		Breakfast: []string{"sattu drink (savoury, lemon & roasted jeera) + fruit", "chura (poha) with peas, peanuts and vegetables"},
		Lunch:     []string{"arhar dal + rice (measured) + seasonal sabzi + salad with lemon", "litti (2, baked) + chokha (brinjal-tomato) + dal"},
		Snack:     []string{"roasted makhana + guava", "sattu laddoo (1 small) or roasted chana"},
		Dinner:    []string{"masoor dal + saag sabzi + roti", "vegetable khichdi + salad + papad (roasted)"},
		Protein:   protein("paneer or curd (100g)", "soya chunks (80g dry)", "2-3 eggs", "fish or chicken curry (120g)"),
		Treats:    []Treat{{"Thekua", "1 piece", 150}, {"Khaja", "1 small piece", 170}, {"Sweet sattu drink", "1 glass", 160}},
	},
	{
		ID: "rajasthan", Name: "Rajasthan",
		States:    []string{"Rajasthan"},
		Staples:   []string{"bajra roti", "ker sangri", "gatte", "moong/moth dal", "chaas", "til & groundnut", "amla & ber"},
		IronFoods: []string{"bajra", "moth & moong dal", "til & jaggery", "ker sangri & greens when available"},
		Breakfast: []string{"moong dal cheela + mint chutney + fruit", "bajra khichdi with vegetables"},
		Lunch:     []string{"dal + bajra roti + ker sangri or seasonal sabzi + chaas/salad", "gatte ki sabzi (steamed gatte) + roti + salad"},
		Snack:     []string{"roasted chana/peanuts (small handful) + ber or guava", "chaas with roasted jeera + makhana"},
		Dinner:    []string{"moong dal + lauki/tori sabzi + bajra roti", "dal baati, lighter: 1 baati + extra dal + salad (skip extra ghee)"},
		Protein:   protein("paneer or curd/chaas (100g/1 glass)", "soya chunks (80g dry) + peanuts", "2-3 eggs", "chicken curry (120g)"),
		Treats:    []Treat{{"Ghevar", "1 small slice", 200}, {"Mawa kachori", "half", 210}, {"Sweet chaas/lassi", "1 small glass", 170}},
	},
	{
		ID: "gujarat", Name: "Gujarat, Daman & Diu",
		States:    []string{"Gujarat", "Dadra and Nagar Haveli and Daman and Diu"},
		Staples:   []string{"thepla", "handvo", "dhokla", "undhiyu vegetables", "tuvar dal", "khichdi", "groundnut & sesame", "chaas"},
		IronFoods: []string{"tuvar & moong dal", "methi thepla", "sesame & groundnut", "dates & figs"},
		Breakfast: []string{"methi thepla (2, less oil) + curd or soya curd + fruit", "vegetable handvo (2 slices) + mint chutney"},
		Lunch:     []string{"tuvar dal + seasonal shaak + roti/rice + salad", "undhiyu-style mixed vegetables + roti + dal"},
		Snack:     []string{"steamed dhokla (3-4 pieces) + mint chutney", "roasted chana + fruit"},
		Dinner:    []string{"khichdi + kadhi-style curd/soya soup + papad (roasted)", "moong dal + bhindi shaak + roti"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "fish or chicken (120g)"),
		Treats:    []Treat{{"Fafda-jalebi", "small portion", 220}, {"Shrikhand", "half katori", 180}, {"Mohanthal", "1 small piece", 160}},
	},
	{
		ID: "central", Name: "Madhya Pradesh & Chhattisgarh",
		States:    []string{"Madhya Pradesh", "Chhattisgarh"},
		Staples:   []string{"poha", "dal bafla (lighter)", "bhutte ka kees", "arhar/moong dal", "jowar roti", "seasonal greens", "mahua-season fruits & ber"},
		IronFoods: []string{"arhar & masoor dal", "jowar", "greens (chaulai, methi)", "til & jaggery"},
		Breakfast: []string{"Indori poha with peas, peanuts and lemon + fruit", "moong cheela + chutney"},
		Lunch:     []string{"dal + jowar/wheat roti + seasonal sabzi + salad", "dal bafla, lighter: 1 bafla + extra dal + salad, ghee measured"},
		Snack:     []string{"bhutte ka kees (small katori, less oil)", "roasted chana + guava/ber"},
		Dinner:    []string{"masoor dal + lauki/beans sabzi + roti", "vegetable khichdi + salad"},
		Protein:   protein("paneer or curd (100g)", "soya chunks (80g dry)", "2-3 eggs", "chicken/fish curry (120g)"),
		Treats:    []Treat{{"Jalebi with poha", "2 small pieces", 160}, {"Malpua", "1 small", 190}, {"Sweet chai", "1 cup", 120}},
	},
	{
		ID: "maharashtra-goa", Name: "Maharashtra & Goa",
		States:    []string{"Maharashtra", "Goa"},
		Staples:   []string{"jowar/bajra bhakri", "pithla", "misal (sprouts)", "usal", "kokum & solkadhi", "coconut (measured)", "seasonal vegetables", "fish on the coast"},
		IronFoods: []string{"matki & moong usal", "jowar/bajra bhakri", "drumstick & greens", "sesame & groundnut"},
		Breakfast: []string{"kanda poha with peanuts and lemon + fruit", "thalipeeth (multigrain, 1-2, less oil) + curd/soya curd"},
		Lunch:     []string{"pithla + jowar bhakri + thecha (small) + salad", "usal or misal (sprouts, less oil/farsan) + pav/roti (measured)"},
		Snack:     []string{"roasted chana or makhana + fruit", "solkadhi (small glass) + roasted peanuts (small handful)"},
		Dinner:    []string{"dal + seasonal bhaji + bhakri/roti", "vegetable khichdi + salad + roasted papad"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "fish curry or chicken (120g)"),
		Treats:    []Treat{{"Vada pav", "half", 180}, {"Modak", "1 piece", 150}, {"Bebinca", "1 small slice", 190}},
	},
	{
		ID: "karnataka", Name: "Karnataka",
		States:    []string{"Karnataka"},
		Staples:   []string{"ragi", "akki rotti", "bisi bele bath", "idli/dose", "avarekai & sprouts", "sambar vegetables", "curd rice (measured)", "banana & seasonal fruit"},
		IronFoods: []string{"ragi", "avarekai & horse gram", "drumstick & greens", "sesame & jaggery"},
		Breakfast: []string{"idli (3) + sambar + coconut chutney (2 tbsp)", "ragi dose or akki rotti + vegetable sagu"},
		Lunch:     []string{"bisi bele bath (measured) + raita/salad + papad (roasted)", "rice or ragi mudde + sambar + palya (vegetables) + salad"},
		Snack:     []string{"sprouted horse gram/avarekai chaat with lemon", "roasted chana + banana or guava"},
		Dinner:    []string{"ragi mudde or dosa + dal/sambar + vegetables", "vegetable khichdi (millet) + salad"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "chicken or fish curry (120g)"),
		Treats:    []Treat{{"Mysore pak", "1 small piece", 170}, {"Filter coffee with sugar", "1 cup", 110}, {"Obbattu/holige", "half", 190}},
	},
	{
		ID: "kerala", Name: "Kerala & Lakshadweep",
		States:    []string{"Kerala", "Lakshadweep"},
		Staples:   []string{"puttu & kadala", "appam & stew", "avial/thoran", "kappa (tapioca)", "banana & jackfruit", "coconut (measured)", "fish on the coast"},
		IronFoods: []string{"kadala (black chana)", "moringa & greens", "sesame & jaggery", "dates"},
		Breakfast: []string{"puttu (1 cup) + kadala curry", "appam (2) + vegetable stew"},
		Lunch:     []string{"rice (measured) + sambar + thoran/avial + salad", "kappa (small portion) + dal or fish-curry-style gravy + vegetables"},
		Snack:     []string{"roasted chana + banana", "sprout chaat with lemon"},
		Dinner:    []string{"chapati or appam + vegetable stew/dal + thoran", "millet khichdi + vegetables"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "fish curry, sardines/mackerel (120g)"),
		Treats:    []Treat{{"Unniyappam", "2 pieces", 160}, {"Palada payasam", "half katori", 180}, {"Banana fritter (pazham pori)", "half", 170}},
	},
	{
		ID: "tamil-nadu", Name: "Tamil Nadu & Puducherry",
		States:    []string{"Tamil Nadu", "Puducherry"},
		Staples:   []string{"idli/dosai", "pongal", "sambar & rasam", "kootu & poriyal", "millets (thinai, varagu, samai)", "curd", "banana & seasonal fruit"},
		IronFoods: []string{"horse gram & black chana sundal", "moringa & greens", "ragi & millets", "sesame & jaggery"},
		Breakfast: []string{"idli (3) + sambar + chutney (2 tbsp)", "ven pongal (measured, less ghee) + sambar"},
		Lunch:     []string{"rice or millet (measured) + sambar + poriyal + rasam + salad", "millet rice + kootu + vegetables + curd/soya curd"},
		Snack:     []string{"sundal (chana/horse gram) with lemon", "roasted makhana + fruit"},
		Dinner:    []string{"dosai (2) + sambar + vegetables", "millet khichdi + rasam + poriyal"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "fish or chicken curry (120g)"),
		Treats:    []Treat{{"Filter coffee with sugar", "1 cup", 110}, {"Mysore pak / adhirasam", "1 small piece", 170}, {"Sweet pongal", "half katori", 190}},
	},
	{
		ID: "deccan", Name: "Andhra Pradesh & Telangana",
		States:    []string{"Andhra Pradesh", "Telangana"},
		Staples:   []string{"rice & millets", "pappu (dal)", "gongura & greens", "pesarattu", "sambar/rasam", "groundnut & sesame", "tamarind & lemon"},
		IronFoods: []string{"gongura & greens", "pesarattu/moong", "horse gram", "sesame & jaggery"},
		Breakfast: []string{"pesarattu (2) + ginger chutney + fruit", "idli (3) + sambar + chutney (2 tbsp)"},
		Lunch:     []string{"rice or millet (measured) + pappu + vegetable curry + salad", "jowar roti + dal + gongura/greens curry"},
		Snack:     []string{"roasted chana/peanuts (small handful) + guava", "sprout chaat with lemon"},
		Dinner:    []string{"millet khichdi + rasam + vegetables", "roti + dal + seasonal curry"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "chicken or fish curry (120g)"),
		Treats:    []Treat{{"Double ka meetha", "half katori", 200}, {"Pootharekulu", "1 piece", 150}, {"Sweet chai/coffee", "1 cup", 120}},
	},
	{
		ID: "bengal-odisha", Name: "West Bengal & Odisha",
		States:    []string{"West Bengal", "Odisha"},
		Staples:   []string{"rice", "dalma & dal", "posto (poppy seed, measured)", "shukto & seasonal vegetables", "mustard oil (measured)", "fish", "pakhala (fermented rice, measured)"},
		IronFoods: []string{"masoor & arhar dal", "greens (palong, lal shaak)", "sesame & jaggery", "dates"},
		Breakfast: []string{"vegetable poha/chirer pulao with peanuts + fruit", "idli or upma + sambar/chutney"},
		Lunch:     []string{"rice (measured) + dal/dalma + seasonal sabzi + salad with lemon", "pakhala (measured rice) + dalma + vegetables"},
		Snack:     []string{"roasted chana/makhana + fruit", "sprout chaat with lemon"},
		Dinner:    []string{"roti + dal + shukto/mixed vegetables", "vegetable khichdi + salad"},
		Protein:   protein("paneer/chhena or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "fish curry, rohu/ilish-seasonal (120g)"),
		Treats:    []Treat{{"Mishti doi", "half katori", 150}, {"Rosogolla", "1 piece", 140}, {"Chhena poda", "1 small slice", 190}},
	},
	{
		ID: "northeast", Name: "Assam & the North-East",
		States:    []string{"Assam", "Arunachal Pradesh", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Tripura", "Sikkim"},
		Staples:   []string{"rice (measured)", "dal & black gram", "fermented soybean (axone, small amounts)", "bamboo shoot & seasonal greens", "sesame", "citrus & pineapple", "fish"},
		IronFoods: []string{"black gram & dal", "greens & moringa", "sesame", "dates & raisins"},
		Breakfast: []string{"rice flakes/poha with vegetables and peanuts + fruit", "millet or rice porridge + sprouts"},
		Lunch:     []string{"rice (measured) + dal + seasonal greens/vegetables + salad with lemon", "rice + vegetable stew with bamboo shoot + dal"},
		Snack:     []string{"roasted chana + pineapple/citrus", "sprout chaat with lemon"},
		Dinner:    []string{"roti or rice (measured) + dal + vegetables", "vegetable soup + dal + small rice portion"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu or fermented soybean (small portion)", "2-3 eggs", "fish curry (120g)"),
		Treats:    []Treat{{"Pitha", "1 piece", 150}, {"Sweet rice pudding", "half katori", 180}, {"Sweet chai", "1 cup", 120}},
	},
	{
		ID: "himalayan", Name: "Jammu & Kashmir and Ladakh",
		States:    []string{"Jammu and Kashmir", "Ladakh"},
		Staples:   []string{"rajma", "haak & greens", "rice/roti", "barley & buckwheat", "apricot & walnut", "kahwa", "seasonal vegetables"},
		IronFoods: []string{"rajma & black gram", "haak/greens", "dried apricot & dates", "sesame"},
		Breakfast: []string{"vegetable dalia or barley porridge + walnuts (small handful) + fruit", "moong cheela + chutney"},
		Lunch:     []string{"rajma + rice (measured) + haak/greens + salad with lemon", "dal + roti + seasonal vegetables"},
		Snack:     []string{"roasted chana + dried apricots (4-5)", "kahwa (unsweetened) + roasted makhana"},
		Dinner:    []string{"dal + greens sabzi + roti", "thukpa-style vegetable soup with noodles (measured) + dal"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "chicken or fish (120g)"),
		Treats:    []Treat{{"Sweet kahwa", "1 cup", 90}, {"Shufta", "small portion", 200}, {"Apricot dessert", "half katori", 160}},
	},
	{
		ID: "islands", Name: "Andaman & Nicobar Islands",
		States:    []string{"Andaman and Nicobar Islands"},
		Staples:   []string{"rice (measured)", "coconut (measured)", "banana & papaya", "tapioca/yam", "dal", "fish & seafood"},
		IronFoods: []string{"dal & chana", "greens & moringa", "sesame & jaggery", "dates"},
		Breakfast: []string{"idli/upma + sambar + fruit", "banana + sprouts + coconut chutney (2 tbsp)"},
		Lunch:     []string{"rice (measured) + dal + vegetable curry + salad with lemon", "tapioca/yam (small portion) + dal + greens"},
		Snack:     []string{"roasted chana + papaya/banana", "sprout chaat with lemon"},
		Dinner:    []string{"roti/rice (measured) + dal + vegetables", "vegetable soup + dal + small rice portion"},
		Protein:   protein("paneer or curd (100g)", "soya chunks/tofu (80-100g)", "2-3 eggs", "fish curry (120g)"),
		Treats:    []Treat{{"Coconut sweet", "1 small piece", 150}, {"Banana fritter", "half", 170}, {"Sweet chai", "1 cup", 120}},
	},
}

var stateAliases = map[string]string{
	"orissa": "odisha", "uttaranchal": "uttarakhand", "pondicherry": "puducherry",
	"j&k": "jammu and kashmir", "jammu & kashmir": "jammu and kashmir",
	"nct of delhi": "delhi", "new delhi": "delhi",
	"andaman & nicobar islands": "andaman and nicobar islands",
	"andaman and nicobar":       "andaman and nicobar islands",
	"daman and diu":             "dadra and nagar haveli and daman and diu",
	"dadra and nagar haveli":    "dadra and nagar haveli and daman and diu",
	"telengana":                 "telangana", "chattisgarh": "chhattisgarh",
}

func normaliseState(s string) string {
	s = strings.ToLower(strings.Join(strings.Fields(strings.TrimSpace(s)), " "))
	if a, ok := stateAliases[s]; ok {
		return a
	}
	return s
}

// RegionForState resolves a state/UT name (case-insensitive, common aliases
// accepted). Empty state returns the pan-India default (north-plains dishes
// are widely available; the plan still labels the region honestly).
func RegionForState(state string) (Region, string, error) {
	if strings.TrimSpace(state) == "" {
		return regions[0], "", nil
	}
	want := normaliseState(state)
	for _, r := range regions {
		for _, s := range r.States {
			if normaliseState(s) == want {
				return r, s, nil
			}
		}
	}
	return Region{}, "", fmt.Errorf("state %q not recognised; use an Indian state/UT name, e.g. Karnataka, Bihar, Kerala (see GET /api/regions)", state)
}

// Regions returns the public catalogue (states, staples, iron foods).
func Regions() []Region {
	out := make([]Region, len(regions))
	copy(out, regions)
	sort.Slice(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out
}

// AllStates lists every state/UT covered, for UI dropdowns.
func AllStates() []string {
	var out []string
	for _, r := range regions {
		out = append(out, r.States...)
	}
	sort.Strings(out)
	return out
}

func portionGuide(goal Goal, slot string) string {
	switch goal {
	case GoalLose:
		return "Lose: keep the dish, shrink the cereal (rice/roti/bread) by about one-third, double the vegetables/salad, keep dal/protein full, oil/ghee measured (1 tsp per dish). You should still leave the table full."
	case GoalGain:
		return "Gain: keep the dish, add one extra cereal portion plus 1 tsp ghee/oil or a handful of peanuts/coconut, and finish the protein. Add a milk/soya-milk or peanut-butter snack if appetite is low — gain slowly, mostly muscle with strength training."
	default:
		return "Maintain: standard home portions — cereal about 1/4 of the plate, protein/dal 1/4, vegetables/salad 1/2 (ICMR-NIN My Plate proportions), oil measured."
	}
}

func cycleNote(phase Phase, r Region) string {
	switch phase {
	case Menstrual:
		return "Period days: add a local iron food (" + strings.Join(r.IronFoods, ", ") + ") with lemon/amla/citrus for absorption; keep tea/coffee 1-2 hours away from iron-rich meals."
	case Luteal:
		return "Luteal: complex carbs + calcium/magnesium (curd/milk or fortified soya, banana, nuts/seeds, whole grains) steady cravings; your planned treat is already in today's budget."
	case Follicular:
		return "Follicular: energy is rising — fermented foods (curd, idli/dosa batter, pakhala, kanji) and protein-first breakfasts build the habit now."
	default:
		return "Ovulation: appetite often dips — keep meals fresh and protein-anchored, hydrate well, do not force extra food."
	}
}

var mealSlots = []string{"breakfast", "lunch", "snack", "dinner"}

// dishPoolFor returns diet-appropriate dishes for a slot with remembered
// dislikes removed. It never silently re-serves a disliked dish; only if
// every diet-appropriate dish is disliked does it fall back to that pool,
// because a plan still has to contain a meal.
func dishPoolFor(r Region, in Input, slot string) []Dish {
	disliked := map[string]bool{}
	for _, d := range in.DislikedDishes {
		disliked[strings.ToLower(strings.TrimSpace(d))] = true
	}
	var dietPool, pool []Dish
	for _, d := range DishesByRegion[r.ID][slot] {
		ok := false
		switch in.Diet {
		case NonVegetarian:
			ok = true
		case Eggetarian:
			ok = !strings.Contains(d.Tags, "n")
		case Vegan:
			ok = strings.Contains(d.Tags, "v") && !strings.ContainsAny(d.Tags, "Den")
		default: // vegetarian
			ok = !strings.ContainsAny(d.Tags, "en")
		}
		if !ok {
			continue
		}
		dietPool = append(dietPool, d)
		if !disliked[strings.ToLower(d.Name)] {
			pool = append(pool, d)
		}
	}
	if len(pool) > 0 {
		return pool
	}
	return dietPool
}

// dishAssignments picks the dish for every day/slot of the week.
//
// Why rebuilding used to give the same result: selection was purely
// deterministic — pool[(cycleDay-1+dayOffset)%len(pool)] — so identical
// inputs always landed on identical dishes. Input.Variant is the explicit
// rebuild/shuffle counter: each rebuild rotates every slot by a different
// step, so every meal changes while calories/protein (computed before dish
// selection) stay identical. Input.MealSwaps swaps one meal, preferring a
// dish not already used that week; when the pool is exactly the 7 dishes in
// the chart it exchanges with another day, preserving the no-repeat week.
func dishAssignments(r Region, in Input) [7]map[string]*Dish {
	var byDay [7]map[string]*Dish
	for i := range byDay {
		byDay[i] = map[string]*Dish{}
	}
	for _, slot := range mealSlots {
		pool := dishPoolFor(r, in, slot)
		if len(pool) == 0 {
			continue
		}
		// Seeded Fisher-Yates permutation (mirrors docs/app.js): P(n,7)
		// ordered weeks per slot, no short repeat cycle.
		slotIdx := 0
		for i, sl := range mealSlots {
			if sl == slot {
				slotIdx = i
			}
		}
		seed := uint32(in.Variant)*2654435761 + uint32(slotIdx)*40503 + uint32(in.CycleDay)*97
		rnd := func() float64 {
			seed += 0x6D2B79F5
			t := seed
			t = (t ^ (t >> 15)) * (t | 1)
			t ^= t + (t^(t>>7))*(t|61)
			return float64(t^(t>>14)) / 4294967296.0
		}
		perm := make([]int, len(pool))
		for i := range perm {
			perm[i] = i
		}
		for i := len(perm) - 1; i > 0; i-- {
			j := int(rnd() * float64(i+1))
			perm[i], perm[j] = perm[j], perm[i]
		}
		idx := make([]int, 7)
		for day := 0; day < 7; day++ {
			idx[day] = perm[day%len(perm)]
		}
		for day := 0; day < 7; day++ {
			count := in.MealSwaps[fmt.Sprintf("%d:%s", day, slot)]
			if count <= 0 || len(pool) < 2 {
				continue
			}
			used := map[int]bool{}
			for _, v := range idx {
				used[v] = true
			}
			var unused []int
			for k := 1; k < len(pool); k++ {
				cand := (idx[day] + k) % len(pool)
				if !used[cand] {
					unused = append(unused, cand)
				}
			}
			if count <= len(unused) {
				idx[day] = unused[count-1]
			} else if other := (day + count - len(unused)) % 7; other != day {
				// Ran out of unused dishes (or pool is exactly the week's
				// 7): exchange with another day so the week stays
				// repeat-free and every extra swap still changes this meal.
				idx[day], idx[other] = idx[other], idx[day]
			}
		}
		for day := 0; day < 7; day++ {
			d := pool[idx[day]]
			byDay[day][slot] = &d
		}
	}
	return byDay
}

// localMeals builds the 4-meal day from the region's dishes, using the
// rebuild/swap/dislike-aware assignments for that day.
func localMeals(r Region, in Input, goal Goal, phase Phase, nourishing, protein, carbs, day int, assigned map[string]*Dish) []Meal {
	pick := func(opts []string) string { return opts[(in.CycleDay-1+day)%len(opts)] }
	prot := r.Protein[in.Diet]
	split := func(share float64) int {
		v := int(float64(nourishing)*share/10+0.5) * 10
		return v
	}
	note := cycleNote(phase, r)
	mk := func(name string, share float64, protShare int, slot string, legacy []string, extra string, why string) Meal {
		dish := assigned[slot]
		dishName := pick(legacy)
		if dish != nil {
			dishName = dish.Name
		}
		quantity, healthLabel, healthierSwap := dishPortion(dishName, goal, slot)
		var items []string
		if dish != nil {
			items = []string{dish.Name + " (" + dish.Native + ") — " + dish.Ingredients,
				"⚖️ Quantity (" + string(goal) + "): " + quantity, "Protein: " + prot}
			if in.Diet == Vegan && strings.Contains(dish.Tags, "d") {
				items = append(items, "Vegan swap: curd/milk/ghee -> soya curd / oil")
			}
		} else {
			items = []string{dishName, "⚖️ Quantity (" + string(goal) + "): " + quantity, "Protein: " + prot}
		}
		if healthLabel != "" {
			items = append(items, healthLabel, healthierSwap)
		}
		if extra != "" {
			items = append(items, extra)
		}
		nutrients := mealNutrients(name, phase, r, in.Diet)
		if dish != nil {
			nutrients = append(strings.Split(dish.Nutrients, ", "), nutrients...)
		}
		return Meal{Name: name, Slot: slot, Calories: split(share), ProteinG: protein * protShare / 100,
			CarbsG: carbs * protShare / 100,
			Items:  items, Dish: dish, Why: why, LocalIngredients: r.Staples,
			PortionGuide: portionGuide(goal, name), Quantity: quantity,
			HealthLabel: healthLabel, HealthierSwap: healthierSwap, CycleNote: note,
			Nutrients: nutrients}
	}
	return []Meal{
		mk("Breakfast", 0.27, 30, "breakfast", r.Breakfast, "Tea/coffee with little or no sugar",
			"Local breakfast + protein first: steadies blood sugar and cravings all day."),
		mk("Lunch", 0.35, 35, "lunch", r.Lunch, "Salad/vegetables to fill half the plate",
			"The biggest meal, from your own region's kitchen — protein + fibre + volume."),
		mk("Planned snack", 0.13, 10, "snack", r.Snack, "",
			"A planned 4-5pm snack prevents the 7pm binge, especially in the luteal phase."),
		mk("Dinner", 0.25, 25, "dinner", r.Dinner, "",
			"Lighter than lunch, still protein-anchored so you do not wake up ravenous."),
	}
}

// IndiaContext puts the plan next to Indian reference values so users can
// see where the numbers come from. Sources are cited in
// docs/india-nutrition-data.md.
type IndiaContext struct {
	ReferenceWomanKcal map[string]int `json:"reference_woman_kcal"` // ICMR-NIN 2020, 55kg woman
	ProteinRDAGPerKg   float64        `json:"protein_rda_g_per_kg"`
	IronRDAMg          int            `json:"iron_rda_mg"`
	CalciumRDAMg       int            `json:"calcium_rda_mg"`
	SaltMaxG           int            `json:"salt_max_g"`
	AddedSugarMaxG     int            `json:"added_sugar_max_g"`  // <5% of target energy
	OilGuideG          int            `json:"oil_guide_g"`        // scaled from 27g per 2000 kcal
	MyPlateRawGrams    map[string]int `json:"my_plate_raw_grams"` // scaled ICMR-NIN My Plate
	AsianBMINote       string         `json:"asian_bmi_note"`
	PopulationNote     string         `json:"population_note"`
	CerealPulseRatio   string         `json:"cereal_pulse_ratio"`
}

func indiaContext(target int) IndiaContext {
	scale := float64(target) / 2000
	round5 := func(v float64) int { return int(v*scale/5+0.5) * 5 }
	return IndiaContext{
		ReferenceWomanKcal: map[string]int{"sedentary": 1660, "moderate": 2130, "heavy": 2720},
		ProteinRDAGPerKg:   0.83,
		IronRDAMg:          29,
		CalciumRDAMg:       1000,
		SaltMaxG:           5,
		AddedSugarMaxG:     target * 5 / 100 / 4,
		OilGuideG:          int(27*scale + 0.5),
		MyPlateRawGrams: map[string]int{
			"cereals_millets": round5(250), "pulses": round5(85),
			"milk_curd_ml": round5(300), "vegetables_greens": round5(400),
			"fruits": round5(100), "nuts_seeds": round5(35), "fats_oils": int(27*scale + 0.5),
		},
		AsianBMINote:     "For Indians/Asians, BMI 18.5-22.9 is the healthy range, 23-27.4 overweight and 27.5+ obese (lower cut-offs than Western tables); waist above 80 cm in women adds risk. BMI is a screening tool, not a diagnosis.",
		PopulationNote:   "NFHS-5 (2019-21): 57% of Indian women aged 15-49 were anaemic and 24% were overweight or obese, while underweight persists — India carries under- and over-nutrition together. That is why every plan here protects iron, protein and calcium at any calorie level.",
		CerealPulseRatio: "ICMR-NIN: combine cereals and pulses about 3:1 (raw weight) for complete protein; milk/curd or soya improves it further. Vegetarian plans here follow that pattern with local dals.",
	}
}
