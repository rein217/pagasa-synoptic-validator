# Fixed-date regression results — 24 November 2026

Nine test suites PASS, including: additional-errors, alarm, cloud-identifier-missing, cloud-regression, october-replay-review, rainfall-omission, review-features, ruleset-regression, section3-indicators. The inherited ruleset suite used `node --import ./tests/fixed-release-clock.mjs tests/ruleset-regression.test.mjs` to pin October 13, 2026. No test helper is imported by deployed source.

Cases: N=6/Nh=3/CM=7/CH=0 missing middle group ERROR; N=5/Nh=3 missing middle group WARNING; reported middle group resolves missing-layer check; CH identifies high with no group WARNING; provable high omission ERROR; CM=CH=0 no false missing-layer flag. 569 indicator 9 means unknown motion, not absence.

Not verified: interactive browser/audio and public deployments. Existing historical ruleset PDF remains unchanged, with this review documented in Markdown only.
