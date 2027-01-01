"use strict";
/* Run: node docs/greens.test.js — "Greens, honestly" Day 3 (2027-01-01). */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CF_GREENS, CF_GREEN_PORTIONS, CF_BUNCH_KATORI, cfGreenPortion,
  cfBunchToKatori, cfBunchVisualHtml, cfUpdateBunchVisual,
  cfRenderGreens } = require("./greens.js");

assert.strictEqual(CF_GREENS.length, 8);
const by = (n) => CF_GREENS.find((g) => g.name.startsWith(n));
// IFCT 2017 raw values, exact from research.
assert.deepStrictEqual([by("Methi").iron, by("Methi").calcium, by("Methi").oxalate], [5.69, 274, 34]);
assert.deepStrictEqual([by("Palak").kcal, by("Palak").iron, by("Palak").folate, by("Palak").oxalate], [24, 2.95, 142, 592]);
assert.deepStrictEqual([by("Gongura").iron, by("Agathi").calcium, by("Drumstick").vitC], [7.65, 901, 108]);
// Leaders: gongura iron, agathi calcium+protein, palak folate (of listed).
assert.strictEqual(Math.max(...CF_GREENS.map((g) => g.iron)), by("Gongura").iron);
assert.strictEqual(Math.max(...CF_GREENS.map((g) => g.calcium)), by("Agathi").calcium);
assert.strictEqual(Math.max(...CF_GREENS.filter((g) => g.folate).map((g) => g.folate)), by("Palak").folate);
// Greens are low-energy fresh weight, never dry-food numbers.
for (const g of CF_GREENS) assert(g.kcal < 100, `${g.name} kcal too high for fresh leaves`);
// Portion arithmetic: 100g raw methi = 5.7mg iron; 50g palak = 71µg folate.
assert.strictEqual(cfGreenPortion(by("Methi"), 100).iron, 5.7);
assert.strictEqual(cfGreenPortion(by("Palak"), 50).folate, 71);
assert.strictEqual(cfGreenPortion(by("Gongura"), 100).folate, null);
// My Plate + What India Eats gap.
assert.deepStrictEqual([CF_GREEN_PORTIONS.myPlateDayRawG, CF_GREEN_PORTIONS.vegDayG,
  CF_GREEN_PORTIONS.whatIndiaEatsVegMetRuralPct,
  CF_GREEN_PORTIONS.whatIndiaEatsVegMetUrbanPct], [100, 400, 8.8, 17]);
// Regional hooks.
const all = CF_GREENS.map((g) => g.region).join(" ");
for (const hook of ["sarson da saag", "gongura pappu", "agathi keerai", "bathua raita"])
  assert(all.includes(hook), `missing ${hook}`);
// Render + wiring.
const fakeDoc = { els: { "greens-out": { innerHTML: "" } },
  getElementById(id) { return this.els[id] || null; } };
assert.strictEqual(cfRenderGreens(fakeDoc), true);
for (const s of ["100g greens raw", "8.8% rural / 17% urban", "Raw ≠ cooked",
  "901mg calcium", "IFCT 2017", "What India Eats", "100g raw — My Plate day"])
  assert(fakeDoc.els["greens-out"].innerHTML.includes(s), `render missing ${s}`);
assert.strictEqual(cfRenderGreens(fakeDoc, 50), true);
assert(fakeDoc.els["greens-out"].innerHTML.includes("Your portion: 50g raw"));
// Bunch-to-katori visual: typical range, never precise per-green yield.
assert.deepStrictEqual([CF_BUNCH_KATORI.katoriMl, CF_BUNCH_KATORI.sliderMinG,
  CF_BUNCH_KATORI.sliderMaxG], [200, 50, 200]);
assert.deepStrictEqual(cfBunchToKatori(100),
  { rawGrams: 100, katoriMl: 200, katorisLow: 0.5, katorisHigh: 1,
    katorisTypical: 0.75, myPlateDayPct: 100 });
assert.deepStrictEqual([cfBunchToKatori(50).katorisLow,
  cfBunchToKatori(50).katorisHigh, cfBunchToKatori(50).myPlateDayPct],
  [0.25, 0.5, 50]);
assert.deepStrictEqual([cfBunchToKatori(200).katorisLow,
  cfBunchToKatori(200).katorisHigh, cfBunchToKatori(200).myPlateDayPct],
  [1, 2, 200]);
// Slider clamps outside 50-200g.
assert.strictEqual(cfBunchToKatori(10).rawGrams, 50);
assert.strictEqual(cfBunchToKatori(999).rawGrams, 200);
const visual100 = cfBunchVisualHtml(100);
for (const s of ["100g raw bunch", "≈ 0.5–1 katori cooked", "200ml katori",
  "full My Plate greens day", "Typical kitchen range, not an IFCT",
  "Count nutrients on the <b>raw grams</b>", "gongura usually disappears into pappu"])
  assert(visual100.includes(s), `visual missing ${s}`);
assert(cfBunchVisualHtml(200).includes("≈ 1–2 katori cooked"));
assert(cfBunchVisualHtml(50).includes("50% of the 100g My Plate greens day"));
// Slider wiring in the card + live update path.
assert(fakeDoc.els["greens-out"].innerHTML.includes('id="bunch-slider"'));
assert(fakeDoc.els["greens-out"].innerHTML.includes('id="bunch-out"'));
assert(fakeDoc.els["greens-out"].innerHTML.includes("Bunch-to-katori visual"));
const bunchDoc = { els: { "bunch-out": { innerHTML: "" } },
  getElementById(id) { return this.els[id] || null; } };
assert.strictEqual(cfUpdateBunchVisual(bunchDoc, 150), true);
assert(bunchDoc.els["bunch-out"].innerHTML.includes("150g raw bunch"));
assert(bunchDoc.els["bunch-out"].innerHTML.includes("≈ 0.75–1.5 katori cooked"));
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert(html.includes('id="greens-card"') && html.includes('id="greens-out"'));
assert(html.includes('src="greens.js"'));
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
assert(sw.includes("'greens.js'"), "sw precache greens.js");
console.log("greens.test.js OK — 8 greens IFCT raw, gongura iron / agathi calcium / palak folate leaders, 100g My Plate day, What India Eats 8.8%/17% gap, bunch-to-katori 100g raw ≈ 0.5–1 katori typical range");
