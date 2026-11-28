# Cloud-level cross-check review

The v0.16.6-review engine now emits separate CM and CH omission warnings, plus a collective three-level finding when CL, CM and CH are identified but both upper-level 8NsChshs are absent. The collective finding is an ERROR only when N-Nh >=5; otherwise WARNING. Does not assume overlap or which upper level is reportable.

Use MANUAL_TEST_CHECKLIST.md, MANUAL_TEST_CATALOG.csv and the fixed-date test runner. This is an unapproved review build.
