- Mobile rainfall entry: kept the 24-hour review field in the rainfall dialog and added one-tap **T — Trace**, **0 — No rain**, and **Clear** controls for the main 3-hour/6-hour exact-rainfall field so phone users no longer need an alphabetic keyboard.
# Mobile rainfall input update (v0.16.6)

- Added touch-friendly **T — Trace**, **0 — No rain**, and **Clear** controls to the 3-/6-hour rainfall input.
- Added Trace and zero shortcuts to each six-hour rainfall-review period.
- Moved the **confirmed 24-hour rainfall** field out of the popup and into the main observation form, visible at 00 UTC. The popup continues to handle six-hour period review.
- Saved a confirmed 24-hour amount, including 0 and Trace, under the **existing** browser observation-history key so it can be restored when revisiting the same observation.
- Kept decimal keyboard for numeric rainfall; Trace needs no keyboard switch.
- No changes to SYNOP meteorological validation logic, rainfall encoding, pressure checks or cloud rules.

## Why the 24-hour notice can still appear

If the confirmed 24-hour rainfall is unknown and not all four six-hour periods are available, the validator correctly reports that a 24-hour total **cannot yet be verified**. Enter a measured total in the new field or complete the rainfall review; do **not** enter 0 just to silence a notice.

## Deployment

Copy package contents to your repository's `testing` branch, run the tests and check a phone browser, then merge to `main`. After pushing, users must refresh the old open tab. Browser histories are per device/origin.
