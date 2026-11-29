# QA2 Regression Report — 29 Nov 2026

**Base:** PAGASA_SYNOP_v0.16.6_Consolidated_QA1_GitHub_REVIEW.zip (archived code in this ZIP retained).

**Changes:** Case 8 present/past weather history matching, W1/W2 ordering, verification-only warnings for insufficient evidence, browser-local weather records, documentation and ruleset addendum.

**Tests:** Case 8 automated scenarios including prior 21 UTC `79581` and current 00 UTC `76098` (no weather mismatch), current `76001` (both errors), confirmed saved rain and W00 (ERROR), rainfall without weather history and W00 (WARNING), coded wet amount despite unticked occurrence (WARNING), and boundary of intermediate 3-hour period. Original 11 QA1 test modules were re-run including date-pin for the legacy October fixture; all passed.

**Limitations:** The source does not reconstruct conditions continuously from snapshots, and rainfall measurements cannot identify type or intensity. The browser retains only the most recent per-station/time observation record and past-weather history expires with existing history retention. Different website origins have independent localStorage. No live end-to-end browser test or GitHub deployment has been performed. Operator acceptance is required.
