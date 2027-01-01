# CycleFuel 🌸

> **🌐 Live website:** [samantaraichand1.github.io/cyclefuel](https://samantaraichand1.github.io/cyclefuel/) — free, no account, runs entirely in your browser.
>
> The public site is the static build in [`docs/`](docs/) served by GitHub Pages (client-side port of the same nutrition engine and state-wise meal data). It is also an **installable app (PWA)** — see below.

## 📱 Install as an app (free, works offline)

Open [samantaraichand1.github.io/cyclefuel](https://samantaraichand1.github.io/cyclefuel/) on your phone:

- **Android (Chrome):** tap **Install app** on the banner, or menu **⋮ → Install app / Add to Home screen**.
- **iPhone (Safari):** tap **Share ⬆ → Add to Home Screen → Add**.

CycleFuel then lives on your home screen like a normal app, opens full-screen, and works **offline** after the first visit (service worker caches the app; your plan is calculated on-device, nothing is sent or stored).

**An AI diet coach for women that plans food around your menstrual cycle** — how much nourishing food *and* how much junk food you can enjoy guilt-free, without going hungry, on the way from your current weight to your goal weight.

Most diet apps pretend every day is the same. It isn't: in the luteal phase (the week before your period) resting energy use and appetite rise and sweet/carb cravings are biology, not a willpower failure. CycleFuel plans for that instead of fighting it.

## What it does

The site is organised into four friendly tabs — **🌸 Today** (your details, today's calories/meals/treats), **📅 7-day plan** (varied week chart, grocery list, budget), **🍛 Explore** (cycle-phase focus, regional foods, nutrients, plate-photo calories, dish library) and **💧 Track** (water/sleep/mood, period reminders) — with a thumb-friendly bottom tab bar on phones, so nothing is buried in one long scroll.

Enter age, height, current weight, goal weight, activity, cycle day/length, diet (vegetarian / non-vegetarian / eggetarian / vegan), **your Indian state**, and cravings. You get:

- **Cycle phase** (menstrual / follicular / ovulation / luteal) with what is happening hormonally, focus nutrients (e.g. iron + vitamin C during periods, magnesium/complex carbs in luteal), and foods to eat more of.
- **Daily calories** from Mifflin–St Jeor BMR × activity, adjusted for your goal at a **safe pace (max ~0.5 kg/week loss)**, with a **1400 kcal safety floor** and a small luteal-phase allowance (+150 kcal).
- **The guilt-free split**: e.g. `1280 kcal nourishing + 230 kcal treats (15% in luteal, 10–12% otherwise)` — with concrete treat portions that fit (samosa, gulab jamun, ice cream, pizza slice…), your cravings ranked first.
- **Macros** (protein-anchored ~1.6 g/kg, fibre 30 g+ per ICMR-NIN) and a 4-meal plan with calories and protein per meal.
- **Meals from your state** 🇮🇳: all 28 states + 8 UTs map to 15 food regions with locally available dishes — sattu & litti in Bihar, ragi mudde in Karnataka, puttu-kadala in Kerala, thepla in Gujarat, dalma in Odisha… The same home dish serves **lose / maintain / gain**; only portions change (shrink cereal & double vegetables to lose, add cereal + ghee/peanuts to gain). Local treats (thekua, mishti doi, Mysore pak…) join the guilt-free list.
- **Indian reference data**: ICMR-NIN RDA/My Plate values scaled to your day, Asian BMI cut-offs (healthy 18.5–22.9), iron 29 mg / calcium 1000 mg / salt ≤5 g / sugar <5% — see [docs/india-nutrition-data.md](docs/india-nutrition-data.md) for sources (ICMR-NIN 2020/2024, IFCT 2017, NFHS-5).
- **541 authentic regional dishes** 🍽️: every dish with its real name in its own script (लिट्टी चोखा, ರಾಗಿ ಮುದ್ದೆ, পখাল ভাত, ꯏꯔꯣꯝꯕ…), ingredients, how it is made, and what it gives women (iron, calcium, folate, omega-3, B12, vitamin A, niacin). Searchable explorer on the site; sources in [docs/regional-food-sources.md](docs/regional-food-sources.md).
- **Rebuild / shuffle, swap, dislike** 🔀: don't like the meals? **Rebuild / shuffle plan** (or tap Build again with the same details) serves different dishes at exactly the same calories and protein. Every meal — today and each 7-day chart meal — has **Swap this meal** and **👎 Don't like — never show**; dislikes are remembered on your device only and never served again (undo/clear anytime). Swaps keep the week repeat-free.
- **7-day chart, no repeats** 📅: ≥7 diet-appropriate dishes per meal slot per region, so breakfast/lunch/snack/dinner never repeat within your week — vegetarian, vegan (dairy swaps noted), eggetarian or non-vegetarian. Fruit of the day + nutrient focus per day, protein/carbs/nutrients per meal.
- **📸 Plate-photo calorie estimator**: add a photo of your plate, tap the foods you see (82 Indian foods, native names, standard portions), slide portions to match, and get approximate kcal/protein/carbs with an honest ±25% range, compared with your day's plan. Fully on-device by default; optional bring-your-own AI key can pre-fill foods from the photo (sent only to your endpoint). Approximation only — see disclaimer on the site.
- **PCOD/PCOS-friendly guidance** (tick the box): plate method, foods to favour, limit-not-ban list, Indian swaps, movement and myth-busting per the 2023 International PCOS Guideline — no bans, no dairy/gluten/soya elimination, education only.
- **🫘 Dal & pulses, honestly + 7-day dal rotation planner**: IFCT 2017 raw values vs cooked (raw ≠ cooked), 30g-dry katori portions, iron absorption rules, and a week of rajma/kulthi/matki/masoor/moong/toor/chana/soya rotation for folate+iron variety with regional dishes, soak/sprout prep, portion picker and dry shopping list.
- **🥬 Greens, honestly**: IFCT 2017 raw values for methi/chaulai/moringa/palak/sarson/gongura/agathi/bathua, portions counted by raw bunch weight (greens shrink when cooked — raw ≠ cooked), 100g/day My Plate target, oxalate honesty (palak is not a calcium food), the What India Eats vegetable gap (8.8% rural / 17% urban meet the recommendation), and a bunch-to-katori slider visual (50–200g raw bunch → cooked katoris, honest typical range: 100g raw ≈ ½–1 loosely-filled 200ml katori).
- **Nutrients from food**: vitamins A (retinol + beta-carotene), B-complex incl. niacin/niacinamide, C, D, E, K, omega-3, iron, calcium, magnesium and more — ICMR-NIN women's RDAs and Indian food sources, plus every region's fruits/vegetables/greens/pulses/grains/nuts/fermented foods.
- **All state languages** 🇮🇳: language picker with English + all 22 scheduled languages (हिंदी, বাংলা, తెలుగు, தமிழ், मराठी, ગુજરાતી, ಕನ್ನಡ, മലയാളം, ଓଡ଼ିଆ, ਪੰਜਾਬੀ, অসমীয়া, اردو, संस्कृतम्, मैथिली, कोंकणी, नेपाली, डोगरी, बड़ो, ꯃꯩꯇꯩꯂꯣꯟ, ᱥᱟᱱᱛᱟᱲᱤ, سنڌي, کٲشیر), each labelled with its states; picking your state auto-suggests its language, choice remembered, Hindi/English fallback. Meal names stay as local dish names.
- **Period reminders** 🔔: enter last period date → PWA notifications (2 days before + expected day, while app is open) plus a downloadable calendar (.ics) reminder that works always.
- **Grocery list** 🛒: auto-generated from your 7-day chart with My Plate quantities, copyable.
- **Water / sleep / mood tracker** 💧😴: daily log with 7-day history, stored only on your device.
- **Share** 📤: send your plan on WhatsApp, or Print / save as PDF.
- **Budget meals** ₹: set a ₹/day budget, get a rough home-cooked cost estimate and cheapest-protein/iron swaps.
- **Anti-hunger guards**: protein-first breakfast, planned 4–5 pm snack, volume eating, sleep — so the plan is livable.
- **AI coach note** (optional): with `AI_API_KEY` set, an OpenAI-compatible model writes a warm personalised note. The numbers always come from the deterministic engine — the AI can never change them. No key / AI error → rule-based note automatically.

## Safety by design

- Adults only; goals implying BMI < 18.5 are rejected.
- Never prescribes below 1400 kcal; loss pace capped; warnings shown when caps apply.
- Shame-free language: treats are *planned*, not earned or punished.

> **Disclaimer:** General nutrition education only — not medical advice. Cycle phase here is an estimate, not contraception or a diagnosis. If you are pregnant, breastfeeding, under 18, have PCOS/endometriosis, diabetes, an eating-disorder history, or take medication affected by diet, talk to a doctor or registered dietitian before changing how you eat.

## Run it

```bash
# Zero setup (in-memory store, rule-based coach)
go run ./cmd/cyclefuel        # http://localhost:8080

# Full stack: app + Postgres, optional AI coach
cp .env.example .env          # optionally add AI_API_KEY
docker compose up --build
```

Environment: `PORT` (8080), `DATABASE_URL` (Postgres; omit for in-memory), `AI_API_KEY`, `AI_BASE_URL` (default `https://api.openai.com/v1`, any OpenAI-compatible endpoint works), `AI_MODEL` (default `gpt-4o-mini`). Note: when AI is enabled, your inputs and plan are sent to that provider to write the coach note.

## API

```bash
curl -X POST localhost:8080/api/plan -H 'Content-Type: application/json' -d '{
  "age_years":28,"height_cm":162,"current_weight_kg":68,"goal_weight_kg":60,
  "activity":"light","cycle_day":24,"cycle_length":28,
  "diet":"vegetarian","state":"Karnataka","cravings":["samosa"],
  "variant":1,"disliked_dishes":["Thatte Idli"],"meal_swaps":{"0:lunch":1}}'
# variant = rebuild/shuffle counter; meal_swaps keys are "dayIndex:slot"
curl localhost:8080/api/regions # states, regions, staples, iron foods
curl localhost:8080/api/plans   # recent anonymous plans
curl localhost:8080/healthz
```

## Architecture

Go backend (stdlib HTTP), embedded responsive frontend, Postgres via pgx (optional). The nutrition engine (`internal/nutrition`) is pure and unit-tested; `internal/ai` is a best-effort enhancement with rule fallback; `internal/store` abstracts Postgres/in-memory. See [docs/architecture.md](docs/architecture.md).

```bash
make test   # go vet + go test ./...
```

## Roadmap

Cycle-history tracking & phase prediction, weight-trend check-ins that adapt calories, grocery lists from My Plate quantities, more dishes per state (contributions welcome — see CONTRIBUTING), more regional-language depth (plan text).

MIT © Samanta Kumari
