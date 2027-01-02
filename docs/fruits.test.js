"use strict";
/* Run: node docs/fruits.test.js — "Fruits, honestly" Day 4 (2027-01-02). */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CF_FRUITS, CF_FRUIT_PORTIONS, cfFruitPortion,
  cfRenderFruits } = require("./fruits.js");

assert.strictEqual(CF_FRUITS.length, 8);
const by = (n) => CF_FRUITS.find((f) => f.name.startsWith(n));
// IFCT 2017 raw edible values, exact from research.
assert.deepStrictEqual([by("Amla").kcal, by("Amla").fibre, by("Amla").vitC], [24, 7.8, 252]);
assert.deepStrictEqual([by("Guava").kcal, by("Guava").fibre, by("Guava").vitC], [32, 8.6, 214]);
assert.deepStrictEqual([by("Banana").kcal, by("Banana").vitC], [105, 4.8]);
assert.deepStrictEqual([by("Pomegranate").iron, by("Chikoo").fibre], [0.31, 9.6]);
// Leaders: amla vitamin C, chikoo fibre, banana energy (fresh table).
assert.strictEqual(Math.max(...CF_FRUITS.filter((f) => f.vitC).map((f) => f.vitC)), by("Amla").vitC);
assert.strictEqual(Math.max(...CF_FRUITS.map((f) => f.fibre)), by("Chikoo").fibre);
assert.strictEqual(Math.max(...CF_FRUITS.map((f) => f.kcal)), by("Banana").kcal);
// Fresh fruit is never dried-fruit energy.
for (const f of CF_FRUITS) assert(f.kcal <= 105, `${f.name} kcal too high for fresh fruit`);
assert(CF_FRUIT_PORTIONS.driedRaisinsKcal100 > 300 && CF_FRUIT_PORTIONS.datesKcal100 === 320);
// Portion arithmetic vs women's 65mg vitamin C RDA.
assert.strictEqual(cfFruitPortion(by("Guava"), 100).vitCDayPct, 329);
assert.strictEqual(cfFruitPortion(by("Papaya"), 150).kcal, 36);
assert.strictEqual(cfFruitPortion(by("Papaya"), 150).vitC, 65);
assert.strictEqual(cfFruitPortion(by("Pomegranate"), 100).vitC, null);
// My Plate + juice cap + reported intake gap.
assert.deepStrictEqual([CF_FRUIT_PORTIONS.myPlateDayG, CF_FRUIT_PORTIONS.womenVitCRdaMg,
  CF_FRUIT_PORTIONS.juiceFruitMaxLowG, CF_FRUIT_PORTIONS.juiceFruitMaxHighG,
  CF_FRUIT_PORTIONS.avgIntakeGDayReported], [100, 65, 100, 150, 20]);
// Regional hooks.
const all = CF_FRUITS.map((f) => f.region).join(" ");
for (const hook of ["amla rasam", "guava chaat", "Alphonso", "anar dana"])
  assert(all.includes(hook), `missing ${hook}`);
// Render + wiring.
const fakeDoc = { els: { "fruits-out": { innerHTML: "" } },
  getElementById(id) { return this.els[id] || null; } };
assert.strictEqual(cfRenderFruits(fakeDoc), true);
for (const s of ["100g fresh fruit", "whole, not", "20g/day", "Fresh ≠ dried ≠ juice",
  "252mg vitamin C", "0.31mg iron", "IFCT 2017", "100g — My Plate day"])
  assert(fakeDoc.els["fruits-out"].innerHTML.includes(s), `render missing ${s}`);
assert.strictEqual(cfRenderFruits(fakeDoc, 50), true);
assert(fakeDoc.els["fruits-out"].innerHTML.includes("Your portion: 50g"));
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert(html.includes('id="fruits-card"') && html.includes('id="fruits-out"'));
assert(html.includes('src="fruits.js"'));
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
assert(sw.includes("'fruits.js'"), "sw precache fruits.js");
console.log("fruits.test.js OK — 8 fruits IFCT raw, amla/guava vitamin C leaders, chikoo fibre, banana energy, pomegranate iron myth, 100g My Plate day, fresh≠dried≠juice");
