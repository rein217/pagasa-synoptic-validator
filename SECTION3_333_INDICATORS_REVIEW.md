# Section 3 delimiter compatibility — review patch

Both `333` and `333i7i8` (where i7 and i8 are numeric digits) are accepted as valid Section 3 delimiters. The extra indicators belong to the delimiter and are not parsed as station pressure, dew-point or other Section 1 data. No new alert is generated solely because the five-digit form is used.

Reported observation tested:

`SMPH20 RP// 190000 AAXX 19001 98329 11575 30403 10293 20230 30076 40162 53022 69904 72161 82530 33311 20253 55081 56990 59005 79999 82620 = DMT`

The resulting Section 3 is `20253 55081 56990 59005 79999 82620`. Replacing `33311` with `333` produces identical parsed groups and findings. An unrelated `RP//` heading-format warning remains possible.

This is a **review source** based on the main v0.16.5 temperature/cloud review variant, not a production release or an update to the secondary monthly Site. The displayed ruleset PDF is still v0.16.5 and has **not** yet been amended to document this review patch.

Regression: `node --import ./tools/fixed-release-clock.mjs tests/ruleset-regression.test.mjs` and `node tests/section3-indicators.test.mjs` from the source root.
