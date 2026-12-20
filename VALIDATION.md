# Validation Report

## Executed checks

- `python3 scripts/validate-profile.py`
  - Passed profile sections, project stages, assets, HTTPS URLs, unique HTML IDs,
    one proposal form, local references, JavaScript syntax, and Firebase rules config.
- `python3 scripts/build-site.py`
  - Passed clean public `dist` artifact creation.
- JavaScript syntax checks
  - All `src/js/*.js` files and `functions/index.js` passed `node --check`.
- `npm --prefix functions audit --omit=dev --audit-level=moderate`
  - Passed with 0 vulnerabilities.
- Firestore Rules validation
  - NOT TESTED: Java is unavailable; the Firestore emulator was not installed or
    started. Rules were not deployed.
- Project-subpath HTTP smoke test
  - All 32 files in the built artifact returned HTTP 200 through a local server
    mounted at `/Founder-of-rethertack/`; this is not a browser test.
- Git
  - `git diff --check` passed.
  - The initial worktree contained 5,721 staged deletions under
    `functions/node_modules`; these were pre-existing and preserved. No staged
    dependency deletions outside that directory were found.

## Not executed or unverified

- Real graphical browser and mobile interaction tests.
- Firebase Google sign-in and sign-out.
- Real owner and visitor Firestore writes.
- Firebase emulator read/write tests.
- Deployed Functions, Gmail delivery, and secret access.
- Production GitHub Pages deployment.
- GitHub Actions run status and repository Pages settings.
- Lighthouse and Web Vitals.
