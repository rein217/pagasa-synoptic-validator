# October 2026 replay review — v0.16.6 (not deployed)

Source: October_2026_SYNOP_Validator_Replay.csv (229 rows). Full SYNOP strings are **synthetic reconstructions**; corrected fragments are logged corrections, not independently measured observations. Selected case excerpts in OCTOBER_FIXTURE_EXCERPTS.json.

- Rainfall: use a confirmed exact rainfall amount or Trace in history/context. Missing groups alone must not turn unknown into wet. For 00 UTC, Section 3 `7R24R24R24R24` and Section 5 `2RRRR` omission cards identify the insertion boundary.
- Pressure: 98433 Tanay and 98427 Tayabas use station pressure; 98435 Alabat uses MSLP. Both reference UTC date/time and type are shown for 3-hour and 24-hour comparisons. Values derived from correction fragments are *test fixtures*, **not observed pressure records**. No new elevation offset is assumed.
- Clouds: Section 3 8NsChshs decoded by Ns, C, hshs, alongside total N; incorrect length, indicator and section placement receive targeted messages. Changing one plausible valid group to another requires original observed cloud amounts/types/heights; the replay does not independently establish those.

All existing history keys and released rules are retained. No Sites or GitHub branches were updated.
