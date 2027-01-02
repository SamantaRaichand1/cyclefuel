"use strict";
/* Run: node docs/vitc.test.js — vitamin-C-with-dal nudge (2027-01-02). */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CF_VITC_PAIRINGS, CF_VITC_WOMEN_RDA_MG, cfMealHasPulse,
  cfMealHasVitC, cfVitCNudge } = require("./vitc.js");
const { CF_FRUITS } = require("./fruits.js");

// Pairing arithmetic must match Day 4 IFCT raw values in fruits.js.
assert.strictEqual(CF_VITC_WOMEN_RDA_MG, 65);
for (const p of CF_VITC_PAIRINGS) {
  const fruit = CF_FRUITS.find((f) => p.food.startsWith(f.name.split(" ")[0]));
  assert(fruit, `no fruits.js entry for ${p.food}`);
  assert.strictEqual(p.vitCPer100Mg, fruit.vitC, `${p.food} vitC/100g drift`);
  assert.strictEqual(p.vitCmg, Math.round(p.vitCPer100Mg * p.grams / 100),
    `${p.food} portion mg`);
  assert.strictEqual(p.dayPct,
    Math.round(p.vitCPer100Mg * p.grams / 100 / CF_VITC_WOMEN_RDA_MG * 100),
    `${p.food} day %`);
}
assert.deepStrictEqual(CF_VITC_PAIRINGS.map((p) => [p.grams, p.vitCmg]),
  [[50, 107], [30, 76], [150, 65], [100, 43]]);

// Pulse detection across regional names; no substring false positives.
for (const item of ["dal tadka (1 tsp ghee) + roti", "rajma-chawal",
  "hurali saaru + ragi mudde", "sprouted matki usal", "toor sambar + rice",
  "pesarattu with ginger", "gongura pappu + rice", "moong dal cheela"])
  assert(cfMealHasPulse({ items: [item] }), `pulse missed: ${item}`);
for (const item of ["vegetable dalia with peas", "grilled chicken + salad",
  "banana + milk", "poha with peanuts"])
  assert(!cfMealHasPulse({ items: [item] }), `false pulse: ${item}`);
assert(cfMealHasPulse({ items: ["rice"], dish: { name: "Kollu rasam",
  how: "horse gram broth", nutrients: "iron" } }));

// Vitamin C detection: strong foods only, tomato salad does not count.
assert(cfMealHasVitC({ items: ["sprout chaat with lemon"] }));
assert(cfMealHasVitC({ items: ["roasted chana + guava"] }));
assert(!cfMealHasVitC({ items: ["dal + onion-tomato salad"] }));

// Nudge behaviour: silent without pulses, pairing ask, already-paired ok.
assert.strictEqual(cfVitCNudge({ items: ["banana + milk"] }), "");
const ask = cfVitCNudge({ items: ["masoor dal tadka + jeera rice"] });
for (const s of ["Iron helper", "½ lemon (nimbu)", "50g guava (amrood)",
  "107mg vitamin C", "30g amla", "76mg", "65mg", "IFCT 2017",
  "chai/coffee ≥1 hour"])
  assert(ask.includes(s), `nudge missing ${s}`);
const ok = cfVitCNudge({ items: ["rajma-chawal + lemon-onion salad"] });
assert(ok.includes("already on this plate") && ok.includes("1 hour"));
assert(!ok.includes("50g guava"), "already-paired must not nag for more");

// Wiring: script loaded before app.js, precached, used on meal cards.
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
assert(html.includes('src="vitc.js"'), "index loads vitc.js");
assert(html.indexOf('src="vitc.js"') < html.indexOf('src="app.js"'),
  "vitc.js must load before app.js");
const sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
assert(sw.includes("'vitc.js'"), "sw precache vitc.js");
const app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
assert((app.match(/cfVitCNudge\(m\)/g) || []).length >= 2,
  "nudge on today meal cards and 7-day chart");
console.log("vitc.test.js OK — dal/pulse detection (regional names, no dalia false positive), IFCT pairing quantities, already-paired confirmation, wired into meal cards + 7-day chart");
