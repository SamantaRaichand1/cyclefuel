"use strict";
/* Run: node docs/ui.test.js — tabbed UI: Today / 7-day / Explore / Track.
   Guards the redesign: every pre-existing feature id still exists exactly
   once, each lives in the right panel, and tab switching works. */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
const { TABS, activate, fromHash } = require("./ui.js");

assert.deepStrictEqual(TABS, ["today", "week", "explore", "track"]);
assert.strictEqual(fromHash("#week"), "week");
assert.strictEqual(fromHash("#bogus"), "today");
assert.strictEqual(fromHash(""), "today");

// Every feature id from the old single-scroll page survives, exactly once.
const OLD_IDS = ["btn","budget","budget-out","disc","err","f","grocery","ics-btn",
  "install","install-btn","install-hint","install-x","lang-select","lang-wrap",
  "last-period","out","plate-add","plate-ai","plate-ai-endpoint","plate-ai-key",
  "plate-ai-model","plate-ai-remember","plate-card","plate-foods","plate-items",
  "plate-photo","plate-presets","plate-preview","plate-search","plate-status",
  "plate-total","print-btn","regions","remind-btn","remind-out","share-card",
  "share-wa","state","trk-history","trk-mood","trk-plus","trk-save",
  "trk-sleep","trk-water"];
for (const id of OLD_IDS) {
  const n = html.split(`id="${id}"`).length - 1;
  assert.strictEqual(n, 1, `id ${id} appears ${n} times`);
}
// Form fields unchanged (engine + features depend on these names).
for (const name of ["age","height_cm","current_weight_kg","goal_weight_kg",
  "activity","cycle_day","cycle_length","diet","state","waist_cm","pcos","cravings"])
  assert(html.includes(`name="${name}"`), `missing form field ${name}`);

// Panels: right content in the right tab, only Today visible first.
function panel(name) {
  const start = html.indexOf(`id="panel-${name}"`);
  assert(start > 0, `panel ${name} missing`);
  const rest = html.slice(start);
  const next = rest.indexOf('id="panel-', 10);
  return next > 0 ? rest.slice(0, next) : rest;
}
assert(panel("today").includes('id="f"') && panel("today").includes('id="out"')
  && panel("today").includes('id="share-card"'), "today panel content");
assert(panel("week").includes('id="week-out"') && panel("week").includes('id="grocery"')
  && panel("week").includes('id="budget-out"'), "week panel content");
assert(panel("explore").includes('id="explore-out"') && panel("explore").includes('id="plate-card"')
  && panel("explore").includes('id="regions"'), "explore panel content");
assert(panel("track").includes('id="trk-water"') && panel("track").includes('id="last-period"'),
  "track panel content");
assert(!/id="panel-today"[^>]*hidden/.test(html), "today must start visible");
for (const t of ["week", "explore", "track"])
  assert(new RegExp(`id="panel-${t}"[^>]*hidden`).test(html), `${t} must start hidden`);
for (const t of TABS)
  assert(html.includes(`data-tab="${t}"`) && html.includes(`aria-controls="panel-${t}"`),
    `tab ${t} wiring`);
// Mobile bottom bar + print shows everything.
assert(/@media\(max-width:820px\)[\s\S]*?\.tabs\{position:fixed/.test(html), "mobile bottom tabs");
assert(html.includes(".panel[hidden]{display:block}"), "print shows all panels");
assert(html.includes('src="ui.js"'), "ui.js loaded");

// Tab switching against a fake DOM.
const els = {};
for (const t of TABS) {
  els["panel-" + t] = { hidden: t !== "today" };
  els["tab-" + t] = { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } };
}
const fakeDoc = { getElementById: (id) => els[id] || null };
assert.strictEqual(activate("week", fakeDoc), true);
assert.strictEqual(els["panel-week"].hidden, false);
assert.strictEqual(els["panel-today"].hidden, true);
assert.strictEqual(els["tab-week"].attrs["aria-selected"], "true");
assert.strictEqual(els["tab-today"].attrs["aria-selected"], "false");
assert.strictEqual(activate("nope", fakeDoc), false);
assert.strictEqual(els["panel-week"].hidden, false, "bad tab must not blank the page");

// Render split: today / week / explore written separately, nothing dropped.
for (const marker of ['id="week-out"', 'id="explore-out"', "cycle-progress",
  "mealCard", "data-goto=\"week\"", "data-goto=\"explore\"",
  "Pick your treat", "Your 7-day chart", "Focus this phase",
  "Nutrients from food", "Indian reference values", "Stay full, not hungry",
  "Everything from your region", "Rebuild / shuffle plan", "Swap this meal",
  "Don't like — never show", "cf-disliked-dishes", "data-plan-action", "keepTab"])
  assert(app.includes(marker) || html.includes(marker), `render missing ${marker}`);
// Engine parity inputs untouched by the redesign.
const { buildPlan } = require("./app.js");
global.CF_DISHES = require("./dishes.js").CF_DISHES;
const p = buildPlan({ age: 28, heightCm: 162, currentKg: 68, goalKg: 60,
  activity: "light", cycleDay: 24, cycleLength: 28, diet: "vegetarian",
  state: "Karnataka", cravings: ["samosa"] });
assert.deepStrictEqual([p.targetCalories, p.nourishingCalories, p.treatCalories], [1510, 1280, 230]);
assert.strictEqual(p.cycleDay, 24); assert.strictEqual(p.cycleLength, 28);

console.log("ui.test.js OK — 4 tabs, all 44 old feature ids preserved, rebuild/swap/dislike controls, parity 1510=1280+230");
