# Validation report — 20 November 2026

Source: PAGASA_SYNOP_Validator_333i7i8_Crosscheck_GitHub_REVIEW.zip, with ONLY version/display/documentation changes for v0.16.6-review.

- additional-errors.test.mjs: PASS
- alarm.test.mjs: PASS
- cloud-regression.test.mjs: PASS
- review-features.test.mjs: PASS
- section3-indicators.test.mjs: PASS
- ruleset-regression.test.mjs: PASS **using archived fixed-release-clock.mjs** (inherited date-dependent history fixtures)

Run from extracted ZIP folder:

    node tests/additional-errors.test.mjs
    node tests/alarm.test.mjs
    node tests/cloud-regression.test.mjs
    node tests/review-features.test.mjs
    node tests/section3-indicators.test.mjs
    node --import ./tests/fixed-release-clock.mjs tests/ruleset-regression.test.mjs

`tests/fixed-release-clock.mjs` is a test-only tool; do not import it into the web page. Source changes remain unapproved for the main ChatGPT Site. Browser visual/audio and GitHub Pages deployment were NOT verified live.
