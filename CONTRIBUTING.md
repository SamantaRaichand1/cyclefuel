# Contributing

Thanks for helping make CycleFuel kinder and smarter.

- Run `make test` (vet + unit tests) before opening a PR.
- Nutrition numbers must stay deterministic and safety-capped in
  `internal/nutrition` — never move calorie/macro logic into AI prompts.
- Keep language shame-free; treats are planned, never "cheats".
- New meal/treat entries need realistic portions and calories, with a source
  noted in the PR description.
- Anything medical (conditions, medication, pregnancy) belongs in the
  disclaimer, not in advice the app gives.
