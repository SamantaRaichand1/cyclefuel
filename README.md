# CycleFuel 🌸

**An AI diet coach for women that plans food around your menstrual cycle** — how much nourishing food *and* how much junk food you can enjoy guilt-free, without going hungry, on the way from your current weight to your goal weight.

Most diet apps pretend every day is the same. It isn't: in the luteal phase (the week before your period) resting energy use and appetite rise and sweet/carb cravings are biology, not a willpower failure. CycleFuel plans for that instead of fighting it.

## What it does

Enter age, height, current weight, goal weight, activity, cycle day/length, diet (vegetarian / non-vegetarian / eggetarian / vegan) and cravings. You get:

- **Cycle phase** (menstrual / follicular / ovulation / luteal) with what is happening hormonally, focus nutrients (e.g. iron + vitamin C during periods, magnesium/complex carbs in luteal), and foods to eat more of.
- **Daily calories** from Mifflin–St Jeor BMR × activity, adjusted for your goal at a **safe pace (max ~0.5 kg/week loss)**, with a **1400 kcal safety floor** and a small luteal-phase allowance (+150 kcal).
- **The guilt-free split**: e.g. `1280 kcal nourishing + 230 kcal treats (15% in luteal, 10–12% otherwise)` — with concrete treat portions that fit (samosa, gulab jamun, ice cream, pizza slice…), your cravings ranked first.
- **Macros** (protein-anchored ~1.6 g/kg, fibre 25 g+) and a 4-meal Indian-friendly plan (breakfast/lunch/planned snack/dinner) with calories and protein per meal.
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
  "diet":"vegetarian","cravings":["samosa"]}'
curl localhost:8080/api/plans   # recent anonymous plans
curl localhost:8080/healthz
```

## Architecture

Go backend (stdlib HTTP), embedded responsive frontend, Postgres via pgx (optional). The nutrition engine (`internal/nutrition`) is pure and unit-tested; `internal/ai` is a best-effort enhancement with rule fallback; `internal/store` abstracts Postgres/in-memory. See [docs/architecture.md](docs/architecture.md).

```bash
make test   # go vet + go test ./...
```

## Roadmap

Cycle-history tracking & phase prediction, weight-trend check-ins that adapt calories, grocery lists, regional meal libraries, Hindi UI.

MIT © Samanta Kumari
