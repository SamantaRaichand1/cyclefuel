package nutrition

import "strings"

// Exact quantities for every dish, scaled by goal (mirror of cfPortion in
// docs/app.js). Paratha and other oil-fried breads/snacks are labelled
// occasional / treat-leaning — not healthy staples — with a healthier swap
// and a frequency limit. Home measures: pieces, grams, cups/katori, tsp oil.
func dishPortion(dishName string, goal Goal, slot string) (quantity, label, swap string) {
	n := " " + strings.ToLower(dishName) + " "
	g := 1
	if goal == GoalLose {
		g = 0
	} else if goal == GoalGain {
		g = 2
	}
	pick := func(a [3]string) string { return a[g] }
	veg := pick([3]string{"vegetables/salad 200g (half plate)", "vegetables/salad 150-200g", "vegetables/salad 150g"})
	dal := pick([3]string{"dal/protein 1.5 katori (300ml cooked)", "dal/protein 1.5 katori (300ml cooked)", "dal/protein 2 katori (400ml cooked)"})
	has := func(words ...string) bool {
		for _, w := range words {
			if strings.Contains(n, w) {
				return true
			}
		}
		return false
	}
	switch {
	case has("paratha", "parantha", "thepla", "thalipeeth"):
		label = "⚠️ Occasional, treat-leaning — paratha is fried in oil/ghee, so it is not a healthy daily staple. Keep to max 1-2 times/week and count it against your treat budget, not as a health food."
		swap = "Healthier swap most days: dry-roti (no oil) with the same filling, moong-dal chilla (1 tsp oil), or sattu/methi roti roasted dry."
		quantity = pick([3]string{
			"1 small paratha only (60g flour dough, max 1 tsp oil/ghee total for cooking) + curd/soya curd 100g + " + veg,
			"1 medium paratha (80g flour dough, max 1.5 tsp oil/ghee total) + curd/soya curd 100g + " + veg,
			"2 small parathas (60g flour dough each, max 2 tsp oil/ghee total) + curd/soya curd 150g + " + veg})
	case has("puri", "poori", "bhatura", "kachori", "samosa", "pakora", "pakoda", "vada", "bonda", "fritter", "luchi", "kachuri", "nimki", "mathri", "chakli", "murukku", "farsan", "namkeen", "bhujia", "chivda"):
		label = "⚠️ Occasional, treat-leaning — deep-fried. Max 1-2 times/week, inside your treat budget, not a daily staple."
		swap = "Healthier swap most days: roasted chana/makhana 30g, sprout chaat 1 katori (150g), or air-fried/baked version with 1 tsp oil."
		quantity = pick([3]string{
			"2 small pieces (about 60g total) + " + dal + " + " + veg,
			"3 small pieces (about 90g total) + " + dal + " + " + veg,
			"4 small pieces (about 120g total) + " + dal + " + " + veg})
	case has("biryani", "pulao", "pulav", "tehri", "fried rice", "noodles", "chowmein", "thukpa"):
		label = "🍚 Rice/noodle dish — tasty and filling, but easy to overeat; the measured portion below is the point. Oil in cooking: max 1 tsp per person."
		swap = "Lighter swap: half rice + half millets/cauliflower rice, double vegetables, raita instead of extra oil/ghee."
		quantity = pick([3]string{
			"1 cup cooked (150g; 50g raw rice) + raita/curd 100g + " + veg,
			"1.5 cups cooked (225g; 75g raw rice) + raita/curd 100g + " + veg,
			"2 cups cooked (300g; 100g raw rice) + raita/curd 150g + " + veg})
	case has("litti", "baati", "bafla"):
		quantity = pick([3]string{
			"2 small pieces (50g flour dough each, baked, max 1 tsp ghee total — do not dip in ghee) + " + dal + " + chokha/sabzi 150g",
			"2 medium pieces (60g flour dough each, baked, max 1.5 tsp ghee total) + " + dal + " + chokha/sabzi 150g",
			"3 medium pieces (60g flour dough each, baked, max 2 tsp ghee total) + " + dal + " + chokha/sabzi 150g"})
	case has("khichdi", "khichuri", "pongal", "bisi bele", "dalia", "upma", "poha", "chura", "porridge", "kanji", "lapsi"):
		quantity = pick([3]string{
			"1 katori cooked (200g; about 50g raw grain+dal) + 1 tsp ghee/oil max + " + veg + " + curd/soya curd 100g",
			"1.5 katori cooked (300g; about 75g raw grain+dal) + 1 tsp ghee/oil max + " + veg + " + curd/soya curd 100g",
			"2 katori cooked (400g; about 100g raw grain+dal) + 2 tsp ghee/oil + " + veg + " + curd/soya curd 150g"})
	case has("idli", "idly"):
		quantity = pick([3]string{
			"2 idli (about 80g) + sambar 1.5 katori (300ml) + chutney 2 tbsp (30g)",
			"3 idli (about 120g) + sambar 1.5 katori (300ml) + chutney 2 tbsp (30g)",
			"4 idli (about 160g) + sambar 2 katori (400ml) + chutney 3 tbsp (45g)"})
	case has("puttu"):
		quantity = pick([3]string{
			"1 cup puttu (150g cooked; 60g raw rice flour) + kadala/dal 1.5 katori (300ml) + banana 1 small",
			"1.5 cups puttu (225g cooked; 90g raw rice flour) + kadala/dal 1.5 katori (300ml) + banana 1 medium",
			"2 cups puttu (300g cooked; 120g raw rice flour) + kadala/dal 2 katori (400ml) + banana 1 medium"})
	case has("dosa", "dosai", "dose", "pesarattu", "chilla", "cheela", "uttapam", "appam", "paniyaram", "paddu", "akki rotti"):
		quantity = pick([3]string{
			"1 large or 2 small (about 80g batter; max 1 tsp oil total) + sambar/dal 1.5 katori (300ml) + chutney 2 tbsp (30g) + " + veg,
			"2 medium (about 120g batter; max 1.5 tsp oil total) + sambar/dal 1.5 katori (300ml) + chutney 2 tbsp (30g) + " + veg,
			"2 large or 3 medium (about 160g batter; max 2 tsp oil total) + sambar/dal 2 katori (400ml) + chutney 3 tbsp (45g) + " + veg})
	case has("mudde"):
		quantity = pick([3]string{
			"1 ragi mudde (about 150g cooked; 50g ragi flour) + sambar/dal 1.5 katori (300ml) + palya/sabzi 200g",
			"1 large ragi mudde (about 200g cooked; 70g ragi flour) + sambar/dal 1.5 katori (300ml) + palya/sabzi 200g",
			"2 small ragi mudde (about 300g cooked; 100g ragi flour) + sambar/dal 2 katori (400ml) + palya/sabzi 200g"})
	case has("roti", "chapati", "phulka", "bhakri", "pav", "bread", "naan", "kulcha", "missi"):
		if slot == "lunch" || slot == "dinner" {
			quantity = pick([3]string{
				"2 small roti/bhakri (30g flour each, 60g total, dry-roasted, no ghee/oil on top) + " + dal + " + sabzi 200g + salad 100g",
				"2-3 roti/bhakri (30g flour each, 60-90g total, max 1 tsp ghee/oil total if used) + " + dal + " + sabzi 200g + salad 100g",
				"3-4 roti/bhakri (30g flour each, 90-120g total, 1-2 tsp ghee/oil) + " + dal + " + sabzi 200g + salad 100g"})
		} else {
			quantity = pick([3]string{
				"1-2 small roti (30g flour each, dry-roasted, no ghee) + sabzi/dal 1 katori (200g) + " + veg,
				"2 roti (30g flour each, max 1 tsp ghee/oil total) + sabzi/dal 1 katori (200g) + " + veg,
				"3 roti (30g flour each, 1-2 tsp ghee/oil) + sabzi/dal 1.5 katori (300g) + " + veg})
		}
	case has("rice", "bhaat", "chawal", "annam", "sadam", "pakhala"):
		quantity = pick([3]string{
			"1 cup cooked rice (150g; 50g raw) + " + dal + " + sabzi 200g + salad 100g, oil in cooking max 1 tsp",
			"1.5 cups cooked rice (225g; 75g raw) + " + dal + " + sabzi 200g + salad 100g, oil in cooking max 1 tsp",
			"2 cups cooked rice (300g; 100g raw) + " + dal + " + sabzi 200g + salad 100g, oil in cooking 1-2 tsp"})
	case slot == "snack" || has("chaat", "sundal", "usal", "makhana", "sprout", "ladoo", "laddu", "barfi", "halwa", "payasam", "kheer", "jalebi", "mithai"):
		if has("ladoo", "laddu", "barfi", "halwa", "payasam", "kheer", "jalebi", "mithai") {
			label = "🍬 Sweet/treat — planned inside your treat budget, not a health snack. Max 1 small piece on treat days."
			quantity = pick([3]string{
				"1 small piece (30g) or half katori (100ml), inside today's treat budget",
				"1 piece (40g) or half katori (100ml), inside today's treat budget",
				"1-2 small pieces (40-60g) or 1 small katori (150ml), inside today's treat budget"})
		} else {
			quantity = pick([3]string{
				"1 small katori (100-120g) or roasted chana/makhana/peanuts 30g (small handful) + fruit 1 medium (150g); no extra oil/sugar",
				"1 katori (150g) or roasted chana/makhana/peanuts 30-40g + fruit 1 medium (150g)",
				"1.5 katori (200g) or nuts/peanuts 40g + fruit 1 medium (150g) + milk/soya milk 200ml"})
		}
	default:
		quantity = pick([3]string{
			"1.5 katori (300g cooked; max 1 tsp oil/ghee in cooking) + cereal: 2 small roti (60g flour) OR 1 cup cooked rice (150g) + " + veg,
			"1.5-2 katori (300-400g cooked; max 1 tsp oil/ghee) + cereal: 2-3 roti (60-90g flour) OR 1.5 cups cooked rice (225g) + " + veg,
			"2 katori (400g cooked; 1-2 tsp oil/ghee) + cereal: 3-4 roti (90-120g flour) OR 2 cups cooked rice (300g) + " + veg})
	}
	return quantity, label, swap
}
