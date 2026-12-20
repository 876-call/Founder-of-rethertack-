# Backend and Security Audit

**Status:** Source review **PASS**; live authorization and email behavior **NOT TESTED**; release security validation **BLOCKED** pending an approved emulator.

## Firestore rules

The existing modified rules require a verified Google provider for user writes
and owner operations, match the user document UID and email to auth claims,
restrict user fields/types/lengths, validate announcement fields, restrict
announcement writes to the owner, and deny unspecified collections. Public
announcement reads and owner reads of user documents are intentional.

`identity_updates` has no schema or writer in the application or Functions
source. It remains public-readable and owner-writable pending owner confirmation
of real data and all write paths; no guessed schema was added. Internal
notification collections have no client allow rule and are written through the
Admin SDK, which bypasses Firestore Rules.

Rules were not compiled/tested with the Firestore Emulator: Java is not
available. They were not deployed. Existing production data was not queried.

## Authentication and owner UI

The client uses Firebase modular Auth with Google popup sign-in and observes auth
state. The owner panel checks Google provider, verified email, and configured
owner email, but visibility is only a UI convenience; Firestore rules are the
authorization boundary. User records contain UID/name/email/photo/provider,
consent, and login timestamp. Consent now defaults false and is written only
against the current authenticated UID. Sign-in/out, authorized owner access,
unauthorized access, persistence, and errors were not tested against Firebase.

## Cloud Functions and email

- Account creation and user-document login notifications are distinct.
- Sign-in notification requires a changed Firestore `lastLoginAt` timestamp and
  is throttled to one email per user per five minutes.
- Account creation, login, and announcement notifications use transactional
  claim documents with event keys and a five-minute lease to suppress concurrent
  duplicate work.
- Announcement recipients include the owner and only user records with
  `updateEmailsEnabled === true`; addresses are format-checked and deduplicated.
- Sender/recipient configuration is validated at invocation, email subjects
  remove line breaks, and secret values remain Firebase Secret Manager
  parameters. No secret value was read or displayed.
- Firestore v2 notification triggers retry failures. Delivery cannot be
  guaranteed exactly once: SMTP may accept a message before the Firestore
  completion write fails, and a lease-expiry retry can then resend.
- No email was sent. Secret configuration, deployed trigger names, SMTP quotas,
  and real recipient state remain unverified. Check for legacy deployed triggers
  before deploying renamed functions.

## Dependency/security checks

`npm audit --omit=dev --audit-level=moderate --prefix functions` reported **0
vulnerabilities**. Local Node `v22.24.0` loads the Functions entry point and
matches the package/runtime declaration.

A later audit retry could not reach `registry.npmjs.org` (`EAI_AGAIN`). No
Functions manifest or lockfile changes occurred after the successful audit.

The lockfile contains `firebase-admin@14.7.0` (engine `>=22`),
`firebase-functions@7.4.1` (engine `>=18`), and `nodemailer@10.6.8`
(engine `>=20`). Transitive `@firebase/component@0.7.6`,
`@firebase/database@1.1.8`, `@firebase/database-compat@2.1.10`, and
`@firebase/util@1.15.4` declare Node `>=24.12.0`. Current code calls Firestore,
not Realtime Database, and module loading passes on Node 22; this remains an
unresolved engine warning. No dependency/runtime change was made.

Google's current runtime schedule lists Node 22 as supported, deprecated
2027-04-30 and decommissioned 2027-10-31:
[Cloud Run functions runtime support](https://docs.cloud.google.com/functions/docs/runtime-support).

Repository text and eligible ZIP entries were scanned for private-key/Gmail
secret patterns without displaying values: **0 matches**. No tracked
credential-like paths or `.env`/PEM files were found. Public Firebase web
configuration is present by design and is not a service-account credential.
