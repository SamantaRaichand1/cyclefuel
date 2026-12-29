# Indian population data behind CycleFuel

CycleFuel v0.2 is built for Indian women eating Indian food in India —
not a Western diet chart with the names swapped. This page records the
data used, where it came from, and how each number is applied. Figures
below are population references, not personal medical advice.

## Why India-specific data matters

India carries under-nutrition and over-nutrition at the same time,
often in the same woman:

- **NFHS-5 (2019–21)**: 57% of women aged 15–49 were anaemic,
  24% were overweight or obese, and underweight remained common.
  → Every CycleFuel plan, at *any* calorie level and for lose /
  maintain / gain, protects iron, protein and calcium, and menstrual
  plans pair local iron foods with vitamin C (lemon/amla/citrus) and
  keep tea/coffee away from iron-rich meals.
- Indians develop metabolic risk at lower BMI than Western
  populations, so ICMR-NIN uses **Asian cut-offs: BMI 18.5–22.9
  healthy, 23–27.4 overweight, 27.5+ obese**, with waist above
  **80 cm in women** as an added-risk marker.
  → Plans report BMI with these cut-offs (and an optional waist
  warning), while still rejecting goals below BMI 18.5.

## Reference values used (ICMR-NIN)

From *Nutrient Requirements for Indians* (RDA/EAR, ICMR-NIN 2020) and
*Dietary Guidelines for Indians* (ICMR-NIN 2024):

| Value | Figure | How CycleFuel uses it |
|---|---|---|
| Energy, reference woman 55 kg | sedentary 1660, moderate 2130, heavy 2720 kcal/day | Shown in every plan as `india_context.reference_woman_kcal` next to the personalised Mifflin–St Jeor target |
| Protein RDA | 0.83 g/kg/day (EAR 0.66) | Floor reference; plans target ~1.6 g/kg for satiety/muscle during weight change, which the 2024 guidelines note is the useful upper range with resistance training |
| Iron RDA, women | 29 mg/day | Drives menstrual iron-food guidance per region |
| Calcium RDA | 1000 mg/day | Curd/milk or fortified soya kept in plans, incl. luteal phase |
| Fibre | ~30–40 g/day | Plan fibre floor raised to 30 g in v0.2 |
| Salt | ≤5 g/day | Shown in every plan |
| Added sugar | <5% of energy | Converted to a gram cap for the day's target; treats are planned inside the calorie budget, not added on top |
| Cooking oil | ~27 g per 2000 kcal (20–50 g by energy need) | Scaled to the day's target as `oil_guide_g` |
| Cereal:pulse | ~3:1 raw weight (+ milk/curd or soya) | Regional meals pair local cereals/millets with local dals in roughly this pattern |
| Weight-loss pace | ~0.5 kg/week considered safe; avoid rapid loss | Hard cap in the engine; 1400 kcal floor kept |

**My Plate for the Day** (ICMR-NIN, 2000 kcal, raw weights): cereals &
millets 250 g, pulses 85 g, milk/curd 300 ml, vegetables & greens
400 g, fruits 100 g, nuts & seeds 35 g, fats & oils 27 g.
→ Scaled to each user's target and returned as
`india_context.my_plate_raw_grams`, so a grocery list can be built
from locally available foods in the right proportions.

## Food composition

Dish and ingredient choices are grounded in the **Indian Food
Composition Tables 2017** (Longvah, Ananthan, Bhaskarachary &
Venkaiah; ICMR-NIN, Hyderabad) — 528 Indian foods, 151 components,
measured on Indian samples across six regions (e.g. ragi, bajra,
jowar and other millets; rajma, kala chana, horse gram and other
pulses; paneer; regional greens). IFCT values are for raw ingredients,
so cooked-dish calories in CycleFuel remain estimates and treat
portions are labelled approximate.

## Regional meal library

All **28 states + 8 UTs** map to 15 food regions
(`internal/nutrition/regional.go`, list via `GET /api/regions`).
Each region provides breakfast/lunch/snack/dinner dishes made from
staples actually sold and cooked there — e.g. sattu & litti in Bihar,
ragi mudde & bisi bele bath in Karnataka, puttu-kadala in Kerala,
thepla & handvo in Gujarat, dalma & pakhala in Odisha, rajma & haak
in J&K/Ladakh — plus local iron foods and local treats (thekua,
mishti doi, Mysore pak, ghevar…).

The same dish serves all three goals; only portions change:

- **Lose** — cereal portion shrinks ~⅓, vegetables/salad double,
  dal/protein stays full, oil/ghee measured.
- **Maintain** — My Plate proportions (¼ cereal, ¼ protein/dal,
  ½ vegetables/salad).
- **Gain** — extra cereal portion + 1 tsp ghee/oil or peanuts/
  coconut, full protein, slow surplus (≤0.25 kg/week).

Diet variants (vegetarian / vegan / eggetarian / non-vegetarian) swap
only the protein anchor — paneer/curd, soya/tofu, eggs, or local
fish/chicken — so nobody has to leave her home cuisine.

## Sources

1. ICMR-NIN. *A Brief Note on Nutrient Requirements for Indians,
   the Recommended Dietary Allowances (RDA) and the Estimated
   Average Requirements (EAR)*, 2020.
   https://www.nin.res.in/rdabook/brief_note.pdf
2. ICMR-NIN. *Dietary Guidelines for Indians*, 2024 (17 guidelines;
   My Plate for the Day; Asian BMI cut-offs; sugar/salt/oil limits).
   Publication listed by ICMR-NIN: https://nin.res.in/downloads/NIN_LOP_2026.pdf
3. ICMR-NIN. *What India Eats* report (dietary intake patterns,
   My Plate rationale).
   https://www.nin.res.in/downloads/What_India_Eats%20Report_13th_April_23.pdf
4. ICMR-NIN. Policy brief: *Promotion of "My Plate for the Day" and
   physical activity*.
   https://www.nin.res.in/brief/Policy%20Brief%20My%20Plate%20J18%2024.pdf
5. Longvah T. et al. *Indian Food Composition Tables 2017*.
   ICMR-National Institute of Nutrition, Hyderabad.
6. IIPS & ICF. *National Family Health Survey (NFHS-5), 2019–21* —
   anaemia 57% and overweight/obesity 24% in women aged 15–49.

> Disclaimer: general nutrition education only — not medical advice.
> If you are pregnant, breastfeeding, under 18, have PCOS/
> endometriosis, diabetes, anaemia, an eating-disorder history, or
> take medication affected by diet, talk to a doctor or registered
> dietitian before changing how you eat. Anaemia in particular needs
> testing and treatment, not just food changes.
