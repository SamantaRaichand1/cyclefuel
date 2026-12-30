"use strict";
/* CycleFuel "Millets, honestly" (Day 1 research, 2026-12-30).
   Raw values: IFCT 2017 per 100g raw edible portion (ragi A010, bajra A003,
   jowar A005, samai/little millet A016, kodo/varagu). Cooked plain millet
   ~119 kcal/100g cooked (generic cooked millet) — raw ≠ cooked, never the
   same per-100g number. Roti/bhakri/mudde counted by dry flour weight.
   My Plate refinements: ICMR-NIN Dietary Guidelines for Indians 2024. */
const CF_MILLETS = [
  { name: "Ragi", native: "ರಾಗಿ · रागी", region: "Karnataka — ragi mudde, ragi ambali",
    kcal: 321, protein: 7.16, fibre: 11.18, calcium: 364, iron: 4.62,
    note: "Calcium star: 40g flour ≈146mg calcium, ~15% of a woman's 1000mg RDA." },
  { name: "Bajra", native: "बाजरा", region: "Rajasthan/Haryana — bajra khichdi, bajra roti",
    kcal: 348, protein: 10.96, fibre: 11.49, calcium: 27.35, iron: 6.42,
    note: "Iron + protein leader of the three big millets; winter-warming." },
  { name: "Jowar", native: "ज्वार · ಜೋಳ", region: "Maharashtra/Karnataka — jowar bhakri, jonna rotte",
    kcal: 334, protein: 9.97, fibre: 10.22, calcium: 27.60, iron: 3.95,
    note: "Bhakri flour is counted dry: 1 bhakri from 40g flour ≈134 kcal." },
  { name: "Samai (little millet)", native: "சாமை · कुटकी", region: "Tamil Nadu — samai pongal, samai upma",
    kcal: 346, protein: 10.13, fibre: 7.72, calcium: 16.06, iron: 1.26,
    note: "Rice-like small grain; pongal portions by dry grain, not cooked scoop." },
  { name: "Kodo (varagu)", native: "வரகு · कोदो", region: "Tamil Nadu/Chhattisgarh — varagu pongal, kodo khichdi",
    kcal: 332, protein: 8.92, fibre: 6.39, calcium: 15.27, iron: 2.34,
    note: "Honest label: good fibre, modest iron/calcium — pair with dal + greens." },
];
/* Cooked equivalents — deliberately different numbers from raw. */
const CF_MILLET_COOKED = { kcal100: 119, cookedPer100Raw: [250, 300],
  katoriCookedG: 150, katoriDryG: [50, 60], porridgeKcal100: 65 };
/* ICMR-NIN 2024 My Plate refinements (2000 kcal reference). */
const CF_MYPLATE = {
  vegSplit: { greens: 100, other: 250, roots: 50 }, // sums to 400g
  milletShareOfCereals: [30, 40], // % by raw weight
  wholeGrainMinShare: 50, // % of cereals, at least half
  cerealPulseRatio: "3:1", // by raw weight
  oilSedentaryWomenG: 20, oil2000KcalG: 27, gheeTsp: "1–2 tsp/day or avoid",
  katoriMl: 200, // guideline sample menus use a 200ml katori — say so
};
function cfMilletPortion(m, grams) {
  const f = grams / 100;
  return { grams, kcal: Math.round(m.kcal * f),
    protein: +(m.protein * f).toFixed(1), fibre: +(m.fibre * f).toFixed(1),
    calcium: Math.round(m.calcium * f), iron: +(m.iron * f).toFixed(1) };
}
function cfOilGuidance(targetKcal) {
  // 20g/day sedentary women; ~27g at 2000 kcal. Scale between, cap at 27g.
  if (!targetKcal || targetKcal <= 1660) return CF_MYPLATE.oilSedentaryWomenG;
  return Math.min(CF_MYPLATE.oil2000KcalG,
    Math.round(CF_MYPLATE.oil2000KcalG * targetKcal / 2000));
}
function cfRenderMillets(doc) {
  const el = (doc || document).getElementById("millets-out");
  if (!el) return false;
  const rows = CF_MILLETS.map((m) => {
    const p30 = cfMilletPortion(m, 30), p40 = cfMilletPortion(m, 40);
    return `<tr><td><b>${m.name}</b><br><span class="muted">${m.native}</span><br>` +
      `<span class="muted">${m.region}</span></td>` +
      `<td>${m.kcal} kcal<br>${m.protein}g protein<br>${m.fibre}g fibre<br>` +
      `${Math.round(m.calcium)}mg calcium<br>${m.iron}mg iron</td>` +
      `<td>${p30.kcal} kcal<br>${p30.calcium}mg calcium</td>` +
      `<td>${p40.kcal} kcal<br>${p40.protein}g protein<br>${p40.fibre}g fibre<br>` +
      `${p40.calcium}mg calcium<br>${p40.iron}mg iron</td>` +
      `<td>${m.note}</td></tr>`;
  }).join("");
  const v = CF_MYPLATE.vegSplit;
  el.innerHTML =
    `<p class="muted">Millets are not magic and not punishment food — they are ` +
    `fibre-rich whole grains with real calcium (ragi) and iron (bajra). ` +
    `ICMR-NIN 2024: millets can be <b>30–40% of your cereals by raw weight</b>, ` +
    `at least half of cereals whole grain, cereal:pulse <b>3:1 raw</b>.</p>` +
    `<div style="overflow-x:auto"><table><thead><tr><th>Millet (regional home)</th>` +
    `<th>Per 100g RAW (IFCT 2017)</th><th>30g flour (1 roti)</th>` +
    `<th>40g flour (1 bhakri/mudde base)</th><th>Honest note</th></tr></thead>` +
    `<tbody>${rows}</tbody></table></div>` +
    `<p class="muted"><b>Raw ≠ cooked:</b> plain cooked millet ≈<b>119 kcal/100g cooked</b>, ` +
    `not 321–348. 100g raw grain becomes ~250–300g cooked; 1 katori cooked (150g) ` +
    `≈50–60g dry ≈160–210 kcal. Porridge is dilute (~65 kcal/100g) — count the dry flour. ` +
    `Roti/bhakri/mudde always by flour weight.</p>` +
    `<p class="muted"><b>My Plate vegetables 400g = ${v.greens}g green leafy + ` +
    `${v.other}g other vegetables + ${v.roots}g roots/tubers.</b> ` +
    `Oil: ~20g/day for sedentary women, ~27g at 2,000 kcal; ghee/butter 1–2 tsp/day or avoid. ` +
    `Guideline menus use a 200ml katori — if your home katori is smaller, your cooked scoop is smaller too.</p>` +
    `<p class="muted">Sources: IFCT 2017 raw values; ICMR-NIN Dietary Guidelines 2024 / My Plate. ` +
    `IFCT 2017 does not cover foxtail/barnyard/proso, so they are not shown as IFCT here.</p>`;
  return true;
}
if (typeof document !== "undefined")
  document.addEventListener("DOMContentLoaded", () => cfRenderMillets());
if (typeof module !== "undefined" && module.exports)
  module.exports = { CF_MILLETS, CF_MILLET_COOKED, CF_MYPLATE,
    cfMilletPortion, cfOilGuidance, cfRenderMillets };
