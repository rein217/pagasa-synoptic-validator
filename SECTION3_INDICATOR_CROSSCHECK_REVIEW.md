# Unreleased review — 333i7i8 cross-checks

Both `333` and `333i7i8` continue to delimit Section 3. `333` never requires i7/i8 checks.

- **i8 (0–4):** compared with the number of actual Section 3 `8NsChshs` groups. A mismatch is a warning; Ns oktas are not summed. Values 5–9 are not assigned meanings by this review (the configured maximum reportable group count is four).
- **i7=1:** treated as indicating rainfall occurrence in the preceding 24 hours, based on the supplied operational example. Cross-checks the Section 3 7R24R24R24R24, Section 1 6RRR4, confirmed exact 24-hour rainfall and saved wet-24-hour history. An encoded zero with no positive evidence is an error; unavailable corroborating data give a warning, not a false zero. A positive or Trace report agrees.
- **Other i7 values:** not interpreted. Obtain the full authoritative i7 coding table before adding their meanings. Do not assume i7=0 implies dry without confirmation.
- Does not alter browser history keys, ruleset PDF, release version, or the live public site.

Regression: `node tests/section3-indicators.test.mjs`; the existing tests should be run with the supplied fixed-release-clock helper.
