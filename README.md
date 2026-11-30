- Mobile rainfall entry: kept the 24-hour review field in the rainfall dialog and added one-tap **T — Trace**, **0 — No rain**, and **Clear** controls for the main 3-hour/6-hour exact-rainfall field so phone users no longer need an alphabetic keyboard.
# PAGASA SYNOP Validator — v0.16.6 Consolidated QA 2 REVIEW

**Review build, not yet approved or deployed.** Based on the complete consolidated QA 1 GitHub-ready package. Contains all original Cases 1–7, plus Case 8 present/past weather history validation. Existing rules, alarm, UI, weather/rainfall/pressure history keys and functions are preserved.

## What changed (Case 8)

- Saved 7wwW1W2 codes now reside alongside existing per-station, per-UTC-time observation records, under `pagasaSynopObservationHistoryV2` (no migration).
- At 00/06/12/18 UTC, evaluate preceding six-hour past-weather interval, especially the intervening 3-hour observation. At 03/09/15/21 UTC use preceding three-hour interval.
- Cross-check previous observed `ww` and earlier `W1W2` *only when their time interval is wholly within the current period*.
- W1 < W2 is an ERROR; saved clear evidence of omitted significant weather is an ERROR. Rainfall without adequate weather history, when W1W2 excludes precipitation, is a **WARNING to verify** rather than a false inferred error.
- Do not infer intensity/type from amount: 9 mm does not itself establish heavy rain, showers or a thunderstorm.
- Known example: saved `79581` at 21 UTC (ww95 thunderstorm, W1=8 showers), then `76098` at 00 UTC (ww60 rain) — correct if no other weather overrides. `76001` at 00 UTC is inconsistent and reverses W1/W2 order.

## File guide

- `dist/js/ruleset.js`: fully commented SYNOP parsing and meteorological rules; new Case 8 weather consistency checker.
- `dist/js/history.js`: browser-only observation history; new saved weather record helper.
- `dist/js/app.js`: history retrieval and weather save on Validate; no server.
- `dist/js/ruleset-config.js`: version and editable meteorological settings.
- `tests/past-weather-history-case-8.test.mjs`: new Case 8 regression checks.
- `QA2_TEST_REPORT.md`, `QA2_TESTING_AND_GITHUB_GUIDE.md`: evidence, browser tests and GitHub instructions.
- `dist/pdf/PAGASA_SYNOP_Validator_Ruleset_v0.16.6_QA2_REVIEW.pdf`: current addendum + preserved QA1 ruleset for the old cases.

## GitHub Desktop / VS Code Live Server

1. In GitHub Desktop, check out **testing** and Pull origin before updating; do not change the Pages branch yet.
2. Make a backup or tag of `main` if not already done. Extract this ZIP **into the repository root**, not a nested folder, replacing corresponding project files; never touch `.git`.
3. Review the GitHub Desktop Changes tab; ensure prior rules and unrelated changes are retained. If the repository has newer edits, compare/diff rather than blindly overwriting.
4. Open `index.html` via VS Code Live Server. First validate and save the **21 UTC** report containing `79581`, then validate the **00 UTC** report with `76098`, using the correct UTC dates. Same station/browser/origin is necessary.
5. Run your earlier seven cases and manual acceptance checklist. Optional automated Node test: `node tests/past-weather-history-case-8.test.mjs` and each original `tests/*.test.mjs` (for the legacy date-dependent test: `node --import ./tests/fixed-release-clock.mjs tests/ruleset-regression.test.mjs`). No Python required.
6. Commit with message such as `QA2: past weather history verification`, Push origin to `testing`.
7. On GitHub: **Pull requests → New pull request**, base `main`, compare `testing`. Review, and merge only after operator acceptance. If `main` is not yet synced to the current approved candidate, first align it separately using a reviewed approved source, keeping Pages on its present branch until approved.
8. In `Settings → Pages`, publish from `main` only when `main` is approved and has the intended files. Normal workflow thereafter: `testing` → PR → `main`. Never Force Push to bypass conflicts.

This is a static site with browser-local data. Test new updates in the same browser origin if you want history preserved; localhost and GitHub Pages do **not** share saved history. Tests show code-level behavior, not an official WMO/PAGASA certification.
