# Ruleset editing guide

Current version: v0.16.5, including readable UTC rainfall labels.

- `dist/js/ruleset-config.js`: version, schedules, pressure basis and configurable values.
- `dist/js/ruleset.js`: parsing, meteorological checks and current-period rainfall evidence.
- `dist/js/history.js`: browser-local storage, dates, measured amounts and retention.
- `dist/js/app.js`: page controls, highlights, captions and rainfall popup.
- `dist/css/styles.css`: appearance.

Each JavaScript file includes comments explaining its role and batches of logic. Keep meteorological decisions in the ruleset rather than the page controller.

When changing a rule, add an operational example to the regression tests, update the version and asset cache suffix, and revise the ruleset PDF and HTML. The current PDF includes chronological addenda; the newest addendum takes precedence.

Exact input is below the checkbox and appears only while checked. Main reports use six hours, intermediates three hours. Matching current-period rainfall auto-selects the checkbox; a 24-hour total alone does not. T and Trace are accepted. Three-hour exact values remain separate from six-hour totals.

- `dist/js/alarm.js`: separate nonmeteorological observation reminders, audio and alarm settings. The alarm never changes findings in the validation engine.

### Unreleased v0.16.6 cloud-identifier consistency review
Section 1 CM/CH cloud-type indicators and Section 3 56DsDsDs cloud-direction indicators help detect possible omitted middle/high reportable-cloud layers. When the cloud family is identified but no corresponding Section 3 layer group is present, request review even when its actual coverage cannot be deduced from N and Nh. Retain a definite error only where the other cloud family's absence and N-Nh prove a threshold violation. See CLOUD_IDENTIFIER_CROSSCHECK_REVIEW.md. The published PDF has not yet been revised for this patch.
