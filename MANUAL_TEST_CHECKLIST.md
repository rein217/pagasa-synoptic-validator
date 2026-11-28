# PAGASA SYNOP Validator v0.16.6-review — Manual acceptance checklist

**Purpose:** physically test the updated GitHub Pages site and the third temporary ChatGPT Site before promotion. These examples use synthetic, complete SYNOP messages; they are **not operational observations**. Target findings below were rechecked against the consolidated ruleset engine on 28 November 2026. Unavailable prior pressure references may add an incidental warning. Incidental findings (e.g., missing pressure history) may appear alongside the target.

## Before you start

1. On each site, select the observation date **24 November 2026 UTC** for these 24th-day samples. Validate one code at a time. Do not accidentally save synthetic cases into operational browser history: use a separate browser profile or private test session.
2. For pressure-history cases, enter the prior station/MSLP reading at the exact UTC time shown on screen; for rainfall cases, enter the correct 3-, 6- or 24-hour confirmed amount in the rainfall workflow. Absence of data is **unknown**, not zero.
3. For each row check: severity, exact finding title, highlighted group or insertion location, correction suggestion and decoded fields. Check Copy Code, Clear Code, alarm and phone layout separately.
4. The code after `=` contains an observer annotation. The validator may also show a pressure-history warning that is unrelated to a cloud or structural test.

## A. Runnable codes (rechecked against consolidated engine)

Each example is a full input. Copy the exact code into the validator; use the **expected target** column to check the key issue. Other warnings may appear depending on history.

| Test ID | What to test | Expected target finding(s) |
|---|---|---|
| BASE-01 | Reference test | WARNING: Middle-cloud layer needs review |
| CLD-01 | Missing middle, amount unverified | WARNING: Middle-cloud layer needs review |
| CLD-02 | Middle present N=5, uncertain | WARNING: Middle-cloud layer needs review |
| CLD-03 | All levels identified N=5 | WARNING: Middle-cloud layer needs review; WARNING: High-cloud layer needs review; WARNING: Three-level cloud coverage needs review |
| CLD-04 | All levels identified N=7 Nh=2 | WARNING: Middle-cloud layer needs review; WARNING: High-cloud layer needs review; WARNING: Three-level cloud coverage needs review |
| CLD-05 | All levels but middle present | WARNING: High-cloud layer needs review |
| CLD-06 | All levels upper reported | No target coded error or warning (pressure-history warning may appear) |
| CLD-07 | Cloud layer Ns greater than N | ERROR: Middle-cloud direction conflicts with no cloud |
| CLD-08 | Individual low layer > Nh | ERROR: Individual low-cloud amount exceeds Nh; WARNING: Middle-cloud layer needs review |
| CLD-09 | Nh not covered by low Ns | WARNING: Nh exceeds reported low-cloud coverage; WARNING: Middle-cloud layer needs review |
| CLD-10 | Wrong Section3 8 indicator | ERROR: Reportable-cloud group has the wrong indicator; ERROR: Reportable low-cloud group missing; WARNING: Middle-cloud layer needs review |
| CLD-11 | Cloud group wrong length | ERROR: Invalid Section 3 group format; ERROR: Section 3 cloud group length; ERROR: Reportable low-cloud group missing; WARNING: Middle-cloud layer needs review |
| CLD-12 | Section 3 cloud in Section 5 | ERROR: Reportable cloud group in Section 5; ERROR: Reportable low-cloud group missing; WARNING: Middle-cloud layer needs review |
| CLD-13 | Too many reported layers | ERROR: Too many reportable-cloud groups; ERROR: Individual cloud layer exceeds total cloud cover; ERROR: Individual cloud layer exceeds total cloud cover; ERROR: Extra cloud layer does not qualify for reporting; ERROR: Extra cloud layer does not qualify for reporting; ERROR: Section 1 and reportable high-cloud mismatch; ERROR: Section 1 and reportable high-cloud mismatch; ERROR: Cloud type and base-height level conflict |
| CLD-14 | Clear sky with Section1 cloud | ERROR: Low-cloud cover exceeds total cloud cover; ERROR: Main cloud group conflicts with clear sky; ERROR: Reportable clouds conflict with clear sky; ERROR: Individual cloud layer exceeds total cloud cover |
| CLD-15 | Obscured sky without vertical visibility | ERROR: Main cloud group must be omitted for an obscured sky; ERROR: Vertical-visibility group missing for obscured sky; ERROR: Invalid cloud group for obscured sky |
| CLD-16 | Main cloud duplicate | ERROR: Duplicate main-cloud group; WARNING: Middle-cloud layer needs review |
| CLD-17 | High identified no high group | ERROR: Middle-cloud direction conflicts with no cloud; WARNING: High-cloud layer needs review |
| STR-01 | Missing AAXX | ERROR: AAXX identifier missing |
| STR-02 | No end equals | WARNING: End marker missing; WARNING: Middle-cloud layer needs review |
| STR-03 | Invalid station | ERROR: Invalid station identifier; WARNING: Middle-cloud layer needs review |
| STR-04 | Bad YYGGiw | ERROR: Invalid observation hour; ERROR: Date-time mismatch; WARNING: Middle-cloud layer needs review |
| STR-05 | Invalid wind direction | ERROR: Invalid wind direction; WARNING: Middle-cloud layer needs review |
| STR-06 | Duplicate temperature | ERROR: Duplicate air-temperature group; WARNING: Middle-cloud layer needs review |
| STR-07 | Duplicate dewpoint | ERROR: Duplicate dew-point or humidity group; WARNING: Middle-cloud layer needs review |
| STR-08 | Duplicate pressure | ERROR: Duplicate station-pressure group; WARNING: Middle-cloud layer needs review |
| STR-09 | Missing air-temperature | ERROR: Air-temperature group missing; WARNING: Middle-cloud layer needs review |
| STR-10 | Missing dewpoint | ERROR: Dew-point group missing; WARNING: Middle-cloud layer needs review |
| STR-11 | Missing 5appp | WARNING: 5appp group not detected; WARNING: Middle-cloud layer needs review |
| STR-12 | Dew point warmer than air | ERROR: 2-group temperature exceeds air temperature; WARNING: Middle-cloud layer needs review |
| STR-13 | Wrong section order | ERROR: Section 1 groups are out of order; WARNING: Middle-cloud layer needs review |
| STR-14 | Pressure unrealistic | ERROR: MSLP outside the realistic surface range; WARNING: Middle-cloud layer needs review |
| STR-15 | Duplicated MSLP | ERROR: Duplicate MSLP group; WARNING: Middle-cloud layer needs review |
| STR-16 | Weather duplicated | ERROR: Duplicate present/past-weather group; WARNING: Check ix against the weather group; WARNING: Middle-cloud layer needs review |
| SEC-01 | No 333 | ERROR: Duplicate pressure-tendency group; ERROR: Duplicate main-cloud group; ERROR: Section 1 groups are out of order; ERROR: Reportable low-cloud group missing; WARNING: Middle-cloud layer needs review |
| SEC-02 | 33311 accepted | WARNING: Middle-cloud layer needs review; WARNING: i7 24-hour rainfall needs confirmation |

### Copyable codes

**BASE-01 — Reference test**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**CLD-01 — Middle identified but Ns unverified (no definite omission)**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**CLD-02 — Middle present N=5, uncertain**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 53401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**CLD-03 — All levels identified N=5**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 53401 10270 20233 39971 40144 50007 83571 333 56999 83620 =JD/AP
```

**CLD-04 — All levels identified N=7 Nh=2**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 73401 10270 20233 39971 40144 50007 82571 333 56999 82620 =JD/AP
```

**CLD-05 — All levels but middle present**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83571 333 56990 83620 84360 =JD/AP
```

**CLD-06 — All levels upper reported**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83571 333 56990 83620 84360 85080 =JD/AP
```

**CLD-07 — Cloud layer Ns greater than N**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 33401 10270 20233 39971 40144 50007 83500 333 56990 83620 =JD/AP
```

**CLD-08 — Individual low layer > Nh**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 82570 333 56990 83620 =JD/AP
```

**CLD-09 — Nh not covered by low Ns**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 86570 333 56990 83620 =JD/AP
```

**CLD-10 — Wrong Section3 8 indicator**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 33620 =JD/AP
```

**CLD-11 — Cloud group wrong length**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 836200 =JD/AP
```

**CLD-12 — Section 3 cloud in Section 5**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 555 83620 =JD/AP
```

**CLD-13 — Too many reported layers**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 84360 85080 87281 87382 =JD/AP
```

**CLD-14 — Clear sky with Section1 cloud**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 03401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**CLD-15 — Obscured sky without vertical visibility**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 93401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**CLD-16 — Main cloud duplicate**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 83570 333 56990 83620 =JD/AP
```

**CLD-17 — High identified no high group**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83501 333 56990 83620 =JD/AP
```

**STR-01 — Missing AAXX**

```text
SIPH20 RPLC 241500 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-02 — No end equals**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620
```

**STR-03 — Invalid station**

```text
SIPH20 RPLC 241500 AAXX 24151 9832X 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-04 — Bad YYGGiw**

```text
SIPH20 RPLC 241500 AAXX 24991 98327 32468 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-05 — Invalid wind direction**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63901 10270 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-06 — Duplicate temperature**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 10271 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-07 — Duplicate dewpoint**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 20234 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-08 — Duplicate pressure**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 39972 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-09 — Missing air-temperature**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 20233 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-10 — Missing dewpoint**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-11 — Missing 5appp**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 83570 333 56990 83620 =JD/AP
```

**STR-12 — Dew point warmer than air**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20300 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-13 — Wrong section order**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 20233 10270 39971 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-14 — Pressure unrealistic**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 42000 50007 83570 333 56990 83620 =JD/AP
```

**STR-15 — Duplicated MSLP**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 40144 50007 83570 333 56990 83620 =JD/AP
```

**STR-16 — Weather duplicated**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 71222 71221 83570 333 56990 83620 =JD/AP
```

**SEC-01 — No 333**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 56990 83620 =JD/AP
```

**SEC-02 — 33311 accepted**

```text
SIPH20 RPLC 241500 AAXX 24151 98327 32468 63401 10270 20233 39971 40144 50007 83570 33311 56990 83620 =JD/AP
```


## B. Every currently enumerated issue label

The companion **MANUAL_TEST_CATALOG.csv** contains the full static/dynamic-label list extracted from the current engine. It is a **rule-title inventory**, not a claim that every hypothetical combination of SYNOP inputs is enumerated, and it includes context-dependent rules that cannot be demonstrated accurately from a single pasted code. The list below groups these labels for inspection.

### Other operational checks

- [ ] **RULE-001** — No observation entered
- [ ] **RULE-008** — Invalid observation day
- [ ] **RULE-009** — Invalid observation hour

### Format / sections / schedule

- [ ] **RULE-002** — AAXX identifier missing
- [ ] **RULE-003** — End marker missing
- [ ] **RULE-004** — Bulletin heading format
- [ ] **RULE-005** — Originator format
- [ ] **RULE-006** — Bulletin date-time format
- [ ] **RULE-007** — Invalid YYGGiw
- [ ] **RULE-011** — Bulletin type mismatches main observation time
- [ ] **RULE-012** — Bulletin type mismatches intermediate observation time
- [ ] **RULE-013** — Date-time mismatch
- [ ] **RULE-014** — Invalid station identifier
- [ ] **RULE-015** — Mandatory Section 1 groups missing
- [ ] **RULE-021** — Invalid Section 1 group format
- [ ] **RULE-022** — Section 1 groups are out of order
- [ ] **RULE-054** — Section 3 not included
- [ ] **RULE-055** — Invalid Section 3 group format
- [ ] **RULE-056** — Invalid Section 5 group format
- [ ] **RULE-057** — Duplicate Section 3 group
- [ ] **RULE-058** — Duplicate Section 5 group
- [ ] **RULE-060** — Section 3 groups are out of order

### Wind / gusts

- [ ] **RULE-010** — Invalid wind indicator
- [ ] **RULE-018** — Invalid Nddff group
- [ ] **RULE-020** — Invalid wind direction
- [ ] **RULE-023** — Additional Nddff group detected
- [ ] **RULE-087** — Incomplete gustiness sequence

### Present weather / visibility

- [ ] **RULE-016** — Invalid iRixhVV group
- [ ] **RULE-017** — Invalid horizontal-visibility code
- [ ] **RULE-044** — No significant-weather 7-group
- [ ] **RULE-045** — Check ix against the weather group
- [ ] **RULE-050** — Visibility too high for fog at the station
- [ ] **RULE-051** — Visibility too high for present weather 40
- [ ] **RULE-052** — Low visibility is not supported by present weather
- [ ] **RULE-071** — Invalid vertical-visibility code
- [ ] **RULE-117** — Duplicate present/past-weather group

### Clouds / cloud layers

- [ ] **RULE-019** — Invalid cloud amount
- [ ] **RULE-059** — Reportable-cloud group has the wrong indicator
- [ ] **RULE-061** — Section 3 cloud group length
- [ ] **RULE-062** — Section 3 cloud group format
- [ ] **RULE-063** — Reportable cloud group in Section 5
- [ ] **RULE-064** — Main cloud group conflicts with clear sky
- [ ] **RULE-065** — Reportable clouds conflict with clear sky
- [ ] **RULE-066** — Main cloud group conflicts with unobservable sky
- [ ] **RULE-067** — Reportable clouds conflict with unobservable sky
- [ ] **RULE-068** — Main cloud group must be omitted for an obscured sky
- [ ] **RULE-069** — Vertical-visibility group missing for obscured sky
- [ ] **RULE-070** — Invalid cloud group for obscured sky
- [ ] **RULE-072** — Too many reportable-cloud groups
- [ ] **RULE-073** — Individual cloud layer exceeds total cloud cover
- [ ] **RULE-074** — Individual low-cloud amount exceeds Nh
- [ ] **RULE-075** — Nh exceeds reported low-cloud coverage
- [ ] **RULE-076** — Reportable-cloud layers are out of height order
- [ ] **RULE-077** — Extra cloud layer does not qualify for reporting
- [ ] **RULE-078** — Cloud layer does not meet the 1-3-5 amount rule
- [ ] **RULE-079** — Cloud type and base-height level conflict
- [ ] **RULE-080** — Lowest cloud-base height needs review
- [ ] **RULE-081** — High-cloud obscuration needs review
- [ ] **RULE-082** — Precipitation and cloud type need review
- [ ] **RULE-083** — Invalid CB nature in 949 group
- [ ] **RULE-084** — CB direction group missing
- [ ] **RULE-085** — CB reportable-cloud group missing
- [ ] **RULE-086** — 949 CB group conflicts with cloud report
- [ ] **RULE-088** — Invalid gust direction
- [ ] **RULE-089** — Orphan gust-speed group
- [ ] **RULE-090** — Orphan gust-direction group
- [ ] **RULE-109** — i8 reportable-cloud count mismatch
- [ ] **RULE-118** — Duplicate main-cloud group
- [ ] **RULE-119** — Section 1 and reportable low-cloud mismatch
- [ ] **RULE-120** — Section 1 and reportable middle-cloud mismatch
- [ ] **RULE-121** — Section 1 and reportable high-cloud mismatch
- [ ] **RULE-122** — Low-cloud direction conflicts with no cloud
- [ ] **RULE-123** — Middle-cloud direction conflicts with no cloud
- [ ] **RULE-124** — High-cloud direction conflicts with no cloud
- [ ] **RULE-125** — Low-cloud direction should be unknown
- [ ] **RULE-126** — Middle-cloud direction should be unknown
- [ ] **RULE-127** — High-cloud direction should be unknown
- [ ] **RULE-139** — Three-level cloud coverage needs review
- [ ] **RULE-140** — At least one reportable upper-cloud group missing
- [ ] **RULE-141** — Reportable middle-cloud group missing
- [ ] **RULE-142** — Middle-cloud layer needs review
- [ ] **RULE-143** — Reportable high-cloud group missing
- [ ] **RULE-144** — High-cloud layer needs review

### Temperature / dew point

- [ ] **RULE-024** — Air-temperature group missing
- [ ] **RULE-025** — Dew-point group missing
- [ ] **RULE-026** — 2-group temperature exceeds air temperature
- [ ] **RULE-027** — Dry-bulb temperature changed by more than 5°C
- [ ] **RULE-095** — Minimum temperature exceeds current air temperature
- [ ] **RULE-096** — Minimum temperature above saved dry-bulb reading
- [ ] **RULE-097** — Maximum temperature is below current air temperature
- [ ] **RULE-098** — Maximum temperature below saved dry-bulb reading
- [ ] **RULE-112** — Duplicate air-temperature group
- [ ] **RULE-113** — Duplicate dew-point or humidity group
- [ ] **RULE-132** — Maximum-temperature group missing
- [ ] **RULE-133** — Minimum-temperature group missing
- [ ] **RULE-134** — Maximum temperature reported at unexpected hour
- [ ] **RULE-135** — Minimum temperature reported at unexpected hour

### Pressure / history

- [ ] **RULE-028** — Station pressure outside plausible range
- [ ] **RULE-029** — Station pressure needs review
- [ ] **RULE-030** — Station-pressure group missing or unusable
- [ ] **RULE-031** — MSLP outside the realistic surface range
- [ ] **RULE-032** — MSLP group not found
- [ ] **RULE-033** — 5appp amount does not match pressure history
- [ ] **RULE-034** — Pressure-tendency sign conflicts with a
- [ ] **RULE-035** — 5appp group not detected
- [ ] **RULE-099** — Zero 24-hour pressure change must use 58
- [ ] **RULE-100** — 24-hour pressure change mismatch
- [ ] **RULE-101** — 24-hour pressure-change group not found
- [ ] **RULE-114** — Duplicate station-pressure group
- [ ] **RULE-115** — Duplicate MSLP group
- [ ] **RULE-116** — Duplicate pressure-tendency group
- [ ] **RULE-128** — Previous 3-hour station pressure required
- [ ] **RULE-129** — Previous 3-hour MSLP required
- [ ] **RULE-130** — 24-hour station pressure required
- [ ] **RULE-131** — 24-hour MSLP required

### Rainfall / significant weather

- [ ] **RULE-036** — iR=2 is invalid at a main observation time
- [ ] **RULE-037** — iR=1 is invalid at an intermediate observation time
- [ ] **RULE-038** — Rainfall value missing
- [ ] **RULE-039** — No rainfall value found
- [ ] **RULE-040** — Rainfall group in the wrong section
- [ ] **RULE-041** — Precipitation group conflicts with iR
- [ ] **RULE-042** — Rainfall occurrence is not represented
- [ ] **RULE-043** — Rainfall requires present or past weather
- [ ] **RULE-046** — Rainfall is not supported by present or past weather
- [ ] **RULE-047** — Rainfall weather cross-check unavailable
- [ ] **RULE-048** — Visibility lower than the suggested precipitation range
- [ ] **RULE-049** — Visibility higher than the permitted precipitation range
- [ ] **RULE-053** — Incorrect rainfall-duration indicator
- [ ] **RULE-091** — Monthly-rainfall group at the wrong reporting time
- [ ] **RULE-092** — Monthly-rainfall total missing
- [ ] **RULE-093** — Check extended monthly-rainfall format
- [ ] **RULE-094** — Section 5 monthly-rainfall group at the wrong time
- [ ] **RULE-102** — Six-hour rainfall is lower than saved three-hour rainfall
- [ ] **RULE-103** — Six-hour rainfall group missing
- [ ] **RULE-104** — Three-hour rainfall group missing
- [ ] **RULE-105** — Measured 24-hour total differs from six-hour sum
- [ ] **RULE-106** — 24-hour rainfall group missing
- [ ] **RULE-107** — Section 3 exact 24-hour rainfall group needs confirmation
- [ ] **RULE-108** — Section 5 six-hour rainfall group needs confirmation
- [ ] **RULE-110** — i7 rainfall occurrence conflicts with dry 24-hour report
- [ ] **RULE-111** — i7 24-hour rainfall needs confirmation
- [ ] **RULE-136** — Saved rainfall conflicts with dry report
- [ ] **RULE-137** — Saved rainfall needs review
- [ ] **RULE-138** — Exact rainfall does not match entered amount

## C. History-dependent acceptance tests (do not infer missing observations)

- [ ] **PRESS-3H:** Save the prior same-station MSLP (or station pressure at Tanay/Tayabas), then enter a wrong `5appp` value. Confirm the validator shows the reference pressure, its precise UTC timestamp and its basis. Without the prior reading, it should request that exact observation rather than report a false mismatch.
- [ ] **PRESS-24H:** At 00 or 12 UTC, save or enter a reference from exactly 24 hours earlier and alter the 58/59 group. Confirm basis and signed difference.
- [ ] **TEMP-3H:** Save same-station dry bulb 26.2°C at 00 UTC and test 31.8°C at 03 UTC: >5°C warning. Exactly 5.0°C must not warn.
- [ ] **TEMP-MAX:** Save 31.9°C at 06 UTC; report max 31.5°C at 12 UTC: error. Compare only the configured 00–12 UTC period.
- [ ] **TEMP-MIN:** Save dry bulb 24.9°C during the preceding 00–00 UTC interval; report minimum 25.6°C at 00 UTC: error.
- [ ] **RAIN-S3-24H:** At a scheduled main observation, confirm a positive/Trace 24-hour amount and omit `7R24R24R24R24`; verify a named missing-group error and Section 3 insertion target.
- [ ] **RAIN-S5-6H:** At 00 UTC, confirm previous 18–24 UTC positive/Trace rainfall and omit `2RRRR`; verify a named Section 5 missing-group error.
- [ ] **RAIN-DRY-ZERO-UNKNOWN:** Repeat the same omission with confirmed zero, explicit dry and unavailable rainfall: absence alone must not become a wet-group error.
- [ ] **333i7i8:** Compare `333` against `33311`; confirm both parse as Section 3, then vary the rainfall and number of reportable Section 3 cloud groups for supported indicator cross-checks.
- [ ] **ALARM / LOCAL STORAGE:** Confirm that reminder acknowledgment, uploaded sound, 36-hour pressure retention and 8-day rainfall retention are unchanged across reloads on the same origin.

## D. Acceptance record

For each test record: **Site URL / build label / date and UTC / station / pasted code / confirmed extra inputs / expected title and severity / actual title and severity / Pass-Fail / screenshot / notes**.

**Important:** Source-based smoke tests validate parser behavior but do not replace checking original October field observations. The site and GitHub packages are review only until approved.

## Consolidated acceptance: cases 1–7 (28 November 2026)

- [ ] **CASE-01** — Apply height-ordered 1/3/5 thresholds, including CB extra reporting; N=6 and N=8 examples with CB Ns=1 and Sc Ns=3 request middle-layer verification without claiming individual Ns; lowest Stratus 1 plus subthreshold CB 1 leaves next selected threshold at 3.
- [ ] **CASE-02** — With CL=5 and reported low Stratocumulus, DL=0 in 56009 is interpreted as stationary rather than absent; decode explains it.
- [ ] **CASE-03** — N=2/Nh=2 with CM=7, no Section 3 middle group: no missing-middle warning or error because next selected threshold is 3 oktas.
- [ ] **CASE-04** — N=5 and Nh=6 triggers the first ERROR `Low-cloud cover exceeds total cloud cover`; dependent missing-upper warning is deferred.
- [ ] **CASE-05** — Nh=3/CL=5 with only a Section 3 middle cloud triggers ERROR `Reportable low-cloud group missing`.
- [ ] **CASE-06** — Malformed 3971 at 15 UTC triggers ERROR `Station-pressure group missing or unusable`; six-character 401544 remains invalid MSLP.
- [ ] **CASE-07** — Empty Section 5 `555 =` triggers ERROR `Empty Section 5`.

Use `CONSOLIDATED_TEST_CASES.md` for full SYNOP inputs and `tests/consolidated-cases-1-to-7.test.mjs` for automated logic assertions. Earlier checklist expected results for upper-layer omission that assume definite Ns from N−Nh should be interpreted according to the consolidated correction, not treated as the final acceptance criterion.
