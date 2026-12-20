# Security Report — Step 02

## Findings and Repairs

| Severity | Finding | Status |
|---|---|---|
| Medium | A user could store an email different from the verified Google token email; Functions may use the stored address for opted-in update delivery. | Fixed for future client writes by requiring exact token-email equality. Existing stored documents were not migrated or inspected. |
| Low | Announcement delete used `validAnnouncement()`, which reads `request.resource` even though deletes have no request resource. | Fixed by separating owner-only delete from validated create/update. |
| Low | Users cannot delete their own user documents; deletion is owner-only. | Unchanged; self-delete was not required and is not granted. |

## Verified Rule Properties

- User reads are limited to the document owner and verified Google owner.
- User create/update requires verified Google sign-in, matching UID and token
  email, an allowlisted field set, appropriate types, and bounded lengths.
- Existing `updateEmailsEnabled` consent behavior and optional `lastLoginAt`
  timestamp remain supported.
- Announcements are intentionally public-readable. Create/update requires the
  verified Google owner and validates title, message, kind, priority,
  `publishedBy`, and `publishedAt`. Only the verified Google owner can delete.
- Unspecified collections remain denied by the catch-all rule.
- `identity_updates` remains public-readable and owner-writable without field
  validation. No application write or actual schema was found, so no new schema
  restriction was introduced. Its owner-writable fields need future review.

The browser's owner-panel visibility is only a UI convenience. Firestore Rules
enforce owner authorization independently.

## Cloud Functions and Remaining Risk

Functions initialize and use the Firebase Admin SDK for `users`,
`loginNotifications`, and `emailNotifications`; Admin SDK access bypasses client
Firestore Rules. No Functions code or Gmail secrets were accessed or changed.
Previously stored malformed user emails, if any, are not corrected by the rule
change and need owner-reviewed remediation before relying on old records.

Rules were not emulator-tested or deployed. Java was unavailable, and downloading
an emulator or deploying rules was not permitted. Production Authentication
provider/domain configuration and live rule behavior remain unverified.
