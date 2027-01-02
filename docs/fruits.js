"use strict";
/* CycleFuel "Fruits, honestly" (Day 4 research, 2027-01-02).
   Subject 6 Fruits. Values: IFCT 2017 per 100g RAW edible portion
   (44 fruits). My Plate: 100g fresh fruit/day, prefer whole fruit,
   avoid juice; an occasional glass of fresh juice should come from
   no more than 100-150g of fruit (ICMR-NIN 2024). Women's vitamin C
   RDA 65mg/day (RDA/EAR 2020). Fresh ≠ dried ≠ juice: drying removes
   water and concentrates energy to 306-320 kcal/100g; juicing removes
   fibre and makes several fruits' sugar easy to drink. */
const CF_FRUITS = [
  { name: "Amla (Indian gooseberry)", native: "आंवला · ನೆಲ್ಲಿಕಾಯಿ",
    region: "All India winter — amla murabba, amla chutney, amla rasam",
    kcal: 24, protein: 0.3, fibre: 7.8, iron: 1.25, calcium: 20,
    vitC: 252, betaCarotene: null,
    note: "Vitamin C leader of all 44 IFCT fruits (252mg/100g) — even 30g covers a woman's 65mg day. Sour, so small portions are the point." },
  { name: "Guava (amrood)", native: "अमरूद · ಸೀಬೆಹಣ್ಣು",
    region: "All India — guava chaat with chilli-salt, amrood sabzi",
    kcal: 32, protein: 1.4, fibre: 8.6, iron: 0.32, calcium: 19,
    vitC: 214, betaCarotene: 298,
    note: "Cheapest vitamin C + fibre combo: one 100g guava = 214mg vitamin C (3x a woman's day) and 8.6g fibre for 32 kcal." },
  { name: "Papaya (ripe)", native: "पपीता · ಪರಂಗಿ ಹಣ್ಣು",
    region: "All India — papaya cubes with lemon, raw papaya sabzi",
    kcal: 24, protein: 0.4, fibre: 2.8, iron: 0.23, calcium: 15,
    vitC: 43.1, betaCarotene: 694,
    note: "Volume fruit: a 150g katori of cubes is only ~36 kcal with ~65mg vitamin C — a full woman's day." },
  { name: "Orange / mosambi", native: "संतरा · ಕಿತ್ತಳೆ / ಮೊಸಂಬಿ",
    region: "Nagpur oranges, mosambi in the south — eaten whole, segments",
    kcal: 37, protein: 0.7, fibre: 1.3, iron: 0.81, calcium: 20,
    vitC: 42.7, betaCarotene: null,
    note: "Whole segments keep the fibre juice throws away; mosambi pulp is similar (27 kcal, 47mg vitamin C per 100g)." },
  { name: "Mango (ripe, seasonal)", native: "आम · ಮಾವಿನಹಣ್ಣು",
    region: "Summer — Alphonso, Kesar, Banganapalli, Himsagar by region",
    kcal: 42, protein: 0.5, fibre: 1.9, iron: 0.51, calcium: 16,
    vitC: 33, betaCarotene: 1168,
    note: "Beta-carotene star of this table (~1,168µg/100g, variety-dependent); enjoy in season at the 100g portion, not as aamras by the glass." },
  { name: "Banana (ripe)", native: "केला · ಬಾಳೆಹಣ್ಣು",
    region: "All India — elaichi/robusta; raw banana is a vegetable, not this",
    kcal: 105, protein: 1.2, fibre: 1.9, iron: 0.28, calcium: 5,
    vitC: 4.8, betaCarotene: null,
    note: "Most energy-dense fresh fruit here (105 kcal/100g) and almost no vitamin C — filling and handy, not a vitamin C food." },
  { name: "Chikoo (sapota)", native: "चीकू · ಚಿಕ್ಕು",
    region: "West/south — eaten ripe and soft, sapota shake (treat-leaning)",
    kcal: 73, protein: 0.9, fibre: 9.6, iron: 0.49, calcium: 18,
    vitC: null, betaCarotene: null,
    note: "Fibre leader of all 44 IFCT fruits (9.6g/100g) but sweet and energy-dense for fresh fruit — portion it." },
  { name: "Pomegranate (anar)", native: "अनार · ದಾಳಿಂಬೆ",
    region: "Maharashtra/Karnataka — anar dana chaat, raita topping",
    kcal: 55, protein: 1.3, fibre: 2.8, iron: 0.31, calcium: 11,
    vitC: null, betaCarotene: null,
    note: "Honest label: not an iron food (0.31mg/100g) despite the red colour and the myth — enjoy it as fruit, count dal/greens for iron." },
];
/* Portions are grams of edible fruit as eaten (peeled/seeded weight).
   100g/day = My Plate fruit. Dried fruit is a different food: raisins
   306, dried apricot 316, dates 320 kcal/100g (IFCT 2017) — a small
   handful (~20-30g), never a 100g bowl. */
const CF_FRUIT_PORTIONS = { smallG: 50, myPlateDayG: 100, heartyG: 150,
  womenVitCRdaMg: 65, juiceFruitMaxLowG: 100, juiceFruitMaxHighG: 150,
  driedRaisinsKcal100: 306, driedApricotKcal100: 316, datesKcal100: 320,
  avgIntakeGDayReported: 20 };
const CF_FRUIT_RULES = [
  "Whole fruit, not juice: ICMR-NIN 2024 says prefer fresh fruit and avoid juices — juice strips the fibre and a glass quietly holds 3-4 oranges; if you do juice, make it from no more than 100-150g of fruit, no added sugar",
  "Vitamin C is fruit's superpower for women: amla (252mg) and guava (214mg) per 100g each cover 3x+ the 65mg/day RDA, and that vitamin C also helps iron absorb from the dal/greens on the same plate — fruit with or just after a meal earns its place",
  "Fresh ≠ dried, the fruit edition of raw ≠ cooked: fresh fruit runs 20-105 kcal/100g, but raisins/dates/dried apricot run 306-320 kcal/100g once the water leaves — count dried fruit in pieces (a small handful), never by the fresh-fruit 100g portion",
  "Fruit is not an iron or protein food: pomegranate has 0.31mg iron/100g and banana 1.2g protein — red colour and sweetness are not nutrients; dal, greens, milk/egg still do that work",
  "Seasonal and local beats imported and stored: mango in summer, guava/amla/orange in winter, papaya/banana year-round — vitamin C falls with storage, and seasonal fruit is cheaper per nutrient",
  "Wash fruit before cutting (skin carries the market), eat the edible skin where you safely can (guava, apple, chikoo scrubbed) — much of the fibre sits in and under it",
];
function cfFruitPortion(f, grams) {
  const k = grams / 100;
  return { grams, kcal: Math.round(f.kcal * k),
    fibre: +(f.fibre * k).toFixed(1), iron: +(f.iron * k).toFixed(2),
    vitC: f.vitC == null ? null : Math.round(f.vitC * k),
    vitCDayPct: f.vitC == null ? null
      : Math.round(f.vitC * k / CF_FRUIT_PORTIONS.womenVitCRdaMg * 100) };
}
function cfRenderFruits(doc, grams) {
  const el = (doc || document).getElementById("fruits-out");
  if (!el) return false;
  const g = grams || CF_FRUIT_PORTIONS.myPlateDayG;
  const opts = [[50, "50g — small (amla, half a guava)"],
    [100, "100g — My Plate day"], [150, "150g — hearty katori"]].map(
    ([v, label]) => `<option value="${v}"${v === g ? " selected" : ""}>${label}</option>`).join("");
  const rows = CF_FRUITS.map((f) => {
    const p = cfFruitPortion(f, g);
    return `<tr><td><b>${f.name}</b><br><span class="muted">${f.native}</span><br>` +
      `<span class="muted">${f.region}</span></td>` +
      `<td>${f.kcal} kcal<br>${f.fibre}g fibre<br>${f.iron}mg iron` +
      (f.vitC == null ? "" : `<br>${f.vitC}mg vitamin C`) +
      (f.betaCarotene == null ? "" : `<br>${f.betaCarotene}µg beta-carotene`) + `</td>` +
      `<td>${p.kcal} kcal<br>${p.fibre}g fibre` +
      (p.vitC == null ? "" : `<br>${p.vitC}mg vitamin C (${p.vitCDayPct}% of a woman's day)`) +
      `</td><td>${f.note}</td></tr>`;
  }).join("");
  el.innerHTML =
    `<p class="muted">My Plate day: <b>100g fresh fruit</b> — one medium guava, ` +
    `orange or small banana, or a katori of papaya cubes — eaten <b>whole, not ` +
    `as juice</b> (ICMR-NIN 2024). Reported average intake in India is only ` +
    `about <b>20g/day</b>, a fifth of that plate. Fruit's real job for women is ` +
    `<b>vitamin C</b> (RDA 65mg/day): it covers its own need and helps iron ` +
    `from dal and greens absorb.</p>` +
    `<p><label>Portion <select id="fruits-portion" ` +
    `onchange="cfRenderFruits(document,+this.value)">${opts}</select></label></p>` +
    `<div style="overflow-x:auto"><table><thead><tr><th>Fruit (regional home)</th>` +
    `<th>Per 100g RAW edible (IFCT 2017)</th><th>Your portion: ${g}g</th>` +
    `<th>Honest note</th></tr></thead><tbody>${rows}</tbody></table></div>` +
    `<p class="muted"><b>Fresh ≠ dried ≠ juice:</b> fresh fruit here runs ` +
    `24-105 kcal/100g, but drying concentrates raisins to 306, dried apricot ` +
    `to 316 and dates to 320 kcal/100g — a small handful, not a bowl. Juice ` +
    `goes the other way: the fibre is thrown out and the sugar of several ` +
    `fruits fits in one glass, which is why ICMR-NIN caps an occasional ` +
    `fresh juice at 100-150g of fruit and packaged juice counts as a sugary ` +
    `drink. Amla (252mg vitamin C) and guava (214mg) beat every imported ` +
    `fruit on vitamin C; banana (4.8mg) and pomegranate (0.31mg iron) are ` +
    `good fruit with honest limits.</p><ul>` +
    CF_FRUIT_RULES.map((r) => `<li>${r}</li>`).join("") + `</ul>` +
    `<p class="muted">Sources: IFCT 2017 fruits table (44 fruits, raw edible ` +
    `values; vitamin C/beta-carotene where IFCT lists them); ICMR-NIN Dietary ` +
    `Guidelines 2024 / My Plate (100g fresh fruit, prefer whole fruit, juice ` +
    `from ≤100-150g fruit); RDA/EAR 2020 (women's vitamin C 65mg/day); ` +
    `average ~20g/day as reported from the Global Burden of Disease diet ` +
    `analysis (Lancet Public Health, Dec 2026). Education only — diabetes ` +
    `fruit portions need your doctor/dietitian.</p>`;
  return true;
}
if (typeof document !== "undefined")
  document.addEventListener("DOMContentLoaded", () => cfRenderFruits());
if (typeof module !== "undefined" && module.exports)
  module.exports = { CF_FRUITS, CF_FRUIT_PORTIONS, CF_FRUIT_RULES,
    cfFruitPortion, cfRenderFruits };
