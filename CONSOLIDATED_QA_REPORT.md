# PAGASA SYNOP Validator — consolidated acceptance and regression audit

**Build:** v0.16.6-review / consolidated QA 1, 28 November 2026. **Status:** testing-branch candidate; not deployed or merged.

## Source baseline and scope
- Original released reference: archived `v0.16.5` ruleset and tests from Continuity 2026-11-16.
- Immediate implementation baseline: `PAGASA_SYNOP_v0.16.6_All_Cloud_Levels_GitHub_REVIEW.zip`.
- Diff-based inspection focused on preserving earlier pressure, weather, precipitation, temperature, alarm, and cloud rules; previously shipped tests were rerun.
- New explicit regression suite: `tests/consolidated-cases-1-to-7.test.mjs`.

## Seven manual acceptance cases

| Case | Input characteristic | Updated behavior |
|---|---|---|
| 1 | CB + Stratocumulus + present but unquantified CM, N=6 or 8 | Height-ordered 1/3/5 thresholds; unquantified missing upper cloud remains WARNING, never a derived definite ERROR; CB is specially reportable without always occupying an ordinary selection slot |
| 2 | `56009` while low clouds are reported | DL=0 is consistent with stationary low clouds; no false missing-cloud error |
| 3 | N=2, Nh=2, CM identified, one low layer | Suppress missing-middle warning: N=2 is below second-layer threshold of 3 |
| 4 | N=5, Nh=6, Stratocumulus Ns=4 | ERROR `Low-cloud cover exceeds total cloud cover` displayed first; dependent upper-layer warnings suppressed until corrected |
| 5 | Nh=3/CL=5 but Section 3 has only middle cloud | ERROR `Reportable low-cloud group missing` |
| 6 | `3971` and `401544` at 15 UTC | ERROR invalid group format; ERROR station pressure missing/unusable; MSLP finding preserved |
| 7 | Bare `555` before report end | ERROR `Empty Section 5` |

## Important interpretation boundaries
- `N - Nh` measures the portion not covered by low clouds; it does not uniquely determine individual upper-cloud `Ns` when multiple layers and overlaps are possible.
- Any cloud-layer `Ns` cannot exceed N. A missing layer cannot meet a higher threshold when N itself is below that threshold.
- 1/3/5 applies in increasing base-height order. A sub-threshold CB is still reported by exception and does not consume a normal selection slot.
- `Nh <= N` is unconditional when both are valid numeric amounts. Error ordering gives this basic inconsistency precedence.
- This build uses conservative warnings for unmeasured upper-layer amount; additional visual or observational information is necessary for a definite upper-layer omission.
- Existing low-cloud coverage warnings, CB 949 group checks, temperature, pressure history, alarm and rainfall computations remain in place.

## Regressions and limitations
- All new seven-case assertions pass (including CB-height and boundary variations).
- Existing tests passed except `ruleset-regression.test.mjs` when run against the live 28 Nov 2026 clock; its 2026-10 fixture relies on a pinned `Date.now()`.
- The exact same date-sensitive failure reproduced in the UNMODIFIED v0.16.5 and UNMODIFIED v0.16.6 source. Re-running with `node --import ./tests/fixed-release-clock.mjs tests/ruleset-regression.test.mjs` passes. The clock pin is a test-only helper, never added to production.
- Tests are Node-based static/logic checks. No live browser, network transmission, or PAGASA operational certification is claimed.
- A structural code/title audit is not a full formal equivalence proof of every meteorological branch; operator acceptance remains required.

## Run manually with VS Code Live Server (no Python)
1. Extract the complete GitHub ZIP into your local repository root, while on `testing`. Do not replace or delete `.git`.
2. In VS Code, open `index.html` using **Live Server**. The GitHub package uses root `index.html` and `dist/js` paths.
3. Paste the full SYNOP examples from your testing notes and check errors/warnings. Review Cloud/Pressure findings before approving.
4. If Node.js is available for optional automated checks, run `node tests/consolidated-cases-1-to-7.test.mjs` and the other `tests/*.test.mjs` files; use the test-only fixed clock for `ruleset-regression.test.mjs`.
5. Commit and push `testing` with GitHub Desktop; compare with `main` via pull request. Merge only after approval.

## String-literal finding-title audit (simple extraction)

- v0.16.5 literal titles found: 102
- Consolidated version literal titles found: 118
- Titles present in v0.16.5 but not found verbatim after update: 2

- `Exact 24-hour rainfall group unavailable` — superseded by more precise wet/trace omission and exact-amount confirmation rules
- `Six-hour rainfall coding unavailable` — superseded by Section 5 2RRRR wet/trace omission and confirmation rules

### Manual fixture catalog refresh

The 36 runnable SYNOP examples in the original manual acceptance checklist were rerun against the consolidated engine, and their expected-target table was updated. Old RULE-140/141/143 finding titles are explicitly marked superseded in the CSV catalog; existing identifiers remain traceable. Other 141 original catalog entries remain available for manual operator checking.
