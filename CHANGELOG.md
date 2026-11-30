- Mobile rainfall entry: kept the 24-hour review field in the rainfall dialog and added one-tap **T — Trace**, **0 — No rain**, and **Clear** controls for the main 3-hour/6-hour exact-rainfall field so phone users no longer need an alphabetic keyboard.
## v0.16.6 Consolidated QA 2 (review, 29 November 2026)

- Added Case 8 weather history / W1W2 consistency and 3h/6h observation-window cross-checks.
- Reuses browser-local station/UTC timestamp, preserving existing storage key.
- Errors for definite significant past-weather contradictions and W1W2 ordering; warnings for wet reporting periods with inadequate weather history.
- Added automated regression cases and consolidated addendum; no production deployment.

## v0.16.6-review - rainfall omission patch (2026-11-21)
See RAINFALL_OMISSION_REVIEW.md. Targeted Section 3 `7R24R24R24R24` and Section 5 `2RRRR` missing-group errors; evidence-aware warnings; insertion cursor and tests. No deployment.

## v0.16.6-review — 20 November 2026 — NOT RELEASED
- Recognize plain 333 and 333i7i8; i7=1 24-hour rainfall occurrence consistency, i8 0–4 reportable cloud-group count.
- Retain and document new Nh, dry-bulb and min/max checks from review branch.
- Create review ruleset PDF: new change pages + intact v0.16.5 archived ruleset.
- Update GitHub Pages ruleset link, UI displayed version, JS/CSS cache tokens. No storage-key changes.

## Unreleased review — Section 3 i7/i8 consistency checks

- Check i8 (0–4) against the count of reportable-cloud 8NsChshs groups, not the sum of cloud cover.
- Crosscheck the explicitly documented i7=1 rainfall-occurrence meaning with encoded or saved previous-24-hour rain, separating dry contradictions from unavailable evidence.
- Preserve bare 333 and all other existing rules, history and alarm features. See SECTION3_INDICATOR_CROSSCHECK_REVIEW.md.

## Unreleased review — Section 3 header compatibility

- Recognize either `333` or five-digit `333i7i8` (two numeric indicators) as the Section 3 delimiter.
- Keep the `i7i8` digits within the header; groups following it are parsed as Section 3 instead of generating false Section 1 duplicate findings.
- Preserve all existing Section 1, Section 3, rainfall, cloud, temperature, pressure and alarm rules. No browser storage keys changed.
- Added the reported station 98329 observation and plain-`333` equivalence regression test.
- This is a review build, not a published or agency-approved release.

# Change log

## v0.14.3 visibility thresholds

- Heavy precipitation now accepts horizontal visibility of 2 km or less.
- Present weather 40 now accepts horizontal visibility of 2 km or less and flags values above 2 km.
- Updated asset version parameters so browsers load the revised rules instead of a cached v0.14.2 file.

## v0.14.2 site-document update

- Made the header Ruleset v0.14.2 badge clickable.
- Added an in-site ruleset viewer page.
- Added a direct PDF download option for operational review.

## v0.14.2-separated

- Fixed email feedback not opening on some browsers and hosted pages.
- Replaced direct page navigation with an actual `mailto:` link click.
- Shortened the email draft to avoid mail-handler URL-length limits.
- Added a visible confirmation and clipboard fallback when no default email
  application is configured.

## v0.14.1-separated

- Added a **Report checker issue** button for operational feedback.
- The button opens the user's default email application with a draft addressed
  to `renieragas@gmail.com`.
- The draft includes the entered SYNOP code, ruleset version, validation
  summary, findings, and choices for a missed error or a false error flag.
- The webpage does not send or store the observation automatically; the user
  reviews the draft before sending it.

## v0.14-separated

- Aligned the cloud-layer amount check with the 2023 PAGASA amended SSO
  guidelines: individual `Ns` values are estimated as if other layers did not
  exist and are no longer added to derive `Nh`.
- Added the official overlapping-layer regression example (`Nh=5`, 3 oktas
  Cumulus, 4 oktas Stratocumulus).
- Expanded combined cloud-type mappings, including `CL=8` for both Cumulus and
  Stratocumulus and `CM=7` for Ac with As/Ns.
- Added omission and vertical-visibility rules for `N=0`, `N=9`, and `N=/`.
- Limited the Section 1 `h` comparison to the lowest reported low-cloud layer.
- Restored the first site's visible layout and wording while retaining the
  separated ruleset architecture.

## v0.13.1-separated

- Fixed a browser startup failure caused by duplicate global names in
  `ruleset.js` and `app.js`.
- Wrapped the page controller in a private scope.
- Added a regression test that loads all three scripts in browser order.

## v0.13-separated

- Separated editable rule settings into `ruleset-config.js`.
- Separated parsing and meteorological validation into `ruleset.js`.
- Reduced `app.js` to webpage controls and result rendering.
- Added beginner-oriented comments and a ruleset editing guide.
- Preserved the v0.12 validation behavior and regression examples.

## v0.16.6 October replay diagnostics — 2026-11-21 (review)
- Reference UTC slots and comparison basis shown for 3h/24h pressure; explicit missing-history guidance.
- Reportable Section 3 cloud fields decoded; targeted malformed length and Section 5-placement errors.
- Rainfall omission checks verified against five October log-derived synthetic observations; zero, Trace, dry and unknown regressions maintained.
- No source data or history storage keys changed; review only.

## v0.16.6 October Replay — Copy/Clear button UI review
- Prominent filled Copy and outlined Clear buttons at top of code editor; improved tap sizing and keyboard-focus feedback. No changes to validation engine or storage keys.

- Review: flag a missing Section 3 reportable middle cloud when N-Nh >= 3, CM indicates middle cloud and CH=0; add regression for 24 Nov 2026.

## v0.16.6-review - cloud identifier cross-check (2026-11-24)
- Preserve confirmed missing middle-cloud group error when CH=0 and N-Nh reaches reportable threshold.
- Warn about missing middle and high reportable-cloud layers whenever CM/CH identifies the family, even if total cloud cover does not prove the missing layer meets the 1-3-5 threshold; verify observed Ns before correcting the SYNOP.
- Decode 569 middle/high direction 9 as unknown movement, not absent cloud. No new meteorological thresholds or storage keys.
- Add cloud-identifier-missing.test.mjs, update prior cloud regression, and invalidate cached ruleset script.

## 2026-11-24 — all-three-level cloud review
- Added combined upper-level coverage warning/error without assuming one okta of overlap.
- Kept separate missing-middle and missing-high findings.
- Added 36 executable manual samples, 144 enumerated issue labels/variants, fixed-date regression, updated ruleset PDF addendum.
- No history-key changes; not deployed.
