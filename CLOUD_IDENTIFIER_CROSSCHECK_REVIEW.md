# Cloud-identifier cross-check (review, 24 November 2026)

**Source:** latest v0.16.6 Missing Middle Cloud review. No public release or Site deployment.

`8NhCLCMCH` describes low/middle/high cloud genera but does not itself measure the individual middle or high layer coverage. `56DsDsDs` provides direction information: direction indicator 9 is **unknown direction**, not absence of a cloud. Neither code can independently establish a cloud-layer amount.

- If CM identifies middle cloud but Section 3 contains no reportable middle-cloud `8NsChshs` (C=3–5), flag a review **warning**. Explain that observed middle-cloud Ns, genus and height must be checked against the PAGASA 1-3-5 selection thresholds. The absence of a group is not necessarily a coding error if the layer is below threshold.
- If CH identifies high cloud but Section 3 contains no reportable high-cloud group (C=0–2), flag the analogous review **warning**.
- If CH=0 and N-Nh reaches the next selected-layer threshold, the missing middle-cloud group is a definite **error**, since at least that much cloud is middle-level outside the low cover. Similarly when CM=0 for high clouds. `N-Nh` remains a *lower bound*, never the actual amount, because of overlap.
- Avoid warning if the relevant high/middle group is already in Section 3; retain distinct 1-3-5, CB, pressure, rainfall, parser and alarm rules.

Regression fixtures include N=6/Nh=3/CM=7/CH=0 (error); N=5/Nh=3/CM=7/CH=0 with 56990 (warning); resolved middle group (no missing-layer flag); and parallel CH cases. No new storage keys.
