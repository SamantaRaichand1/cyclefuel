"use strict";
/* CycleFuel vitamin-C-with-dal pairing nudge (approved idea, 2027-01-02).
   Plant iron in dal/pulses absorbs better with vitamin C on the same
   plate (ICMR-NIN Dietary Guidelines 2024 iron-absorption rules, already
   in pulses.js). Pairing quantities use Day 4 IFCT 2017 RAW edible
   values from fruits.js: amla 252mg, guava 214mg, papaya 43.1mg,
   orange/mosambi 42.7mg vitamin C per 100g; women's RDA 65mg/day
   (RDA/EAR 2020). Lemon is suggested as a squeeze with no mg claim —
   no lemon value is in our sourced tables, so none is invented.
   Mirrors internal/nutrition/vitc.go; keep both in sync. */
/* Portions as eaten (raw edible grams). vitCmg/dayPct are arithmetic
   from the IFCT per-100g values above, rounded. */
const CF_VITC_PAIRINGS = [
  { food: "Guava (amrood)", native: "अमरूद · ಸೀಬೆಹಣ್ಣು", grams: 50,
    vitCPer100Mg: 214, vitCmg: 107, dayPct: 165,
    how: "half a medium guava with or just after the meal" },
  { food: "Amla (Indian gooseberry)", native: "आंवला · ನೆಲ್ಲಿಕಾಯಿ", grams: 30,
    vitCPer100Mg: 252, vitCmg: 76, dayPct: 116,
    how: "amla chutney / a few amla pieces — sour, so small is right" },
  { food: "Papaya (ripe)", native: "पपीता · ಪರಂಗಿ ಹಣ್ಣು", grams: 150,
    vitCPer100Mg: 43.1, vitCmg: 65, dayPct: 99,
    how: "a katori of papaya cubes after the meal" },
  { food: "Orange / mosambi", native: "संतरा · ಕಿತ್ತಳೆ / ಮೊಸಂಬಿ", grams: 100,
    vitCPer100Mg: 42.7, vitCmg: 43, dayPct: 66,
    how: "one orange or mosambi, eaten whole in segments — not juice" },
];
const CF_VITC_WOMEN_RDA_MG = 65;
/* Pulse/dal words as they appear in meal items and dish names across
   regions. Word-boundary matched, so "dalia" (broken wheat) and
   "medal" do not count as dal. */
const CF_PULSE_WORDS = ["dal", "daal", "sambar", "rajma", "chole", "chana",
  "chickpea", "chickpeas", "moong", "masoor", "toor", "arhar", "urad",
  "kulthi", "horse gram", "matki", "moth bean", "sprout", "sprouts",
  "sprouted", "usal", "misal", "pesarattu", "lentil", "lentils", "pulse",
  "pulses", "gahat", "bhatt", "lobia", "black-eyed", "soya", "sattu",
  "khichdi", "pappu", "paruppu", "varan", "hurali", "kollu", "besan",
  "dhokla", "churkani", "gatte"];
/* Strong vitamin C foods only. Tomato/onion salad alone does not count:
   its vitamin C is small next to the pairings above, so the nudge
   should still fire. */
const CF_VITC_WORDS = ["lemon", "nimbu", "amla", "guava", "amrood",
  "orange", "mosambi", "papaya", "pineapple", "citrus", "vitamin c",
  "vitamin-c"];
function cfWordHit(text, words) {
  const t = " " + String(text || "").toLowerCase() + " ";
  return words.some((w) => new RegExp(
    "(^|[^a-z])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)")
    .test(t));
}
function cfMealText(m) {
  if (!m) return "";
  const dish = m.dish || {};
  return [(m.items || []).join(" "), dish.name || "", dish.how || "",
    dish.nutrients || ""].join(" ");
}
function cfMealHasPulse(m) { return cfWordHit(cfMealText(m), CF_PULSE_WORDS); }
function cfMealHasVitC(m) { return cfWordHit(cfMealText(m), CF_VITC_WORDS); }
/* Returns "" when the meal has no dal/pulses. When vitamin C is already
   on the plate, confirms the pairing instead of nagging for more. */
function cfVitCNudge(m) {
  if (!cfMealHasPulse(m)) return "";
  if (cfMealHasVitC(m))
    return `<div class="note">✅ <b>Iron helper already on this plate:</b> ` +
      `vitamin C food with the dal/pulses helps plant iron absorb better ` +
      `(ICMR-NIN 2024). Keep chai/coffee at least 1 hour away from this ` +
      `meal — they bind plant iron.</div>`;
  const g = CF_VITC_PAIRINGS[0], a = CF_VITC_PAIRINGS[1];
  return `<div class="note">🍋 <b>Iron helper:</b> this meal has ` +
    `dal/pulses — add vitamin C on the same plate so its plant iron ` +
    `absorbs better. Squeeze <b>½ lemon (nimbu)</b> over the dal/sprouts, ` +
    `or eat <b>${g.grams}g guava (amrood)</b> (~${g.vitCmg}mg vitamin C) ` +
    `/ <b>${a.grams}g amla (आंवला)</b> (~${a.vitCmg}mg) with or just after ` +
    `the meal — a woman's whole day is ${CF_VITC_WOMEN_RDA_MG}mg ` +
    `(IFCT 2017 raw values). Keep chai/coffee ≥1 hour away.</div>`;
}
if (typeof module !== "undefined" && module.exports)
  module.exports = { CF_VITC_PAIRINGS, CF_VITC_WOMEN_RDA_MG,
    CF_PULSE_WORDS, CF_VITC_WORDS, cfMealHasPulse, cfMealHasVitC,
    cfVitCNudge };
