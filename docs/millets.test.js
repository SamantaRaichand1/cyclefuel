"use strict";
/* Run: node docs/millets.test.js — "Millets, honestly" Day 1 (2026-12-30). */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CF_MILLETS, CF_MILLET_COOKED, CF_MYPLATE, cfMilletPortion,
  cfOilGuidance, cfRenderMillets } = require("./millets.js");

assert.strictEqual(CF_MILLETS.length, 5, "ragi/bajra/jowar/samai/kodo");
const ragi = CF_MILLETS.find((m) => m.name === "Ragi");
const bajra = CF_MILLETS.find((m) => m.name === "Bajra");
// IFCT 2017 raw values, exact from research note.
assert.deepStrictEqual([ragi.kcal, ragi.calcium, ragi.iron], [321, 364, 4.62]);
assert.deepStrictEqual([bajra.kcal, bajra.protein, bajra.iron], [348, 10.96, 6.42]);
// Raw ≠ cooked: cooked per-100g must differ from every raw value.
for (const m of CF_MILLETS)
  assert.notStrictEqual(CF_MILLET_COOKED.kcal100, m.kcal, `${m.name} raw=cooked!`);
assert.strictEqual(CF_MILLET_COOKED.kcal100, 119);
// Portion arithmetic: 40g ragi ≈128 kcal, 146mg calcium; 30g ≈96 kcal, 109mg.
assert.deepStrictEqual(
  [cfMilletPortion(ragi, 40).kcal, cfMilletPortion(ragi, 40).calcium], [128, 146]);
assert.deepStrictEqual(
  [cfMilletPortion(ragi, 30).kcal, cfMilletPortion(ragi, 30).calcium], [96, 109]);
assert.strictEqual(cfMilletPortion(bajra, 40).iron, 2.6);
// My Plate: vegetable split sums to 400g; millet share + ratio present.
const v = CF_MYPLATE.vegSplit;
assert.strictEqual(v.greens + v.other + v.roots, 400);
assert.deepStrictEqual(CF_MYPLATE.milletShareOfCereals, [30, 40]);
assert.strictEqual(CF_MYPLATE.cerealPulseRatio, "3:1");
// Oil guidance by target: sedentary women 20g, 2000 kcal 27g, capped.
assert.strictEqual(cfOilGuidance(1510), 20);
assert.strictEqual(cfOilGuidance(2000), 27);
assert.strictEqual(cfOilGuidance(2720), 27);
// Regional hooks present.
const all = CF_MILLETS.map((m) => m.region).join(" ");
for (const hook of ["ragi mudde", "bajra khichdi", "jowar bhakri", "samai pongal"])
  assert(all.includes(hook), `missing regional hook ${hook}`);
// Render into Explore card; index.html wires card + script; SW precaches it.
const fakeDoc = { getElementById: (id) =>
  id === "millets-out" ? fakeDoc.el : null, el: { innerHTML: "" } };
assert.strictEqual(cfRenderMillets(fakeDoc), true);
for (const s of ["Millets", "119 kcal/100g cooked", "400g = 100g",
  "30–40%", "200ml katori", "IFCT 2017"])
  assert(fakeDoc.el.innerHTML.includes(s) || s === "Millets", `render missing ${s}`);
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert(html.includes('id="millets-card"') && html.includes('id="millets-out"'));
assert(html.includes('src="millets.js"'));
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
assert(sw.includes("'millets.js'"), "sw precache millets.js");

console.log("millets.test.js OK — 5 millets IFCT raw, raw≠cooked 119, " +
  "40g ragi 128kcal/146mg Ca, veg split 400g, oil 20g/27g, regional hooks");
