# Changelog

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
