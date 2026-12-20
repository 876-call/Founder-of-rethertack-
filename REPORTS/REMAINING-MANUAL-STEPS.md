# Remaining Manual Steps

**Release status: BLOCKED.** The site is built locally but has not been
published or tested against production services.

1. **REQUIRES OWNER APPROVAL:** Confirm which repository owns
   `https://876-call.github.io/Founder-of-rethertack/`. The remote/repository
   name is `876-call/Founder-of-rethertack-` with a trailing hyphen. The
   unauthenticated GitHub CLI could not verify either candidate or Pages state.
2. **REQUIRES OWNER APPROVAL:** Confirm Pages is enabled for GitHub Actions and
   confirm the repository default branch. The workflow no longer requests
   automatic Pages enablement. Do not run deployment until this is confirmed.
3. **NOT TESTED:** Run the built site in a supported graphical browser at
   320/375/430/768/1024/1440/1920px. Verify overflow, keyboard focus, touch,
   dialogs, project filters, proposal actions, showcase drag/rotation, and
   reduced-motion behavior.
4. **BLOCKED:** Use an already approved Java/Firestore Emulator environment to
   test anonymous/other-user access, verified Google user writes, owner
   announcement CRUD, invalid fields, and deny-by-default. Java is missing;
   no emulator was downloaded or rules deployed.
5. **REQUIRES OWNER APPROVAL:** Inspect Firebase Console Authentication domains,
   live Firestore rules/data, and currently deployed Functions before deploying.
   In particular, check for a legacy login-notification trigger after the
   source trigger rename to avoid duplicate emails.
6. **REQUIRES OWNER APPROVAL:** Configure/verify Gmail secrets in Secret Manager
   and confirm owner/recipient policy without printing secret values. No real
   email was sent; SMTP exactly-once delivery is not guaranteed.
7. **BLOCKED:** Review the real `identity_updates` schema, records and all
   external writers before changing its public-read/owner-write rule. No source
   writer or schema exists in this repository.
8. **BLOCKED:** Resolve the four transitive Firebase package engine warnings
   (`@firebase/component`, `database`, `database-compat`, `util` require Node
   `>=24.12.0`) before using their Realtime Database code or changing package
   versions. Current Firestore functions load on Node 22; do not blindly
   upgrade dependencies/runtime.
9. **NOT TESTED:** Check the installed PWA/offline/update behavior and run
   accessibility/performance tooling in a real browser.

No secrets were accessed or displayed. No production data was queried or
modified. No workflow, Pages deployment, Firebase deployment, email, billing,
repository setting, commit, push, or merge was performed.
