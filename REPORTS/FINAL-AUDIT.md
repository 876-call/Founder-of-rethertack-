# Final Initial Audit

## Scope

Audited Git state, repository structure, documentation, public HTML/CSS/JavaScript,
Firebase configuration, Firestore rules, Cloud Functions, PWA assets, workflows,
dependencies, and tracked sensitive or generated files.

## Repository Baseline

- Remote: `https://github.com/876-call/Founder-of-rethertack-.git`
- Default branch: `main`
- Working branch before repairs: `main`
- Latest commit: `1fbf89f Add final validation report and archive`
- Working tree was clean before implementation.
- Repository is a static GitHub Pages site with Firebase web modules and Cloud Functions.

## Requirement Findings

1. The public site and PWA structure generally match the repository PRD.
2. The proposal form is browser-only and appears once in the active HTML.
3. Google Authentication is implemented as optional CDN-based Firebase modules.
4. Owner UI visibility is currently based on email in browser code, but Firestore rules
   provide a separate server-side email check.
5. Firestore rules need stronger field, type, email-verification, provider, and
   arbitrary-field restrictions.
6. Login metadata is stored on `onAuthStateChanged`; however the current function
   sends mail on account creation and does not reliably represent sign-in events.
7. Announcement email delivery currently gathers all users without consent handling.
8. The Cloud Functions package includes Gmail secrets but no rate limiting or robust
   input validation.
9. 5,721 files under `functions/node_modules` are tracked in Git.
10. No `.gitignore` is present.
11. The static workflow has validation and deployment steps but uploads the whole
   repository, including generated/dependency and report files.
12. The repository has a large ZIP archive tracked at the root.
13. Existing validation claims browser/mobile checks, but no browser executable was
   found during this audit. Real browser results require separate confirmation.

## Firebase Findings

- Public Firebase web configuration is present in `src/js/config.js`.
- Public web configuration is not a private credential.
- Firebase project: `my-identity-67bff`.
- Firestore rules allow public announcement reads and owner writes.
- User documents are self-readable/writable and owner-readable.
- Rules do not yet reject arbitrary fields or enforce exact metadata shapes.
- Authentication provider setup and authorized domains require Firebase Console verification.
- Firestore rules and functions have not been deployed by this audit.
- Functions require Node.js 20 and Firebase secrets GMAIL_ADDRESS/GMAIL_APP_PASSWORD.
- The account notification trigger is account creation, not confirmed sign-in.
- Announcement email delivery has no unsubscribe/consent implementation.

## Security Findings

- No private key, app password, or service-account credential pattern was found in
  tracked source during the initial repository scan.
- Public email and profile information is intentional.
- External URLs are passed through an HTTPS/HTTP utility.
- Proposal content is only client preview text and is not stored.
- Login user records contain profile fields and require stricter rule validation.
- Announcement writes are owner-only in rules but should also require verified Google
  provider and server-readable owner allowlist semantics.

## UI Findings

- One active proposal form exists.
- Navigation, project filters, dialogs, and showcase modules are isolated.
- Project filter listener and project grid listener may be duplicated if
  `renderProjects` is called more than once.
- Dialog close and backdrop listeners use per-open `{ once: true }` patterns, but
  repeated opens can accumulate backdrop listeners.
- `initProposal` does not update copy fallback behavior and uses text preview
  unsafely through `textContent`, which is safe.
- The account UI lacks consent controls for update emails.
- The site includes responsive CSS but real 320px–1920px browser verification is blocked
  without a graphical browser.
