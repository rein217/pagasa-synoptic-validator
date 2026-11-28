# PAGASA SYNOP Validator — v0.16.6-review (GitHub review)

This package builds on **main v0.16.5 with the temperature/cloud review and 333i7i8 cross-check patches**. It has NOT been published, merged into main, or installed on the ChatGPT Sites.

**Ruleset:** `dist/pdf/PAGASA_SYNOP_Validator_Ruleset_v0.16.6-review.pdf` is displayed and downloaded by `ruleset.html`. This PDF starts with a review addendum; it then includes the original 13-page v0.16.5 PDF intact for historical reference. `dist/js/ruleset-config.js` displays v0.16.6-review to match the site badge.

**Header parsing:** plain `333` or five-digit `333i7i8` are valid Section 3 delimiters. For i7=1, previous-24-hour rainfall occurrence is cross-checked where data exist. For i8=0–4, check the count of Section 3 reportable `8NsChshs` groups, not Ns totals. Other indicator values have no invented interpretation.

**Also preserved:** dry-bulb history and 3-hour >5.0 C warning; max 00–12 and min previous-00-to-current-00 UTC checks; Nh plausibility warning; Clear beside Copy; pressure and rain history; alarm and responsive layout.

Browser localStorage keys are unchanged. Do not confuse this GitHub review with the secondary monthly/Form 4002 site.

See `GITHUB_UPDATE_STEPS_REVIEW.md` for beginner upload and testing steps.


October replay changes: see `OCTOBER_TEST_REPORT.md` and `OCTOBER_FIXTURE_EXCERPTS.json`.
