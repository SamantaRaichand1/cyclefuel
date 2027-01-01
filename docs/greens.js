"use strict";
/* CycleFuel "Greens, honestly" (Day 3 research, 2027-01-01).
   Subjects 4 Vegetables + 5 Green leafy vegetables. Raw values: IFCT 2017
   per 100g RAW fresh leaves (mostly water — the opposite trap to dal/rice:
   greens SHRINK in the pan, so a cooked katori started as a much bigger
   raw bunch; count greens by raw bunch weight before cooking).
   My Plate: 100g greens/day inside 400g vegetables (doubled from 50g in
   the 2011 guidelines). What India Eats (ICMR-NIN): only 8.8% rural /
   17% urban adults ate vegetables at the recommended level. */
const CF_GREENS = [
  { name: "Methi (fenugreek leaves)", native: "मेथी · ಮೆಂತ್ಯ ಸೊಪ್ಪು",
    region: "All India — methi thepla, methi dal, aloo methi",
    kcal: 34, protein: 3.7, fibre: 4.9, iron: 5.69, calcium: 274,
    folate: 75, vitC: 58, betaCarotene: 9245, oxalate: 34,
    note: "Iron leader of everyday greens, and low oxalate (34mg) — its minerals are freer than palak's." },
  { name: "Chaulai (amaranth leaves)", native: "चौलाई · ದಂಟು ಸೊಪ್ಪು",
    region: "All India — chaulai saag, dantu soppu palya",
    kcal: 31, protein: 3.3, fibre: 4.4, iron: 4.64, calcium: 330,
    folate: 70, vitC: 84, betaCarotene: null, oxalate: null,
    note: "Calcium + vitamin C strong on paper; amaranth carries oxalate, so not all that calcium is absorbed." },
  { name: "Drumstick leaves (moringa)", native: "सहजन पत्ता · ನುಗ್ಗೆ ಸೊಪ್ಪು",
    region: "South — nugge soppu palya, murungai keerai poriyal",
    kcal: 67, protein: 6.4, fibre: 8.2, iron: 4.56, calcium: 314,
    folate: 43, vitC: 108, betaCarotene: 17542, oxalate: 120,
    note: "Protein, fibre, vitamin C and beta-carotene leader here — a tree leaf that eats like a vegetable." },
  { name: "Palak (spinach)", native: "पालक · ಪಾಲಕ್",
    region: "All India — palak paneer, palak dal",
    kcal: 24, protein: 2.1, fibre: 2.4, iron: 2.95, calcium: 82,
    folate: 142, vitC: 30, betaCarotene: 2605, oxalate: 592,
    note: "Folate star, iron/calcium modest — and high oxalate (592mg) locks part of both. Count paneer/milk/ragi for calcium, not palak." },
  { name: "Sarson (mustard leaves)", native: "सरसों का साग",
    region: "Punjab winter — sarson da saag + makki roti",
    kcal: 30, protein: 3.5, fibre: 3.9, iron: 2.84, calcium: 191,
    folate: 110, vitC: 60, betaCarotene: null, oxalate: null,
    note: "Seasonal winter green; long slow cooking is tradition — vitamin C pays for it, so lemon on top helps iron." },
  { name: "Gongura leaves", native: "గోంగూర",
    region: "Andhra/Telangana — gongura pappu, gongura pachadi",
    kcal: 36, protein: 1.9, fibre: 4.6, iron: 7.65, calcium: 145,
    folate: null, vitC: null, betaCarotene: null, oxalate: null,
    note: "Iron leader of all 26 IFCT greens (7.65mg/100g raw) — sour leaves, usually eaten with dal." },
  { name: "Agathi leaves", native: "அகத்தி கீரை",
    region: "Tamil Nadu — agathi keerai poriyal",
    kcal: 71, protein: 8.0, fibre: 8.6, iron: 4.36, calcium: 901,
    folate: null, vitC: 121, betaCarotene: 12582, oxalate: 179,
    note: "Calcium outlier (901mg/100g raw) + most protein of any green — regional, not a daily market green everywhere." },
  { name: "Bathua leaves", native: "बथुआ",
    region: "North winter — bathua raita, bathua paratha filling",
    kcal: 28, protein: 2.5, fibre: 4.0, iron: 2.66, calcium: 211,
    folate: null, vitC: null, betaCarotene: null, oxalate: null,
    note: "Winter weed-green, free/cheap in season; rotate it in when palak gets boring." },
];
/* Portions are RAW bunch weight. 100g raw/day = My Plate greens target
   (inside 400g vegetables = 100g greens + 250g other + 50g roots/tubers).
   A 50g raw handful wilts to a small cooked portion — the cooked bowl
   looks tiny but started as that whole bunch. */
const CF_GREEN_PORTIONS = { handfulRawG: 50, myPlateDayRawG: 100,
  vegDayG: 400, otherVegG: 250, rootsG: 50,
  whatIndiaEatsVegMetRuralPct: 8.8, whatIndiaEatsVegMetUrbanPct: 17 };
const CF_GREEN_RULES = [
  "Count the raw bunch, not the cooked bowl: greens shrink in the pan, so 100g raw leaves become one modest cooked katori — that is the full My Plate day, not a garnish",
  "Cook briefly, lid on, little water, and keep the liquid in the dal/saag: long boiling throws vitamin C and folate into water you discard; minerals mostly stay",
  "A little fat in the tadka helps beta-carotene absorb; lemon/tomato/amla on the plate helps the iron — greens bring their own vitamin C too (moringa 108mg, chaulai 84mg per 100g raw)",
  "Palak is not a calcium food (82mg/100g raw + oxalate): for calcium count milk/curd/paneer, ragi, til and kulthi; methi, chaulai, moringa and agathi carry far more calcium on paper",
  "Wash leaves before chopping, chop big, add late to dal — less surface, less time, more vitamin C left",
  "Rotate by season and region (sarson/bathua in winter, gongura in Andhra, agathi/moringa in the south) — no single leaf leads on iron, calcium, folate and vitamin C at once",
];
function cfGreenPortion(g, rawGrams) {
  const f = rawGrams / 100;
  return { rawGrams, kcal: Math.round(g.kcal * f),
    protein: +(g.protein * f).toFixed(1), fibre: +(g.fibre * f).toFixed(1),
    iron: +(g.iron * f).toFixed(1), calcium: Math.round(g.calcium * f),
    folate: g.folate == null ? null : Math.round(g.folate * f),
    vitC: g.vitC == null ? null : Math.round(g.vitC * f) };
}
function cfRenderGreens(doc, rawGrams) {
  const el = (doc || document).getElementById("greens-out");
  if (!el) return false;
  const grams = rawGrams || CF_GREEN_PORTIONS.myPlateDayRawG;
  const opts = [[50, "50g raw — a handful"], [100, "100g raw — My Plate day"],
    [150, "150g raw — hearty"]].map(([v, label]) =>
    `<option value="${v}"${v === grams ? " selected" : ""}>${label}</option>`).join("");
  const rows = CF_GREENS.map((g) => {
    const p = cfGreenPortion(g, grams);
    return `<tr><td><b>${g.name}</b><br><span class="muted">${g.native}</span><br>` +
      `<span class="muted">${g.region}</span></td>` +
      `<td>${g.kcal} kcal<br>${g.protein}g protein<br>${g.fibre}g fibre<br>` +
      `${g.iron}mg iron<br>${g.calcium}mg calcium` +
      (g.folate == null ? "" : `<br>${g.folate}µg folate`) +
      (g.vitC == null ? "" : `<br>${g.vitC}mg vitamin C`) + `</td>` +
      `<td>${p.kcal} kcal<br>${p.iron}mg iron<br>${p.calcium}mg calcium` +
      (p.folate == null ? "" : `<br>${p.folate}µg folate`) + `</td>` +
      `<td>${g.note}</td></tr>`;
  }).join("");
  el.innerHTML =
    `<p class="muted">Greens are the opposite trap to dal: dal drinks water and ` +
    `dilutes, leaves <b>shrink</b> — a big raw bunch wilts into one small cooked ` +
    `katori. So count the <b>raw bunch before cooking</b>. My Plate day: ` +
    `<b>100g greens raw</b> inside 400g vegetables (100g greens + 250g other + ` +
    `50g roots/tubers) — ICMR-NIN doubled greens from 50g (2011) to 100g (2024). ` +
    `Yet <i>What India Eats</i> found only <b>8.8% rural / 17% urban</b> adults ` +
    `eating vegetables at the recommended level — this is the cheapest gap to close.</p>` +
    `<p><label>Portion <select id="greens-portion" ` +
    `onchange="cfRenderGreens(document,+this.value)">${opts}</select></label></p>` +
    `<div style="overflow-x:auto"><table><thead><tr><th>Green (regional home)</th>` +
    `<th>Per 100g RAW leaves (IFCT 2017)</th><th>Your portion: ${grams}g raw</th>` +
    `<th>Honest note</th></tr></thead><tbody>${rows}</tbody></table></div>` +
    `<p class="muted"><b>Raw ≠ cooked, greens edition:</b> 100g raw palak is only ` +
    `24 kcal and 2.95mg iron — the cooked bowl is not "more nutritious per 100g" ` +
    `by magic, it just packs that whole bunch into less volume, while some ` +
    `vitamin C and folate are lost to heat and cooking water. Methi (5.69mg iron) ` +
    `and gongura (7.65mg) beat palak on iron; agathi (901mg calcium), chaulai ` +
    `(330mg) and moringa (314mg) beat it on calcium; palak wins on folate (142µg). ` +
    `Rotate leaves instead of chasing one super-green.</p><ul>` +
    CF_GREEN_RULES.map((r) => `<li>${r}</li>`).join("") + `</ul>` +
    `<p class="muted">Sources: IFCT 2017 green leafy vegetables table (26 greens, ` +
    `raw values; folate/vitamin C/beta-carotene/oxalate where IFCT lists them); ` +
    `ICMR-NIN Dietary Guidelines 2024 / My Plate (100g greens in 400g vegetables); ` +
    `<i>What India Eats</i> (ICMR-NIN) vegetable-intake gap. Education only — ` +
    `anaemia or pregnancy needs a doctor, not just saag.</p>`;
  return true;
}
if (typeof document !== "undefined")
  document.addEventListener("DOMContentLoaded", () => cfRenderGreens());
if (typeof module !== "undefined" && module.exports)
  module.exports = { CF_GREENS, CF_GREEN_PORTIONS, CF_GREEN_RULES,
    cfGreenPortion, cfRenderGreens };
