"use strict";
/* Run: node docs/dishes.test.js — dish library variety + photo estimator. */
const assert = require("assert");
global.CF_DISHES = require("./dishes.js").CF_DISHES;
const { buildPlan, DATA } = require("./app.js");
const { CF_PLATE, cfEstimate } = require("./photo.js");

let total = 0;
for (const [rid, slots] of Object.entries(CF_DISHES))
  for (const [slot, ds] of Object.entries(slots)) {
    assert(ds.length >= 7, `${rid}/${slot} has ${ds.length} dishes`);
    assert.strictEqual(new Set(ds.map(d => d.name)).size, ds.length, `${rid}/${slot} duplicates`);
    for (const d of ds) {
      total++;
      assert(d.name && d.native && d.ingredients && d.how && d.nutrients, `${rid}/${slot} incomplete ${JSON.stringify(d)}`);
    }
  }
assert(total >= 450, `total dishes ${total}`);
assert.strictEqual(Object.keys(CF_DISHES).length, 15);

// 7-day chart: no dish repeats within a slot, for every diet and state.
const base = { age: 28, heightCm: 162, currentKg: 68, goalKg: 60, activity: "light", cycleDay: 24, cycleLength: 28, cravings: [] };
for (const diet of ["vegetarian", "vegan", "eggetarian", "non_vegetarian"])
  for (const state of DATA.states) {
    const p = buildPlan({ ...base, diet, state });
    for (let s = 0; s < 4; s++) {
      const names = p.weekPlan.map(d => d.meals[s].dish.name);
      assert.strictEqual(new Set(names).size, 7, `${diet}/${state}/slot${s} repeats: ${names}`);
    }
    if (diet === "vegetarian" || diet === "vegan")
      for (const d of p.weekPlan) for (const m of d.meals)
        assert(!/[en]/.test(m.dish.tags), `${diet} served ${m.dish.name}`);
  }

// Engine parity with the Go example (Karnataka luteal).
const p = buildPlan({ ...base, diet: "vegetarian", state: "Karnataka", cravings: ["samosa"] });
assert.deepStrictEqual([p.targetCalories, p.nourishingCalories, p.treatCalories], [1510, 1280, 230]);

// Photo estimator: catalogue + portion maths + honest range.
assert(CF_PLATE.length >= 75, `plate catalogue ${CF_PLATE.length}`);
const roti = CF_PLATE.findIndex(f => f[0].startsWith("Roti /"));
const dal = CF_PLATE.findIndex(f => f[0] === "Dal tadka");
const est = cfEstimate([{ i: roti, portion: 2 }, { i: dal, portion: 1 }]);
assert.strictEqual(est.kcal, 95 * 2 + 140);
assert(est.low < est.kcal && est.high > est.kcal, "range must bracket estimate");
assert.strictEqual(cfEstimate([]).kcal, 0);
console.log(`dishes.test.js OK — ${total} dishes, ${CF_PLATE.length} plate foods, no repeats in any 7-day chart`);

// Exact quantities + honest paratha labelling (v0.4.1).
const { cfPortion } = require("./app.js");
for (const [rid, slots] of Object.entries(CF_DISHES))
  for (const [slot, ds] of Object.entries(slots))
    for (const d of ds) for (const goal of ["lose", "maintain", "gain"]) {
      const q = cfPortion(d.name, goal, slot);
      assert(/\d/.test(q.quantity) && /(g|cup|katori|piece|tsp|ml)/.test(q.quantity),
        `${d.name}/${goal} quantity lacks exact measure: ${q.quantity}`);
      if (/paratha/i.test(d.name)) {
        assert(/Occasional, treat-leaning/.test(q.label) && /not a healthy daily staple/.test(q.label)
          && /1-2 times\/week/.test(q.label) && q.swap.length > 10,
          `${d.name} paratha not labelled occasional: ${q.label}`);
      }
    }
assert(/1 small paratha only \(60g/.test(cfPortion("Aloo Paratha + Chokha", "lose", "breakfast").quantity));
assert(/2 small roti/.test(cfPortion("Dal + Roti", "lose", "dinner").quantity));
assert(/1 cup cooked rice \(150g/.test(cfPortion("Fish Curry + Rice", "lose", "lunch").quantity));
assert(cfPortion("Dal + Roti", "gain", "dinner").quantity !== cfPortion("Dal + Roti", "lose", "dinner").quantity,
  "quantities must scale by goal");
for (const state of DATA.states) {
  const plan = buildPlan({ ...base, diet: "vegetarian", state });
  for (const d of plan.weekPlan) for (const m of d.meals)
    assert(m.quantity && m.items.some(i => i.includes("Quantity")), `${state} meal lacks quantity`);
}
console.log("quantities OK — every dish exact measure, paratha occasional/treat-leaning");
