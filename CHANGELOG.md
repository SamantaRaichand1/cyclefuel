# Changelog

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
