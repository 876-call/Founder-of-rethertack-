# Security

- The proposal form is browser-only and never stores proposal content on a server.
- Google authentication is secured through Firebase.
- Admin actions are restricted by Firestore rules to `mdeyasin855927@gmail.com`.
- Gmail credentials are Firebase Secret Manager values and must not be committed.
- Public Firestore reads are limited to announcements and identity updates.
- User documents are readable by their owner and by the authorized owner account.
- External links use HTTPS validation and `noopener noreferrer` when opening a new tab.
- Profile and project content is escaped before HTML insertion.
- The service worker does not permanently cache stale profile data.
- Firebase configuration values are public web configuration, not service-account secrets.

Report security concerns privately to `mdeyasin855927@gmail.com`.
