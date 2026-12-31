"use strict";
/* CycleFuel "Dal & pulses, honestly" (Day 2 research, 2026-12-31).
   Raw values: IFCT 2017 per 100g raw/dry edible portion. Cooked plain
   boiled pulses ~105-164 kcal/100g cooked (USDA boiled, no fat) — raw
   299-381 kcal/100g dry is NEVER the cooked number. Count dal by the dry
   grams that went into the pot, divided by katoris served.
   Iron absorption: ICMR-NIN Dietary Guidelines for Indians 2024. */
const CF_PULSES = [
  { name: "Masoor dal", native: "मसूर दाल", region: "Bengal/UP — masoor dal, dal tadka",
    kcal: 322, protein: 24.4, fibre: 10.4, iron: 7.06, calcium: 44, folate: 50,
    cookedKcal100: 116, cookedProtein100: 9.0,
    note: "Protein + iron leader among split dals; folate is its weak spot — rotate dals." },
  { name: "Moong dal (split)", native: "मूंग दाल · ಹೆಸರು ಬೇಳೆ", region: "All India — moong dal, pesarattu base",
    kcal: 326, protein: 23.9, fibre: 9.4, iron: 3.93, calcium: 43, folate: 92,
    cookedKcal100: 105, cookedProtein100: 7.0,
    note: "Gentlest, quickest dal. Whole moong keeps the coat: 17.0g fibre/100g raw." },
  { name: "Toor / arhar dal", native: "तूर दाल · ತೊಗರಿ ಬೇಳೆ", region: "South/West — sambar, dal fry, varan",
    kcal: 331, protein: 21.7, fibre: 9.1, iron: 3.9, calcium: 72, folate: 108,
    cookedKcal100: 121, cookedProtein100: 6.8,
    note: "Sambar dal. Thin sambar = less dal per katori than the dry grams suggest — count dry." },
  { name: "Chana dal", native: "चना दाल · ಕಡಲೆ ಬೇಳೆ", region: "Maharashtra/Bengal — chana dal usal, cholar dal",
    kcal: 329, protein: 21.6, fibre: 15.2, iron: 6.08, calcium: 46, folate: 182,
    cookedKcal100: 164, cookedProtein100: 8.9,
    note: "Fibre + folate strong; besan is this dal ground — same dry-weight rule." },
  { name: "Rajma (red)", native: "राजमा", region: "Punjab/J&K — rajma-chawal",
    kcal: 299, protein: 19.9, fibre: 16.6, iron: 6.13, calcium: 126, folate: 316,
    cookedKcal100: 127, cookedProtein100: 8.7,
    note: "Folate star. Soak overnight, pressure-cook fully soft — undercooked rajma is unsafe." },
  { name: "Horse gram (kulthi)", native: "कुलथी · ಹುರಳಿ", region: "Karnataka/Tamil Nadu — hurali saaru, kollu rasam",
    kcal: 330, protein: 21.7, fibre: 7.9, iron: 8.76, calcium: 269, folate: null,
    cookedKcal100: null, cookedProtein100: null,
    note: "Iron + calcium leader of all IFCT pulses — the underrated women's dal." },
  { name: "Moth / matki", native: "मटकी · ಮಡಕೆ ಕಾಳು", region: "Maharashtra — matki usal, misal",
    kcal: 309, protein: 19.8, fibre: 15.1, iron: 7.9, calcium: 154, folate: null,
    cookedKcal100: null, cookedProtein100: null,
    note: "Sprouts beautifully for misal/usal; sprouting also frees its iron." },
  { name: "Soya bean (whole)", native: "सोयाबीन", region: "MP — soya curry, soya chunks (label varies)",
    kcal: 381, protein: 35.6, fibre: 21.6, iron: 8.29, calcium: 239, folate: null,
    cookedKcal100: null, cookedProtein100: null,
    note: "Protein outlier, but also fattiest pulse (19.8g fat/100g raw) — portion by dry grams." },
];
/* One home katori of thick dal ≈ 30g dry dal cooked up to ~150g, before
   tadka oil (1 tsp oil ≈ +45 kcal on top). My Plate day: 85g pulses raw
   at 2,000 kcal vegetarian (55g + 70g egg/meat in the non-veg plate). */
const CF_PULSE_PORTIONS = { katoriDryG: 30, katoriCookedG: 150,
  myPlateDayRawG: 85, tadkaTspKcal: 45 };
/* ICMR-NIN 2024 average iron per 100g RAW food group. Honest caveat:
   greens are fresh weight (mostly water, eaten 100g/day), pulses/nuts are
   dry — compare portions, not just this table. Milk: best calcium, poor iron. */
const CF_IRON_GROUPS = [
  { group: "Green leafy vegetables", iron100Raw: 8.07 },
  { group: "Nuts", iron100Raw: 6.58 },
  { group: "Pulses", iron100Raw: 6.25 },
  { group: "Millets", iron100Raw: 3.20 },
  { group: "Cereals", iron100Raw: 2.73 },
  { group: "Fish & sea foods", iron100Raw: 2.16 },
  { group: "Meat & poultry", iron100Raw: 1.49 },
  { group: "Milk", iron100Raw: 0.18 },
];
const CF_IRON_RULES = {
  helpers: ["Vitamin C on the same plate: lemon on dal/sprouts, amla or coriander-green-chilli chutney, guava/orange/pineapple with the meal",
    "Sprout or ferment: sprouted moong/matki, idli/dosa/dhokla batter",
    "Soak whole pulses 6–12 hours, discard soak water, pressure-cook until fully soft (cuts phytate, the mineral blocker)"],
  blockers: ["Tea/coffee with or just after a meal binds plant iron — keep at least 1 hour away from main meals (ICMR-NIN 2024)"],
  womenIronRdaMg: 29, womenIronEarMg: 15, // RDA/EAR 2020, from Day 1
};
/* 7-day dal rotation planner (approved idea, 2026-12-31): folate stars
   (rajma 316µg, chana 182µg /100g raw) alternate with iron leaders
   (kulthi 8.76mg, matki 7.9mg, masoor 7.06mg) and gentle split dals
   (moong/toor), so no single dal carries the week. Two servings a day;
   portion is DRY grams per serving. Folate is null in IFCT for
   kulthi/matki/soya, so folate totals are "at least" the known sum. */
const CF_DAL_ROTATION = [
  { lunch: { pulse: "Rajma (red)", dish: "Rajma-chawal + lemon-onion salad" },
    dinner: { pulse: "Moong dal (split)", dish: "Moong dal + roti, ghee tadka" },
    focus: "Folate star, gentle evening", prep: "Soak rajma overnight; pressure-cook fully soft",
    vitC: "lemon on the salad" },
  { lunch: { pulse: "Horse gram (kulthi)", dish: "Hurali saaru (Karnataka) + ragi mudde / rice" },
    dinner: { pulse: "Toor / arhar dal", dish: "Sambar + rice, drumstick & vegetables" },
    focus: "Iron + calcium leader day", prep: "Soak kulthi overnight, discard soak water",
    vitC: "tomato in the sambar + guava after" },
  { lunch: { pulse: "Chana dal", dish: "Cholar dal (Bengal) / chana dal usal + roti" },
    dinner: { pulse: "Moth / matki", dish: "Sprouted matki usal + bhakri" },
    focus: "Folate + fibre, sprouted iron", prep: "Start matki sprouting 1–2 days ahead",
    vitC: "lemon + coriander-green-chilli chutney" },
  { lunch: { pulse: "Masoor dal", dish: "Masoor dal tadka + jeera rice" },
    dinner: { pulse: "Soya bean (whole)", dish: "Soya curry + roti (portion by dry grams)" },
    focus: "Split-dal iron + protein outlier", prep: "Soak soya overnight; masoor needs no soak",
    vitC: "amla chutney or orange with the meal" },
  { lunch: { pulse: "Moong dal (split)", dish: "Pesarattu (Andhra) / moong dal + rice" },
    dinner: { pulse: "Chana dal", dish: "Chana dal + methi roti" },
    focus: "Light lunch, folate evening", prep: "No soak for split moong; chana dal 1 hour if time",
    vitC: "ginger-lemon in the pesarattu batter plate" },
  { lunch: { pulse: "Moth / matki", dish: "Misal (Maharashtra) — sprouted matki, farsan on top is the treat part" },
    dinner: { pulse: "Rajma (red)", dish: "Rajma + rice, weekend style" },
    focus: "Sprout day + folate again", prep: "Sprout matki ahead; soak rajma overnight",
    vitC: "lemon wedge on misal + onion-tomato" },
  { lunch: { pulse: "Horse gram (kulthi)", dish: "Kollu rasam (Tamil Nadu) + rice" },
    dinner: { pulse: "Masoor dal", dish: "Masoor dal + roti, garlic tadka" },
    focus: "Iron leaders close the week", prep: "Soak kulthi overnight; rasam is thin — count dry grams",
    vitC: "tamarind-tomato rasam + pineapple/guava" },
];
const CF_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function cfPulseByName(name) { return CF_PULSES.find((p) => p.name === name); }
/* Rotate the plan so it can start on any weekday (0 = Mon). Portion is
   dry grams per serving; two servings a day. */
function cfDalRotation(startWeekday, dryPerServing) {
  const start = ((startWeekday || 0) % 7 + 7) % 7;
  const dry = dryPerServing || CF_PULSE_PORTIONS.katoriDryG;
  return CF_DAL_ROTATION.map((d, i) => {
    const meals = [d.lunch, d.dinner].map((m) => ({
      ...m, portion: cfPulsePortion(cfPulseByName(m.pulse), dry),
    }));
    const folateKnown = meals.reduce((s, m) =>
      s + (m.portion.folate == null ? 0 : m.portion.folate), 0);
    return { weekday: CF_WEEKDAYS[(start + i) % 7], ...d, meals,
      dryGrams: dry * 2,
      kcal: meals.reduce((s, m) => s + m.portion.kcal, 0),
      protein: +(meals.reduce((s, m) => s + m.portion.protein, 0)).toFixed(1),
      iron: +(meals.reduce((s, m) => s + m.portion.iron, 0)).toFixed(1),
      folateKnown,
      folateComplete: meals.every((m) => m.portion.folate != null) };
  });
}
function cfDalRotationWeek(startWeekday, dryPerServing) {
  const days = cfDalRotation(startWeekday, dryPerServing);
  const dry = dryPerServing || CF_PULSE_PORTIONS.katoriDryG;
  const shopping = {};
  for (const d of days) for (const m of d.meals)
    shopping[m.pulse] = (shopping[m.pulse] || 0) + dry;
  const avg = (f) => +(days.reduce((s, d) => s + f(d), 0) / 7).toFixed(1);
  return { days, shopping,
    avgProtein: avg((d) => d.protein), avgIron: avg((d) => d.iron),
    avgFolateKnown: Math.round(days.reduce((s, d) => s + d.folateKnown, 0) / 7) };
}
function cfRenderDalRotation(doc, startWeekday, dryPerServing) {
  const el = (doc || document).getElementById("dal-rotation-out");
  if (!el) return false;
  const today = (new Date().getDay() + 6) % 7; // Mon = 0
  const start = startWeekday == null ? today : startWeekday;
  const dry = dryPerServing || CF_PULSE_PORTIONS.katoriDryG;
  const week = cfDalRotationWeek(start, dry);
  const dayOpts = CF_WEEKDAYS.map((w, i) =>
    `<option value="${i}"${i === start ? " selected" : ""}>${w}</option>`).join("");
  const portionOpts = [[25, "25g dry — lighter"], [30, "30g dry — 1 katori"],
    [40, "40g dry — hearty"]].map(([v, label]) =>
    `<option value="${v}"${v === dry ? " selected" : ""}>${label}</option>`).join("");
  const rows = week.days.map((d) =>
    `<tr><td><b>${d.weekday}</b></td>` +
    `<td><b>${d.lunch.pulse}</b><br>${d.lunch.dish}</td>` +
    `<td><b>${d.dinner.pulse}</b><br>${d.dinner.dish}</td>` +
    `<td>${d.focus}<br><span class="muted">Prep: ${d.prep}. Vitamin C: ${d.vitC}.</span></td>` +
    `<td>${d.dryGrams}g dry<br>${d.kcal} kcal<br>${d.protein}g protein<br>` +
    `${d.iron}mg iron<br>${d.folateComplete ? "" : "≥"}${d.folateKnown}µg folate</td></tr>`
  ).join("");
  const shopping = Object.entries(week.shopping)
    .sort((a, b) => b[1] - a[1])
    .map(([name, g]) => `${name} ${g}g`).join(" · ");
  el.innerHTML =
    `<h3>🗓️ 7-day dal rotation planner</h3>` +
    `<p class="muted">One dal all week misses nutrients: masoor is iron-rich but ` +
    `folate-poor, rajma/chana carry folate, kulthi/matki carry iron + calcium. ` +
    `This rotation pairs them across the week. Portions are <b>dry grams per ` +
    `serving</b> (30g dry ≈ 150g cooked thick dal; thin sambar/rasam needs the ` +
    `same dry grams for less dal per katori). Two servings a day at 30g = 60g ` +
    `dry — the rest of the My Plate 85g/day comes from breakfast/snack pulses ` +
    `(pesarattu, sprouts, roasted chana). Tadka oil is extra (~45 kcal/tsp).</p>` +
    `<p><label>Start day <select id="dal-start" ` +
    `onchange="cfRenderDalRotation(document,+this.value,+document.getElementById('dal-portion').value)">${dayOpts}</select></label> ` +
    `<label>Portion <select id="dal-portion" ` +
    `onchange="cfRenderDalRotation(document,+document.getElementById('dal-start').value,+this.value)">${portionOpts}</select></label></p>` +
    `<div style="overflow-x:auto"><table><thead><tr><th>Day</th><th>Lunch</th>` +
    `<th>Dinner</th><th>Focus + prep</th><th>Day total (dal only)</th></tr></thead>` +
    `<tbody>${rows}</tbody></table></div>` +
    `<p class="muted"><b>Week average from dal alone:</b> ${week.avgProtein}g protein, ` +
    `${week.avgIron}mg iron, ≥${week.avgFolateKnown}µg folate a day ` +
    `(≥ because IFCT folate is missing for kulthi/matki/soya — real folate is higher). ` +
    `At 30g servings that is roughly a quarter of women's folate RDA (220µg) ` +
    `and iron EAR (15mg; RDA 29mg) from dal alone, before greens, ` +
    `cereals and everything else on the plate. Keep chai/coffee ≥1 hour from these meals.</p>` +
    `<p class="muted"><b>Week's dal shopping (dry):</b> ${shopping}. ` +
    `Swap any day's dal for a regional favourite — keep the pattern: a folate dal, ` +
    `an iron dal and a gentle split dal across every 2–3 days.</p>`;
  return true;
}
function cfPulsePortion(p, dryGrams) {
  const f = dryGrams / 100;
  return { dryGrams, kcal: Math.round(p.kcal * f),
    protein: +(p.protein * f).toFixed(1), fibre: +(p.fibre * f).toFixed(1),
    iron: +(p.iron * f).toFixed(1), calcium: Math.round(p.calcium * f),
    folate: p.folate == null ? null : Math.round(p.folate * f) };
}
function cfRenderPulses(doc) {
  const el = (doc || document).getElementById("pulses-out");
  if (!el) return false;
  const rows = CF_PULSES.map((p) => {
    const k = cfPulsePortion(p, CF_PULSE_PORTIONS.katoriDryG);
    const cooked = p.cookedKcal100
      ? `${p.cookedKcal100} kcal, ${p.cookedProtein100}g protein`
      : "count by dry grams";
    return `<tr><td><b>${p.name}</b><br><span class="muted">${p.native}</span><br>` +
      `<span class="muted">${p.region}</span></td>` +
      `<td>${p.kcal} kcal<br>${p.protein}g protein<br>${p.fibre}g fibre<br>` +
      `${p.iron}mg iron<br>${p.calcium}mg calcium` +
      (p.folate == null ? "" : `<br>${p.folate}µg folate`) + `</td>` +
      `<td>${k.kcal} kcal<br>${k.protein}g protein<br>${k.iron}mg iron</td>` +
      `<td>${cooked}</td><td>${p.note}</td></tr>`;
  }).join("");
  const ironRows = CF_IRON_GROUPS.map((g) =>
    `${g.group} ${g.iron100Raw}mg`).join(" · ");
  el.innerHTML =
    `<p class="muted">Dal is India's everyday protein — but the famous ` +
    `"24g protein" is per 100g <b>dry</b> dal, and nobody eats 100g dry dal. ` +
    `One katori of thick dal starts as ~<b>30g dry</b> and gives ~6–7g protein. ` +
    `My Plate day (2,000 kcal vegetarian): <b>85g pulses raw</b> across the day, ` +
    `cereal:pulse 3:1 raw — dal + rice/roti together make the protein complete.</p>` +
    `<div style="overflow-x:auto"><table><thead><tr><th>Pulse (regional home)</th>` +
    `<th>Per 100g RAW/dry (IFCT 2017)</th><th>1 katori = 30g dry (~150g cooked)</th>` +
    `<th>Per 100g COOKED plain (no tadka)</th><th>Honest note</th></tr></thead>` +
    `<tbody>${rows}</tbody></table></div>` +
    `<p class="muted"><b>Raw ≠ cooked:</b> dry dal 299–381 kcal/100g becomes ` +
    `~105–164 kcal/100g once boiled (it drinks water; protein per 100g falls ` +
    `from ~20–24g dry to ~7–9g cooked — nothing is lost, it is diluted). ` +
    `Thin dal/sambar has less dal per katori; tadka oil adds ~45 kcal per tsp on top. ` +
    `Weigh dry, divide by katoris — that is the honest count.</p>` +
    `<p class="muted"><b>Iron, honestly (women RDA 29mg/day, EAR 15mg):</b> ` +
    `ICMR-NIN 2024 average iron per 100g raw — ${ironRows}. Greens are fresh ` +
    `weight, pulses/nuts dry, so compare real portions: 100g greens + 85g dry ` +
    `pulses across a day is the plate that does the work. Plant iron absorbs ` +
    `poorly unless you help it:</p><ul>` +
    CF_IRON_RULES.helpers.map((h) => `<li>${h}</li>`).join("") +
    CF_IRON_RULES.blockers.map((b) => `<li><b>Move the chai, don't give it up:</b> ${b}</li>`).join("") +
    `</ul><div id="dal-rotation-out"></div>` +
    `<p class="muted">Sources: IFCT 2017 raw pulse values; cooked plain ` +
    `values USDA boiled pulses (no salt/fat); ICMR-NIN Dietary Guidelines 2024 ` +
    `iron table + absorption guidance; RDA/EAR 2020. General education, not ` +
    `anaemia treatment — low haemoglobin needs a doctor.</p>`;
  cfRenderDalRotation(doc || document);
  return true;
}
if (typeof document !== "undefined")
  document.addEventListener("DOMContentLoaded", () => cfRenderPulses());
if (typeof module !== "undefined" && module.exports)
  module.exports = { CF_PULSES, CF_PULSE_PORTIONS, CF_IRON_GROUPS,
    CF_IRON_RULES, CF_DAL_ROTATION, CF_WEEKDAYS, cfPulsePortion,
    cfDalRotation, cfDalRotationWeek, cfRenderDalRotation, cfRenderPulses };
