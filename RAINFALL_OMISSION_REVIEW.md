# Review update: missing required rainfall groups (2026-11-21)

This build continues v0.16.6-review and does not authorize promotion of the monthly v0.17.0-review or alteration of live public Sites.

## Changes
- At 00 UTC a confirmed positive or Trace 24-hour rainfall total makes missing Section 3 `7R24R24R24R24` an error. A `7////` placeholder also produces the specific missing-group error.
- At 00 UTC a confirmed positive or Trace 18–24 UTC exact amount makes missing Section 5 `2RRRR` an error. A `2////` placeholder is identified, and missing `555` is addressed explicitly.
- Saved wet evidence without a confirmed exact amount gives a group-specific **warning**, never an invented rainfall value. Unknown/blank data and dry/zero do not automatically trigger wet-required group errors.
- For 00 UTC, the matching six-hour rainfall-review input is used even when the manual occurrence checkbox is not ticked, without auto-selecting that checkbox or deriving six-hour rainfall from the 24-hour total.
- Missing-group cards highlight existing anchor tokens. Clicking the finding puts the text cursor at the correct insertion boundary; the correction identifies the expected group and section.
- Both `333` and `333i7i8` remain supported; existing ruleset and browser keys unchanged.

## Test provenance
Three tests reconstruct the omission *patterns* from the user's description, using full SYNOP observations. The October correction log itself was not attached to this turn; no fabricated October source codes are presented as originals. Additional coverage exercises positive, Trace, zero, dry, unknown, masked values, absent `555`, saved wet evidence and insertion anchors.

## Deployment status
Not deployed. Do not confuse this GitHub root package with the ChatGPT Site source whose entry point is `dist/index.html`.
