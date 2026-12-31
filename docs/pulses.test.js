"use strict";
/* Run: node docs/pulses.test.js — "Dal & pulses, honestly" Day 2 (2026-12-31). */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CF_PULSES, CF_PULSE_PORTIONS, CF_IRON_GROUPS, CF_IRON_RULES,
  cfPulsePortion, cfRenderPulses } = require("./pulses.js");

assert.strictEqual(CF_PULSES.length, 8, "masoor/moong/toor/chana/rajma/kulthi/matki/soya");
const by = (n) => CF_PULSES.find((p) => p.name.startsWith(n));
// IFCT 2017 raw values, exact from research.
assert.deepStrictEqual([by("Masoor").kcal, by("Masoor").protein, by("Masoor").iron], [322, 24.4, 7.06]);
assert.deepStrictEqual([by("Horse").iron, by("Horse").calcium], [8.76, 269]);
assert.deepStrictEqual([by("Rajma").folate, by("Soya").protein], [316, 35.6]);
// Horse gram is iron+calcium leader; soya protein leader; masoor split-dal leader.
assert.strictEqual(Math.max(...CF_PULSES.map((p) => p.iron)), by("Horse").iron);
assert.strictEqual(Math.max(...CF_PULSES.map((p) => p.protein)), by("Soya").protein);
// Raw ≠ cooked: every cooked per-100g far below its raw per-100g.
for (const p of CF_PULSES)
  if (p.cookedKcal100) {
    assert(p.cookedKcal100 < p.kcal / 2, `${p.name} raw≈cooked!`);
    assert(p.cookedProtein100 < p.protein / 2, `${p.name} protein raw≈cooked!`);
  }
// Katori arithmetic: 30g dry masoor ≈97 kcal, 7.3g protein, 2.1mg iron.
assert.deepStrictEqual(
  [cfPulsePortion(by("Masoor"), 30).kcal, cfPulsePortion(by("Masoor"), 30).protein,
   cfPulsePortion(by("Masoor"), 30).iron], [97, 7.3, 2.1]);
// 85g My Plate day of rajma folate ≈269µg (> 220µg RDA from Day 1 research).
assert.strictEqual(cfPulsePortion(by("Rajma"), 85).folate, 269);
assert.strictEqual(CF_PULSE_PORTIONS.myPlateDayRawG, 85);
// Iron groups: greens > pulses > cereals > milk; exact ICMR-NIN 2024 values.
const iron = Object.fromEntries(CF_IRON_GROUPS.map((g) => [g.group, g.iron100Raw]));
assert.deepStrictEqual([iron["Green leafy vegetables"], iron["Pulses"], iron["Milk"]],
  [8.07, 6.25, 0.18]);
assert.strictEqual(CF_IRON_RULES.womenIronRdaMg, 29);
// Regional hooks present.
const all = CF_PULSES.map((p) => p.region).join(" ");
for (const hook of ["sambar", "rajma-chawal", "hurali saaru", "misal"])
  assert(all.includes(hook), `missing regional hook ${hook}`);
// Render; index wires card + script; SW precaches.
const fakeDoc = { getElementById: (id) =>
  id === "pulses-out" ? fakeDoc.el : null, el: { innerHTML: "" } };
assert.strictEqual(cfRenderPulses(fakeDoc), true);
for (const s of ["30g dry", "85g pulses raw", "Raw ≠ cooked", "Move the chai",
  "1 hour", "IFCT 2017", "8.07"])
  assert(fakeDoc.el.innerHTML.includes(s), `render missing ${s}`);
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert(html.includes('id="pulses-card"') && html.includes('id="pulses-out"'));
assert(html.includes('src="pulses.js"'));
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
assert(sw.includes("'pulses.js'"), "sw precache pulses.js");

console.log("pulses.test.js OK — 8 pulses IFCT raw, raw≠cooked, " +
  "30g masoor 97kcal/7.3g protein, kulthi iron leader, chai rule");
