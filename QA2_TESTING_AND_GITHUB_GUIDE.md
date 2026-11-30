# QA 2 — Manual testing and GitHub Desktop steps

## Focus: Case 8

Enter the two SYNOP observations below **in chronological order** at station 98327. Select the matching UTC date before validating. Use the same browser and website origin and **press Validate** to store the weather history.

**21 UTC, 24 November 2026 — thunderstorm and earlier showers**

```text
SIPH20 RPLC 242100 AAXX 24211 98327 21456 83401 10277 20251 39918 40091 52002 79581 83970 333 20249 55020 56990 69927 81915 83620 88360 94945 =TEST
```

Expected for weather: valid 79581 (ww95 thunderstorm; W1=8 showers). This is a synthetic training report; 3-hour MSLP reference 1008.9 hPa, present MSLP 1009.1 hPa and exact 3-hour rainfall 0.2 mm.

**00 UTC, 25 November 2026 — correct past weather 98**

```text
SMPH20 RPLC 250000 AAXX 25001 98327 11460 83401 10277 20251 39921 40094 52003 60144 76098 83570 33312 20249 55020 56990 58004 70141 83620 88360 555 20020 =TEST
```

Expected: no past-weather conflict. `11460` supplies VV=60 (10 km) to avoid an unrelated light-rain visibility warning when ww=60. Previous MSLP from 21 UTC is 1009.1 hPa. Previous-day 00 UTC MSLP is 1009.0 hPa. Exact rainfall: six hours 2.0 mm, 24 hours 14.1 mm. Complete 24-hour rainfall history should be entered if testing total accumulation checks.

**00 UTC — deliberately wrong W1/W2**: change only `76098` → `76001`. Expected two ERRORS: past-weather conflict with saved 21 UTC thunderstorm/showers; W1W2 order invalid.

**00 UTC — no saved significant-weather evidence but confirmed rain**: use `76000`, remove prior saved weather in a *separate clean test profile*, and retain confirmed rainfall; expected WARNING: rainfall/past weather need verification. Do not erase operational history merely to run this test.

**Rain category only**: if 21 UTC saved `ww60` and no shower or thunderstorm was observed in that interval, 00 UTC W1W2=00 must be flagged for the observed rain; do not invent category 8 or 9.

**Intermediate 3-hour observation**: a weather event observed precisely at the beginning of the three-hour period should not by itself prove the event persisted into the period; verify with observations inside the interval. Test incomplete histories without automatically inferring bad past weather.

## Branch flow

**Before updating:** open GitHub Desktop, Fetch origin, checkout `testing`, Pull origin. Back up the existing approved `main` as a tag or archive. Extract new package contents into repository root (never remove `.git`). Review changed files and resolve any branch-specific additions before overwriting. Validate using VS Code Live Server. Commit and Push `testing`.

**Approval:** open GitHub Pull Request with **base `main` and compare `testing`**. Inspect the Files changed tab and automated/manual findings, then merge. `main` should be the production branch after Pages source is switched to main, but only after approval. Do not Force Push. When merge conflicts happen, inspect the full files `ruleset.js`, `history.js`, `app.js` and ensure no validation rule is lost.

**After merging:** switch local GitHub Desktop to `main`, Pull origin, then switch back to `testing` and synchronize from main before starting the next development iteration. GitHub Pages may remain temporarily on the older publishing branch until approval.
