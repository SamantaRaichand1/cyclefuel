"use strict";
/* Run: node docs/i18n.test.js */
const assert = require("assert");
const i = require("./i18n.js");
// English + all 22 scheduled languages
assert.strictEqual(i.LANGS.length, 23);
const scheduled = ["as","bn","brx","doi","gu","hi","kn","ks","kok","mai","ml","mni","mr","ne","or","pa","sa","sat","sd","ta","te","ur"];
for (const c of scheduled) assert.ok(i.LANGS.some(l => l.code === c), "missing " + c);
// every language has every UI string, non-empty
for (const l of i.LANGS) for (const k of i.KEYS)
  assert.ok(i.STRINGS[l.code] && i.STRINGS[l.code][k], l.code + " missing " + k);
// all 28 states + 8 UTs mapped to a known language
assert.strictEqual(Object.keys(i.STATE_LANG).length, 36);
for (const [state, code] of Object.entries(i.STATE_LANG))
  assert.ok(i.LANGS.some(l => l.code === code), state + " -> unknown " + code);
assert.strictEqual(i.STATE_LANG["Karnataka"], "kn");
assert.strictEqual(i.STATE_LANG["West Bengal"], "bn");
assert.strictEqual(i.STATE_LANG["Kerala"], "ml");
// fallback: unknown language -> Hindi, unknown key -> key itself
assert.strictEqual(i.t("xx", "Age"), i.STRINGS.hi["Age"]);
assert.strictEqual(i.t("ta", "No such key"), "No such key");
// RTL languages flagged
for (const c of ["ur", "sd", "ks"]) assert.ok(i.LANGS.find(l => l.code === c).rtl, c + " rtl");
console.log("i18n.test.js: all assertions passed (23 languages, 36 states/UTs)");
