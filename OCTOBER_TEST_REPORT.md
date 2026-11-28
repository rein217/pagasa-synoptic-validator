# PAGASA SYNOP Validator v0.16.6 — October replay review results

**Status:** REVIEW ONLY. This does not modify the released main, secondary monthly, or third trial ChatGPT Sites; it does not deploy to GitHub. Source baseline: v0.16.6 rainfall-omissions review.

## Changes
- Existing missing Section 3 `7R24R24R24R24` and Section 5 `2RRRR` checks retained, including distinct errors for confirmed positive or Trace, and warnings for saved wet evidence without confirmed exact totals. The cards already identify the group and insertion position; no new meteorological assumption was added.
- Both 3-hour 5appp and 24-hour 58/59 comparisons now display the reference reading, full UTC date/time and pressure type (station pressure or MSLP). When unavailable, the required reference slot is explicitly shown as NOT AVAILABLE. This is displayed in the decoded overview and relevant findings.
- Section 3 cloud `8NsChshs` groups now display decoded Ns, genus C, hshs and reported total N. A specific error is given for wrong group length or an 8NsChshs-form group misplaced after 555. Prior indicator checks and total cloud cover consistency rules remain intact. Plausible 5-digit groups are not automatically corrected based solely on log fragments.

## October 2026 replay test evidence
The original dataset is `October_2026_SYNOP_Validator_Replay.csv` (229 records, supplied via user Library). `OCTOBER_FIXTURE_EXCERPTS.json` reproduces selected logged fragments and the dataset's SYNTHETIC full SYNOP reports. Confirmed rain values were constructed from logged corrected groups, not separately observed amounts.

- Section 3 missing: Oct 2 Tanay 98433 `70004`, Oct 5 98430 `70004`, Oct 31 98329 `70006` => targeted omission error with confirmed rain. Section 5 missing: Oct 12 Tanay `20093`, Oct 30 Tanay `20006` => targeted omission error with confirmed six-hour rain. Trace triggers; zero and unknown do not trigger a wet-required missing-group error.
- Alabat 98435: Oct 17 18 UTC `57008`/`57018` 3-hour tendency, Oct 15 00 UTC `58014`/`59014` 24-hour pressure. MSLP reference values **derived from correction** are test fixtures, NOT independently verified readings. Missing history explicitly identifies required UTC slot. Tanay 98433 and Tayabas 98427 require station pressure for both periods.
- Tanay cloud: Oct 8 `85607` has Ns=5 exceeding synthetic N=4; the existing N-consistency rule flags it. Oct 9 `34272` triggers the existing wrong-indicator finding. Oct 13 `83357` vs `84357` is a plausible code pair: code decoding is displayed, but without original cloud observations the chosen correction cannot be independently validated. Structural malformed-length and Section 5-placement cases were additionally tested.

## Test results
Eight suites passed in the GitHub-layout package:
1. additional-errors.test.mjs — PASS
2. alarm.test.mjs — PASS
3. cloud-regression.test.mjs — PASS
4. review-features.test.mjs — PASS
5. section3-indicators.test.mjs — PASS
6. rainfall-omission.test.mjs — PASS
7. october-replay-review.test.mjs — PASS
8. ruleset-regression.test.mjs — PASS using `node --import ./tests/fixed-release-clock.mjs tests/ruleset-regression.test.mjs` (test-only fixed release clock, not deployed)

The historical code fragments are not equivalent to archived meteorological measurements. Actual observer rainfall inputs, contemporaneous station-pressure/MSLP readings and cloud observation logs are required for final operational verification.

## Test commands
Run from extracted GitHub ZIP root:
```
node tests/october-replay-review.test.mjs
node tests/rainfall-omission.test.mjs
node --import ./tests/fixed-release-clock.mjs tests/ruleset-regression.test.mjs
```

## Layouts
- ChatGPT Site source ZIP: serves `dist/index.html`. This is NOT published automatically.
- GitHub ZIP: root `index.html`, `ruleset.html` plus `dist/` assets, tests and docs. No GitHub branch has been modified.
