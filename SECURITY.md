# Security

- The proposal form is browser-only and never stores proposal content on a server.
- Google authentication uses Firebase; the source Firestore rules are not
  emulator-tested or deployed by this audit.
- Admin actions are restricted by Firestore rules to `mdeyasin855927@gmail.com`.
- Gmail credentials are Firebase Secret Manager values and must not be committed.
- Public Firestore reads are limited to announcements and identity updates.
- User documents are readable by their owner and by the authorized owner account.
- External links use HTTPS validation and `noopener noreferrer` when opening a new tab.
- Profile and project content is escaped before HTML insertion.
- The service worker does not permanently cache stale profile data.
- Firebase configuration values are public web configuration, not service-account secrets.

Report security concerns privately to `mdeyasin855927@gmail.com`.

## Implementation controls

- Firestore user writes require a verified Google identity, exact document keys,
  type checks, length limits, and a matching authenticated UID.
- Announcement writes require the verified owner account and exact validated fields.
- Update email consent is stored per user and only users with consent enabled are
  included in announcement email recipients.
- Functions distinguish account creation from sign-in, transactionally claim
  notification work, and rate-limit sign-in mail. SMTP delivery cannot be
  guaranteed exactly once if delivery succeeds but recording the result fails.
- Generated dependencies are not committed; `functions/node_modules` is ignored.
