# Unreleased review changes — November 16, 2026

**Based on main v0.16.5 layout revision 2. Not published.**

- Warn where `Nh` exceeds the maximum possible union of reported low-cloud `Ns` amounts (sum capped at 8). This is an upper-bound plausibility check, **not** an equality or an instruction to add overlapping cloud layers. A single low-cloud `Ns=5` with `Nh=6` warns.
- Retain unique valid Section 1 dry-bulb readings as integer tenths in the existing browser-local observation history key. The eight-day history retention applies. No pressure/rain history key, data migration or expiry was changed.
- Compare current dry bulb with exactly three hours earlier (same station, exact UTC date/time); warn only when absolute change is greater than 5.0°C. Missing history does not imply normal temperatures.
- At 12 UTC, compare Section 3 maximum temperature against saved dry-bulb readings from 00 UTC onward on that UTC date, including the current 12 UTC air temperature. Missing earlier observations prevent a complete check. Future review may clarify max-temperature measurement period for each station before release.
- Move Clear code beside Copy code above the editor, with mobile tap targets. Clear does not erase browser history.
- Existing meteorological checks remain intact; ruleset PDF v0.16.5 is the last released reference and must be updated before public release of any new rules.

## Sample regression expectations
- 15/03 `86200` + `85820`: warn Nh=6 against one low layer Ns=5. When 15/00 dry bulb is saved at 26.2 °C, warn about the 31.8 °C (+5.6 °C) reading.
- 09/12 `10315`: compare against saved 09/06 temperature 31.9 °C and report an error.
- 19/00 duplicate Section 1 `10290 10235`: retain existing duplicate-air-temperature and missing-dewpoint detection; never save an ambiguous dry bulb.

## Minimum-temperature confirmation — 16 November 2026
- User confirmed maximum temperature at 12 UTC covers 00–12 UTC.
- User specified that minimum temperature at 00 UTC covers previous-day 00 UTC to current-day 00 UTC (24 hours). The new check compares the Section 3 minimum against saved, valid same-station dry-bulb observations within that inclusive interval and the present 00 UTC reading.
- An error occurs only when a saved dry bulb is **lower** than the reported minimum; absent observations do not cause an inferred mismatch. Existing 8-day browser retention and history keys remain unchanged. This review is **not released**.
