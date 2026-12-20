# Test Report

**Date:** 2026-12-20  
**Overall:** Local source/build checks **PASS**; backend and browser validation **BLOCKED/NOT TESTED**.

## Executed

| Check | Result |
|---|---|
| `python3 scripts/validate-profile.py` | PASS — 12 projects, 14 social identities |
| `python3 scripts/build-site.py` | PASS — generated 32-file `dist/` |
| `python3 -m py_compile scripts/build-site.py scripts/validate-profile.py` | PASS |
| `node --check src/js/*.js` | PASS — every frontend module |
| `node --check functions/index.js` | PASS |
| `node -e 'require("./functions")'` | PASS — loads on Node v22.24.0 |
| Firebase/manifest/package-lock JSON and dependency/engine parity | PASS |
| Workflow YAML parse using installed PyYAML | PASS — static validation/deploy jobs found |
| HTML IDs, proposal count and fragments | PASS — 74 unique IDs; one proposal form |
| Project base-path checks | PASS — 27 local references resolved; all 26 service-worker precache paths exist |
| Profile media signatures | PASS — both `.webp` profile files match RIFF/WebP; stale `.png` references removed |
| Local HTTP test at `/Founder-of-rethertack/` | PASS — all 32 built files returned HTTP 200 |
| `npm audit --omit=dev --audit-level=moderate --prefix functions` | PASS on initial run — 0 vulnerabilities; final repeat blocked by npm registry DNS (`EAI_AGAIN`) |
| `git diff --check` | PASS |
| `git diff --cached --check` | PASS — pre-existing staged deletions preserved |
| Private-key/Gmail-secret pattern scan | PASS — 0 matches in scanned repository text/archive entries |

The HTTP test served generated files locally at the intended project path; it
was not a graphical browser test. `actionlint` was unavailable.

## Not executed

- Firestore Rules Emulator or rules compilation: **BLOCKED**, Java unavailable;
  no emulator downloaded/installed.
- Google sign-in/out, verified owner and unauthorized-user flows, Firestore
  writes/reads, deployed Cloud Functions, Gmail secrets/delivery: **NOT TESTED**.
- Browser UI at 320/375/430/768/1024/1440/1920px, keyboard/touch, screenshots,
  console errors, Lighthouse/accessibility tooling: **NOT TESTED**; no browser or
  automation package is installed.
- GitHub Pages state or deployment, GitHub workflow execution: **NOT TESTED**;
  GitHub CLI is unauthenticated and deployment was not authorized.
- Production data, real email, Firebase deployment, GitHub deployment: **NOT
  PERFORMED**.

## Dependency note

The completed npm audit found no reported vulnerabilities. A final audit retry
could not reach `registry.npmjs.org`; Functions manifests and lockfile were
unchanged since the successful audit. Locked Firebase transitive
packages `@firebase/component`, `@firebase/database`,
`@firebase/database-compat`, and `@firebase/util` declare Node `>=24.12.0`,
above the configured Node 22 runtime. Current Firestore Functions code loads on
Node 22, but the engine warning remains unresolved.
