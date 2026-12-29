# Changelog

## v0.4.0 — 2026-12-29
- Authentic regional dish library: 502 dishes across 15 regions (28 states + 8 UTs), each with its real regional name in native script + transliteration, ingredients, how it is made, and women-focused nutrients (iron, calcium, folate, omega-3, B12, vitamin A/retinol, niacin). Researched from regional food writing; sources in docs/regional-food-sources.md. Single source scripts/gen_dishes.py generates docs/dishes.js + Go mirror.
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
