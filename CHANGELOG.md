# Changelog

## v0.5.8 — 2027-01-02
- Vitamin-C-with-dal pairing nudge (approved idea) on meal cards: when a meal (today's cards and the 7-day chart) contains dal/pulses — detected by regional names (rajma, sambar, hurali/kollu, matki usal, pesarattu, gongura pappu…; "dalia" does not count) — the card shows an iron-helper note: squeeze ½ lemon (nimbu) over the dal/sprouts, or eat 50g guava (amrood, ~107mg vitamin C) / 30g amla (आंवला, ~76mg) with or just after the meal, against a woman's 65mg/day RDA (IFCT 2017 raw values from Day 4; lemon carries no invented mg figure), plus chai/coffee ≥1 hour away (ICMR-NIN 2024). If a strong vitamin C food is already on the plate, the card confirms the pairing instead of nagging; tomato/onion salad alone still triggers the nudge. Go mirror (`VitCNudgeKind`) + tests both sides; service-worker cache v18.

## v0.5.7 — 2027-01-02
- "Fruits, honestly" Explore card (daily research Day 4): IFCT 2017 raw edible table for amla/guava/papaya/orange-mosambi/mango/banana/chikoo/pomegranate with regional names + home uses (amla rasam, guava chaat, anar dana), portion picker (50g small / 100g My Plate day / 150g hearty katori) showing vitamin C as % of a woman's 65mg RDA (100g guava = 329%, 150g papaya ≈ 100%), leaders honestly split (amla vitamin C 252mg, guava 214mg + 8.6g fibre, chikoo fibre 9.6g, banana energy 105 kcal but vitamin C only 4.8mg, pomegranate iron myth 0.31mg), fresh ≠ dried ≠ juice (raisins 306 / dried apricot 316 / dates 320 kcal per 100g vs fresh 24-105; ICMR-NIN juice cap 100-150g fruit, prefer whole), reported ~20g/day average intake vs 100g My Plate. Go mirror + tests both sides; service-worker cache v17.

## v0.5.6 — 2027-01-01
- Bunch-to-katori visual (approved idea) inside the "Greens, honestly" Explore card: slide the raw bunch 50–200g and watch the leaf pile shrink into cooked katoris (200ml katori, loosely filled saag) — 100g raw ≈ ½–1 katori cooked, labelled as the full My Plate greens day. Honest range, not a precise figure: IFCT 2017 lists raw values only and no per-green cooked-yield table is in our sources, so shrinkage is a clearly-labelled typical kitchen range (roughly 100–200g raw per katori; leaf type, stems, water squeezed out and onion/tomato/dal added move the fill — sarson saag dense, gongura disappears into pappu). Nutrients stay counted on raw grams. Go mirror (`BunchToKatori`) + tests both sides; service-worker cache v16.

## v0.5.5 — 2027-01-01
- "Greens, honestly" Explore card (daily research Day 3): IFCT 2017 raw table for methi/chaulai/drumstick leaves/palak/sarson/gongura/agathi/bathua with regional names + home dishes (sarson da saag, gongura pappu, agathi keerai, bathua raita), portion picker by RAW bunch weight (50g handful / 100g My Plate day / 150g hearty — greens shrink in the pan, opposite trap to dal), leaders honestly split (gongura iron 7.65mg, agathi calcium 901mg, palak folate 142µg but only 82mg calcium + 592mg oxalate vs methi 5.69mg iron + 34mg oxalate), brief-cook/keep-liquid/fat-for-beta-carotene/lemon-for-iron rules, What India Eats gap (only 8.8% rural / 17% urban adults meet the vegetable recommendation; greens doubled 50g→100g in 2024 guidelines). Go mirror + tests both sides; service-worker cache v15.

## v0.5.4 — 2026-12-31
- 7-day dal rotation planner (approved idea) inside the "Dal & pulses, honestly" Explore card: folate stars (rajma-chawal, cholar dal) alternate with iron leaders (hurali saaru/kollu rasam kulthi, sprouted matki misal/usal, masoor tadka) and gentle split dals (moong pesarattu, toor sambar), all 8 pulses across the week, never the same dal lunch+dinner. Start-day picker (defaults to today) + portion picker (25g/30g/40g dry per serving, two servings/day), per-day totals from dal alone (60g dry/day at standard portion ≈13.7g protein, 3.9mg iron, ≥60µg folate average — folate is a lower bound where IFCT is missing), soak/sprout prep + vitamin-C pairing per day, week's dry shopping list (420g at 30g servings), chai-gap reminder. Honest raw-vs-cooked counting throughout (thin sambar/rasam counted by dry grams). Go mirror + tests both sides; service-worker cache v14.

## v0.5.3 — 2026-12-31
- "Dal & pulses, honestly" Explore card (daily research Day 2): IFCT 2017 raw table for masoor/moong/toor/chana dal/rajma/horse gram (kulthi)/matki/soya with regional names + home dishes (sambar, rajma-chawal, hurali saaru, misal), 30g-dry katori portions (30g masoor ≈97 kcal, 7.3g protein, 2.1mg iron — not "24g protein" per bowl), cooked plain equivalents (~105–164 kcal/100g cooked vs 299–381 raw — raw ≠ cooked), My Plate 85g pulses raw/day, ICMR-NIN 2024 iron table (greens 8.07, pulses 6.25, milk 0.18 mg/100g raw) + absorption rules (vitamin C on plate, sprout/ferment/soak, tea/coffee ≥1 hour from meals). Go mirror + tests both sides; service-worker cache v13.

## v0.5.2 — 2026-12-30
- "Millets, honestly" Explore card (daily research Day 1): IFCT 2017 raw table for ragi/bajra/jowar/samai/kodo with regional names + home dishes (ragi mudde, bajra khichdi, jowar bhakri, samai pongal), 30g/40g dry-flour portions (40g ragi ≈128 kcal, 146mg calcium), cooked equivalents (~119 kcal/100g cooked; 150g cooked ≈50–60g dry — raw ≠ cooked), ICMR-NIN 2024 My Plate refinements (vegetables 400g = 100g greens + 250g other + 50g roots; millets 30–40% of cereals raw; cereal:pulse 3:1; oil 20g sedentary women / 27g at 2,000 kcal; 200ml katori note). Go mirror + tests both sides; service-worker cache v12.

## v0.5.1 — 2026-12-29
- Rebuild/shuffle plan: dish selection was deterministic (same inputs -> same meals, by cycle-day rotation), so rebuilding served the identical plan. New 🔀 Rebuild / shuffle button — and tapping Build again with unchanged details — now rotates every meal slot to different dishes at exactly the same calories/protein (engine `variant` counter, JS + Go API).
- Per-meal actions on today's meals and every 7-day chart meal: 🔀 Swap this meal (prefers a dish not used that week; exchanges with another day when the pool is exactly 7, so the week stays repeat-free) and 👎 Don't like — never show (remembered in localStorage on-device only, removed from all future pools, undo/clear chips in the plan).
- Go API: `variant`, `disliked_dishes`, `meal_swaps` ("dayIndex:slot" -> count) inputs, echoed in the plan; meals gain `slot`. Service-worker cache v8.

## v0.5.0 — 2026-12-29
- Fun, decluttered frontend: four tabs — 🌸 Today / 📅 7-day plan / 🍛 Explore / 💧 Track (hash-routed, bottom tab bar on mobile, sticky pill tabs on desktop) instead of one long scroll. Today's plan, the 7-day chart and the reference material no longer pile onto a single page.
- Today shows headline numbers first: cycle progress bar (day x of y + phase), nourishing/treat split bar, macro cards, meal cards with exact quantity up front and why/nutrients/portions/cycle note collapsed under "Why this meal?". 7-day chart is day cards (today highlighted) with per-meal quantity/nutrients on tap; Explore collapses region foods, nutrient catalogue, ICMR-NIN reference, PCOD guidance and anti-hunger guards into expandable sections. Empty states guide you to build a plan; print/PDF still shows everything.
- Nothing removed: all 44 pre-existing feature ids, form fields, languages (tab labels translated in all 23), PWA/offline (service-worker cache v7, ui.js precached) preserved — guarded by new docs/ui.test.js plus a DOM render check (Karnataka luteal parity 1510 = 1280 + 230 unchanged).

## v0.4.1 — 2026-12-29
- Exact quantities on every meal and every 7-day chart dish, scaled lose/maintain/gain: pieces, grams (raw flour/rice stated), cups/katori cooked, tsp oil/ghee total, dal/sabzi/salad grams. Dish explorer shows maintain quantity too.
- Paratha (and thepla/thalipeeth, deep-fried snacks, sweets) honestly labelled occasional / treat-leaning — not a healthy daily staple — max 1-2 times/week inside the treat budget, with healthier swaps (dry-roti with same filling, moong chilla, sattu/methi roti). Example lose: 1 small aloo paratha (60g flour, max 1 tsp oil) + curd 100g + vegetables/salad 200g.
- Go API meals gain quantity/health_label/healthier_swap; JS cfPortion mirrored in Go dishPortion; tests cover all 541 dishes x 3 goals.

## v0.4.0 — 2026-12-29
- Authentic regional dish library: 541 dishes across 15 regions (28 states + 8 UTs), each with its real regional name in native script + transliteration, ingredients, how it is made, and women-focused nutrients (iron, calcium, folate, omega-3, B12, vitamin A/retinol, niacin). Researched from regional food writing; sources in docs/regional-food-sources.md. Single source scripts/gen_dishes.py generates docs/dishes.js + Go mirror.
- No-repeat 7-day chart: >=7 diet-appropriate dishes per meal slot per region, so breakfast/lunch/snack/dinner never repeat within a week for vegetarian, vegan (dairy-swap noted), eggetarian or non-vegetarian. Searchable dish explorer on the site.
- 📸 Plate-photo calorie estimator: add a photo, tap foods you see (82 Indian foods with native names + standard portions), slide portions, get approximate kcal/protein/carbs with an honest ±25% range and comparison to your plan. Fully on-device by default; optional bring-your-own OpenAI-compatible API key pre-fills foods from the photo (photo sent only to your endpoint, key stored only if you tick remember). Disclaimer included.

## v0.3.0 — 2026-12-29
- Exhaustive regional food library: local fruits, vegetables, greens, pulses, grains, nuts/seeds, fermented foods for all 15 regions; 4 dishes per meal slot.
- 7-day varied chart by state/region with fruit + nutrient focus per day, phase advancing across the week; per-meal protein/carbs/nutrients.
- PCOD/PCOS-friendly guidance (2023 International PCOS Guideline: no single diet, plate, swaps, myths, movement) — education only, calories unchanged.
- Nutrient catalogue for women from food only: vitamins A (retinol/beta-carotene), B1/B2/B3 niacin-niacinamide, B6, folate, B12, C, D, E, K, omega-3, iron, calcium, magnesium, zinc, potassium, protein/carbs/fibre with ICMR-NIN RDAs.

## v0.2.0 — 2026-12-29
- Indian population data: ICMR-NIN RDA 2020 / Dietary Guidelines 2024 / My Plate scaled per plan, Asian BMI cut-offs + optional waist warning, fibre floor 30g, salt/sugar/oil guides; sources cited in docs/india-nutrition-data.md (incl. IFCT 2017, NFHS-5).
- State-wise meal library: all 28 states + 8 UTs → 15 food regions with locally available dishes, iron foods and local treats; `state` input + `GET /api/regions`.
- Lose/maintain/gain portion guidance for the same home dishes; goal, region, BMI and India context in plan JSON and UI.

## v0.1.0 — 2026-12-29
- Cycle-phase-aware calorie/macro engine (Mifflin–St Jeor, safe pace caps, 1400 kcal floor, luteal allowance).
- Guilt-free treat allowance (10–15% by phase) with portion options, cravings ranked first.
- Indian-friendly 4-meal plans for vegetarian/non-vegetarian/eggetarian/vegan.
- Optional AI coach note via any OpenAI-compatible API, rule-based fallback.
- Responsive embedded UI, Postgres or in-memory storage, Docker Compose.
