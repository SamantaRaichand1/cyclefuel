package nutrition

import (
	"regexp"
	"strings"
	"testing"
)

func TestDishPortionExactQuantitiesAndParathaLabel(t *testing.T) {
	measure := regexp.MustCompile(`\d.*(g|cup|katori|piece|tsp|ml)`)
	for rid, slots := range DishesByRegion {
		for slot, ds := range slots {
			for _, d := range ds {
				for _, goal := range []Goal{GoalLose, GoalMaintain, GoalGain} {
					q, label, swap := dishPortion(d.Name, goal, slot)
					if !measure.MatchString(q) {
						t.Errorf("%s/%s/%s quantity lacks exact measure: %q", rid, d.Name, goal, q)
					}
					if strings.Contains(strings.ToLower(d.Name), "paratha") {
						if !strings.Contains(label, "Occasional, treat-leaning") ||
							!strings.Contains(label, "not a healthy daily staple") ||
							!strings.Contains(label, "1-2 times/week") || len(swap) < 10 {
							t.Errorf("%s paratha not labelled occasional: %q swap %q", d.Name, label, swap)
						}
					}
				}
			}
		}
	}
	if q, _, _ := dishPortion("Aloo Paratha + Chokha", GoalLose, "breakfast"); !strings.Contains(q, "1 small paratha only (60g") {
		t.Errorf("lose paratha quantity: %q", q)
	}
	lose, _, _ := dishPortion("Dal + Roti", GoalLose, "dinner")
	gain, _, _ := dishPortion("Dal + Roti", GoalGain, "dinner")
	if lose == gain {
		t.Errorf("quantities must scale by goal: %q", lose)
	}
}
