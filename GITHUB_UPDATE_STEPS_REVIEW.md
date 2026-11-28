# Upload to GitHub — step-by-step (review before production)

Repository: https://github.com/rein217/pagasa-synoptic-validator

1. Download `PAGASA_SYNOP_Validator_v0.16.6_333_Ruleset_GitHub_REVIEW.zip` and extract it to a normal folder on your computer. **Do not upload the ZIP as a single file**.
2. Sign in to GitHub and open the repository above. Verify that you are in `pagasa-synoptic-validator` (NOT the old `pagasa-synop-validator` repo).
3. Use the branch dropdown near the upper-left of the file list. Select `release-v0.16.5` **only if this is still the correct current release branch** and compare it with the latest commits. If someone already added newer changes, stop and reconcile rather than overwriting them.
4. In the branch dropdown, type `review-333-i7i8-ruleset` and choose **Create branch from release-v0.16.5**. Do not work on main or the public release branch directly.
5. On the new branch, click **Add file > Upload files**. Drag the **contents of the extracted ZIP**, including the root-level `index.html`, `ruleset.html`, `dist/`, `tests/` and `docs/` directories. Keep paths exactly: `index.html` at repository root and the PDF inside `dist/pdf/`.
6. If GitHub cannot preserve folder paths using browser drag/drop, upload folder contents in batches using the breadcrumb navigation (or GitHub Desktop). Verify all updated `dist/js/*` files and the PDF are present before committing.
7. Enter commit message `Review 333i7i8 checks and ruleset v0.16.6-review` and click **Commit changes**. Check the changed-file list before confirming. Never upload passwords or browser storage files.
8. Open the branch file listing and confirm `index.html`, `ruleset.html`, `dist/js/ruleset.js`, `dist/js/ruleset-config.js`, and `dist/pdf/PAGASA_SYNOP_Validator_Ruleset_v0.16.6-review.pdf` appear. Test all six suites with Node.js locally if possible; see `TEST_REPORT.md`.
9. **Do not change Settings > Pages yet** if the branch selected there currently serves your existing public site. To test this branch without replacing the public site, open a pull request against `release-v0.16.5` and review the diff, or use a separate testing repository with GitHub Pages enabled.
10. Once you explicitly approve publication to the existing GitHub Pages address, go to **Settings > Pages > Build and deployment** and check its actual Source and Branch. If using **Deploy from a branch**, choose the approved branch and `/(root)`, then Save. If using **GitHub Actions**, do not change it blindly; use the workflow specified by that repository.
11. After the deployment action succeeds, open https://rein217.github.io/pagasa-synoptic-validator/ and the `ruleset.html` link in a fresh tab. Verify the visible version, PDF, alarm, Cloud / Temperature checks and Section 3 examples. Browser storage is local to the origin/device; back up critical observations separately.

**Important:** This is a review package, not a release approval. GitHub Pages configuration and public deployment cannot be verified from the ZIP and must be inspected in repository settings.
