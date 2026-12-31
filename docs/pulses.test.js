"use strict";
/* Run: node docs/pulses.test.js — "Dal & pulses, honestly" Day 2 (2026-12-31). */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CF_PULSES, CF_PULSE_PORTIONS, CF_IRON_GROUPS, CF_IRON_RULES,
  CF_DAL_ROTATION, cfPulsePortion, cfDalRotation, cfDalRotationWeek,
  cfRenderDalRotation, cfRenderPulses } = require("./pulses.js");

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
// Dal rotation planner: 7 days x 2 servings, all 8 pulses used, never the
// same pulse twice in a day, folate/iron variety across the week.
assert.strictEqual(CF_DAL_ROTATION.length, 7);
const used = new Set();
for (const d of CF_DAL_ROTATION) {
  assert.notStrictEqual(d.lunch.pulse, d.dinner.pulse, "same dal lunch+dinner");
  used.add(d.lunch.pulse); used.add(d.dinner.pulse);
  assert(d.prep && d.vitC && d.focus, "prep/vitamin C/focus present");
}
assert.strictEqual(used.size, 8, "all 8 pulses in the rotation");
const week = cfDalRotationWeek(0, 30);
assert.deepStrictEqual(week.days.map((d) => d.weekday),
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
// Mon rajma+moong 30g each: 13.2g protein, 3.0mg iron, 123µg folate.
assert.deepStrictEqual([week.days[0].protein, week.days[0].iron,
  week.days[0].folateKnown, week.days[0].folateComplete], [13.2, 3, 123, true]);
// Kulthi day folate is a lower bound (IFCT missing), never claimed complete.
assert.strictEqual(week.days[1].folateComplete, false);
// Week averages from dal alone at 30g servings; shopping dry grams.
assert.deepStrictEqual([week.avgProtein, week.avgIron, week.avgFolateKnown],
  [13.7, 3.9, 60]);
assert.deepStrictEqual([week.shopping["Rajma (red)"],
  week.shopping["Horse gram (kulthi)"], week.shopping["Soya bean (whole)"]],
  [60, 60, 30]);
assert.strictEqual(Object.values(week.shopping).reduce((a, b) => a + b, 0), 420);
// Start-day rotation wraps weekdays; heartier portion scales totals.
assert.deepStrictEqual(cfDalRotation(2, 30).map((d) => d.weekday),
  ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue"]);
assert.strictEqual(cfDalRotation(0, 40)[0].dryGrams, 80);
assert(cfDalRotationWeek(0, 40).avgProtein > week.avgProtein);
// Regional dishes in rotation.
const dishes = CF_DAL_ROTATION.map((d) => d.lunch.dish + d.dinner.dish).join(" ");
for (const hook of ["Rajma-chawal", "Hurali saaru", "Misal", "Kollu rasam", "Pesarattu"])
  assert(dishes.includes(hook), `rotation missing ${hook}`);
// Render; index wires card + script; SW precaches.
const fakeDoc = { els: { "pulses-out": { innerHTML: "" },
    "dal-rotation-out": { innerHTML: "" } },
  getElementById(id) { return this.els[id] || null; } };
assert.strictEqual(cfRenderPulses(fakeDoc), true);
for (const s of ["30g dry", "85g pulses raw", "Raw ≠ cooked", "Move the chai",
  "1 hour", "IFCT 2017", "8.07", 'id="dal-rotation-out"'])
  assert(fakeDoc.els["pulses-out"].innerHTML.includes(s), `render missing ${s}`);
assert.strictEqual(cfRenderDalRotation(fakeDoc, 0, 30), true);
for (const s of ["7-day dal rotation planner", "Rajma-chawal", "Hurali saaru",
  "60g dry", "Week average from dal alone", "13.7g protein", "3.9mg iron",
  "shopping (dry)", "Start day", "30g dry — 1 katori"])
  assert(fakeDoc.els["dal-rotation-out"].innerHTML.includes(s),
    `rotation render missing ${s}`);
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert(html.includes('id="pulses-card"') && html.includes('id="pulses-out"'));
assert(html.includes('src="pulses.js"'));
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
assert(sw.includes("'pulses.js'"), "sw precache pulses.js");

console.log("pulses.test.js OK — 8 pulses IFCT raw, raw≠cooked, " +
  "30g masoor 97kcal/7.3g protein, kulthi iron leader, chai rule, " +
  "7-day dal rotation 13.7g protein/3.9mg iron avg, shopping 420g dry");
