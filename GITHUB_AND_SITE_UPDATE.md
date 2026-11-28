# Beginner deployment instructions (review only)

1. GitHub: open https://github.com/rein217/pagasa-synoptic-validator and identify the current GitHub Pages publishing branch under Settings > Pages. Back it up (create a branch) before upload. Upload the **extracted contents** of the GitHub ZIP to a new review branch. Keep root `index.html`, `ruleset.html` and `dist/` in these exact positions. Commit. Do not switch Pages to the review branch until testing/approval. If approved, switch Pages to the tested branch with `/(root)` when using branch deployment; otherwise follow the existing Actions workflow. Check Actions / Pages status.

2. ChatGPT Site: use the **Site ZIP**, not GitHub ZIP, in ChatGPT Work for the existing third alarm trial project. Preserve its existing project/URL; use `dist/index.html` for the Site's entry point. Do not touch released main v0.16.5 or monthly v0.17.0-review.

3. Compare both sites against `MANUAL_TEST_CHECKLIST.md`. Test using a private browser profile so synthetic inputs never enter observers' operational localStorage. On phones, verify Copy and Clear. Do not claim live deployment until the updated site is actually published and observed.
