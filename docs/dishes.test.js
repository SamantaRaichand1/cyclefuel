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

// Rebuild/shuffle, per-meal swap, remembered dislikes (v0.5.1).
// Selection was deterministic, so identical inputs served identical meals.
{
  const inp = { ...base, diet: "vegetarian", state: "Karnataka", cravings: ["samosa"] };
  const orig = buildPlan(inp);
  const again = buildPlan(inp);
  assert.deepStrictEqual(again.meals.map(m => m.dish.name), orig.meals.map(m => m.dish.name),
    "baseline is deterministic (the reported same-result behaviour)");
  const sameNumbers = p => {
    assert.deepStrictEqual([p.targetCalories, p.nourishingCalories, p.treatCalories, p.macros],
      [orig.targetCalories, orig.nourishingCalories, orig.treatCalories, orig.macros]);
    p.meals.forEach((m, i) => assert.deepStrictEqual([m.calories, m.proteinG],
      [orig.meals[i].calories, orig.meals[i].proteinG], "meal kcal/protein must not change"));
  };
  const noRepeats = p => {
    for (let s = 0; s < 4; s++)
      assert.strictEqual(new Set(p.weekPlan.map(d => d.meals[s].dish.name)).size, 7,
        `slot ${s} repeats after rebuild/swap`);
  };
  let prev = orig;
  for (const variant of [1, 2, 3]) {
    const p = buildPlan({ ...inp, variant });
    sameNumbers(p); noRepeats(p);
    p.meals.forEach((m, i) => assert.notStrictEqual(m.dish.name, prev.meals[i].dish.name,
      `shuffle ${variant} meal ${i} unchanged`));
    prev = p;
  }
  // Shuffle keeps no-repeat weeks for every diet/state.
  for (const diet of ["vegetarian", "vegan", "eggetarian", "non_vegetarian"])
    for (const state of DATA.states) noRepeats(buildPlan({ ...base, diet, state, variant: 1 }));
  // Swap one meal at a time (today + mid-week), twice each.
  for (const [slotIdx, slot] of ["breakfast", "lunch", "snack", "dinner"].entries()) {
    const p = buildPlan({ ...inp, mealSwaps: { ["0:" + slot]: 1 } });
    sameNumbers(p); noRepeats(p);
    assert.notStrictEqual(p.meals[slotIdx].dish.name, orig.meals[slotIdx].dish.name, `swap ${slot}`);
    p.meals.forEach((m, i) => { if (i !== slotIdx)
      assert.strictEqual(m.dish.name, orig.meals[i].dish.name, `swap ${slot} changed meal ${i}`); });
    const p2 = buildPlan({ ...inp, mealSwaps: { ["0:" + slot]: 2 } });
    noRepeats(p2);
    assert.notStrictEqual(p2.meals[slotIdx].dish.name, p.meals[slotIdx].dish.name,
      `second swap ${slot} must change again`);
  }
  const mid = buildPlan({ ...inp, mealSwaps: { "3:lunch": 1 } });
  noRepeats(mid);
  assert.notStrictEqual(mid.weekPlan[3].meals[1].dish.name, orig.weekPlan[3].meals[1].dish.name);
  assert.deepStrictEqual(mid.meals.map(m => m.dish.name),
    mid.weekPlan[0].meals.map(m => m.dish.name), "today == day 1 of chart");
  // Dislikes: never served again, including after shuffling.
  const disliked = orig.meals.map(m => m.dish.name);
  for (const extra of [{}, { variant: 2 }]) {
    const p = buildPlan({ ...inp, ...extra, dislikedDishes: disliked });
    sameNumbers(p);
    for (const d of p.weekPlan) for (const m of d.meals)
      assert(!disliked.includes(m.dish.name), `disliked ${m.dish.name} served`);
  }
  console.log("rebuild OK — shuffle changes every meal, swaps keep week unique, dislikes never served, kcal/protein unchanged");
}
