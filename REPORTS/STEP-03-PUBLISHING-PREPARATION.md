# Step 03 — GitHub Pages Publishing Preparation

## Status

Preparation only. The site has **not** been published, and this work did not
deploy GitHub Pages or Firebase. No commit, push, merge, branch change, billing
change, or repository-setting change was made.

## Confirmed URL and URL migration

- Public URL provided for this task: `https://876-call.github.io/Founder-of-rethertack/`
- Project base path: `/Founder-of-rethertack/`
- Old site URL found: `https://rethertack.github.io/Identity/`
- Old project base path found: `/Identity/`

Site-specific old references were updated in the canonical URL, Open Graph and
Twitter image URLs, profile website, vCard fallback, announcement email, crawler
files, README deployment/Firebase instructions, and PRD. The retired hostname
and path no longer appear in the source/build search. Unrelated external URLs
(for example Firebase SDK, font, and social links) were not changed.

**URL identity discrepancy to resolve before publishing:** the supplied GitHub
repository and the unchanged `origin` remote are
`876-call/Founder-of-rethertack-` (trailing hyphen), while the confirmed Pages
URL path omits that hyphen. The requested URL was used as instructed, but the
repository's actual Pages URL/configuration could not be verified without
GitHub access. Confirm that the public URL maps to this exact repository before
publishing.

## Files changed for this step

- `index.html`
- `src/js/config.js`
- `src/js/app.js`
- `functions/index.js`
- `profile.json`
- `README.md`
- `PRD.md`
- `robots.txt`
- `sitemap.xml`
- `REPORTS/STEP-03-PUBLISHING-PREPARATION.md`
- `REPORTS/IMPLEMENTATION-REPORT.md`
- `REPORTS/TEST-REPORT.md`
- `REPORTS/REMAINING-MANUAL-STEPS.md`
- `REPORTS/LATEST-COMMAND-REPORT.txt` (refreshed by the requested collector)

`dist/` was rebuilt as an ignored local artifact. `scripts/build-site.py`,
`manifest.webmanifest`, `sw.js`, and `.github/workflows/static.yml` were
inspected but not changed during Step 03. The workflow already had uncommitted
changes before this step; those were preserved.

## Build, validation, and local paths

- `python3 scripts/validate-profile.py` — PASS (12 projects, 14 social identities).
- `python3 scripts/build-site.py` — PASS.
- `dist/index.html` — present.
- Complete generated artifact inventory — 32 files, including HTML, CSS, JS,
  media, `manifest.webmanifest`, `sw.js`, `robots.txt`, and `sitemap.xml`.
- `node --check` — PASS for all 10 `src/js/*.js` files and `functions/index.js`.
- `git diff --check` and `git diff --cached --check` — PASS.
- Project-subpath asset verification — 57 local-reference occurrences resolved;
  26 unique URLs returned HTTP 200 from a local HTTP server mounted at
  `/Founder-of-rethertack/`. The test covered HTML references, CSS `url()`
  references, local JS imports, profile media, manifest entries, and service
  worker core assets. No browser/graphical UI test was run.
- No local asset reference resolved outside the project base path or to a
  missing file.

`scripts/build-site.py` copies the static crawler files into `dist`; their
source files now contain the requested URL. The generated `robots.txt` points
to the confirmed sitemap URL, and `sitemap.xml` points to the confirmed site
URL.

### PWA and service worker

- Manifest `start_url` and `scope` are both `./`, and the icon is relative to
  the manifest; both resolve inside the project base path.
- The service worker is registered from the frontend module as
  `new URL("../../sw.js", import.meta.url)`. The built URL resolves to
  `/Founder-of-rethertack/sw.js`; the default worker scope is the project root
  `/Founder-of-rethertack/`.
- The worker constructs its asset URLs relative to its own location, so its
  precache and fetch scope remain under the project path.

## GitHub Actions and repository access

- Current branch: `feature/autonomous-completion-20261220T135003Z`.
- `origin` remains `https://github.com/876-call/Founder-of-rethertack-.git`
  for fetch and push.
- `gh auth status` — not authenticated. `gh repo view
  876-call/Founder-of-rethertack-` could not retrieve repository metadata
  (exit 4). Pages settings/status and remote default-branch metadata therefore
  remain unverified.
- The inspected `.github/workflows/static.yml` builds `dist`, uploads it as
  `identity-public-site`, downloads that artifact, and passes `dist` to
  `actions/upload-pages-artifact@v3`. The artifact path is internally
  consistent.
- Workflow triggers are push to `main` and `workflow_dispatch`; the current
  feature branch is not its push trigger. The workflow requests
  `contents: read`, `pages: write`, and `id-token: write`.
- The existing workflow sets `actions/configure-pages@v5` with
  `enablement: true`. It was not run; a future run may change Pages enablement.
  Review/approve that repository-setting effect before running it.
- No workflow was dispatched and no deployment action was invoked.

## Node runtime compatibility

The function manifest and `firebase.json` both declare Node 22 (`nodejs22`).
Installed Node was `v22.24.0`; npm was `10.9.9`. The lockfile root dependency
and engine fields match `functions/package.json`.

Locked direct packages:

| Package | Locked version | Declared Node engine |
|---|---:|---|
| `firebase-admin` | 14.7.0 | `>=22` |
| `firebase-functions` | 7.4.1 | `>=18.0.0` |
| `nodemailer` | 10.6.8 | `>=20.0.0` |

`firebase-admin` brings in these transitive Realtime Database-related packages,
each declaring Node `>=24.12.0`:

| Package | Locked version |
|---|---:|
| `@firebase/component` | 0.7.6 |
| `@firebase/database` | 1.1.8 |
| `@firebase/database-compat` | 2.1.10 |
| `@firebase/util` | 1.15.4 |

`npm ci --dry-run --ignore-scripts --no-audit --no-fund --omit=dev` completed
with “up to date” and `EBADENGINE` warnings for those four packages; it did not
install dependencies. `npm ls` confirmed the dependency tree. Requiring the
current Functions entry point on Node 22 succeeded. The current function source
uses Firestore, not Realtime Database; the warning is not an install-resolution
failure, but the locked RTDB transitive packages remain a compatibility risk if
that API path is used. No dependency or runtime change was made without a
verified compatibility basis.

The Firebase Functions runtime documentation lists Node 22 as a supported
runtime. The Cloud Run functions runtime schedule lists Node 22 deprecation on
2027-04-30 and decommission on 2027-10-31; plan a separately verified runtime
upgrade before those dates:

- [Firebase Functions: set Node.js version](https://firebase.google.com/docs/functions/manage-functions#node.js_version)
- [Cloud Run functions runtime support schedule](https://docs.cloud.google.com/functions/docs/runtime-support#node.js)

## Firestore rules

The repaired `firestore.rules` was reviewed but not deployed. Firebase CLI
16.0.1 is installed, but `java -version` failed because Java is unavailable.
No usable existing emulator test environment was found. Firestore Emulator
validation remains **pending**; production rule behavior and Firestore
production readiness are **not established**.

## Exact blockers and remaining risks before publishing

1. Reconcile the trailing-hyphen repository name with the supplied URL path and
   verify the public Pages URL for the actual repository.
2. Obtain authorized read-only GitHub access or have an administrator confirm
   Pages configuration, default branch, and current publication status.
3. Review the workflow's `enablement: true` setting before any workflow run;
   this preparation did not change it or execute the workflow.
4. Validate the repaired Firestore rules with the emulator when Java is
   available. This is pending and no production-readiness claim is made.
5. Resolve the Node engine warnings through a documented compatibility review
   before using the affected transitive Realtime Database code or changing
   dependencies/runtime.

## Commands executed and results

| Command/check | Result |
|---|---|
| `python3 scripts/validate-profile.py` | PASS |
| `python3 scripts/build-site.py` | PASS; generated `dist/` |
| `node --check src/js/*.js` (10 files) | PASS |
| `node --check functions/index.js` | PASS |
| `git diff --check` | PASS |
| `git diff --cached --check` | PASS |
| Custom project-base asset resolution and local HTTP smoke check | PASS, 57 references / 26 requests |
| `npm ls --all` for function dependencies | Versions/tree confirmed |
| `npm ci --dry-run --ignore-scripts --no-audit --no-fund --omit=dev` | Completed; `EBADENGINE` warnings noted |
| Node 22 load of `functions/index.js` | PASS |
| `gh auth status` | Not authenticated |
| `gh repo view 876-call/Founder-of-rethertack-` | Unavailable without authentication |
| `java -version` | Failed: Java executable unavailable |
| `./scripts/collect-report.sh` | Run; refreshed `REPORTS/LATEST-COMMAND-REPORT.txt` |

No push, commit, merge, GitHub Pages deployment, Firebase deployment, workflow
dispatch, billing change, or repository-setting change occurred.
