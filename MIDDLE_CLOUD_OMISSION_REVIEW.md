# Missing reportable middle cloud — targeted review

For station 98327 at 24 November 2026 15 UTC, the supplied report has `32468` (N=6), `83570` (Nh=3, CM=7, CH=0), `56990` (direction indicators; not cloud amounts), and only `83620` (low-cloud layer) following `333`. Since high cloud is absent, middle cloud must cover at least 3 oktas outside the low-cloud cover. Under 1-3-5 this requires a second reportable middle-cloud layer `8NsChshs`. It is not valid to say exactly six oktas of middle cloud from these code groups alone; 3 is a lower bound. The correction needs observed Ns, genus, and base.

Guarded rule: only infer this when N and Nh are numeric, CH=0, CM nonzero, an existing low layer is reported, N-Nh >= 3, and no reportable middle layer appears. Preserve valid overlapping-layer and smaller-amount cases.

This is a review build; no Sites or GitHub deployment was performed.
