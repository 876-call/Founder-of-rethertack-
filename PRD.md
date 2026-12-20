# MD Eyasin — Digital Identity PRD

## Objective

Create a premium dark-only digital identity, portfolio and Rethertack technology ecosystem website that works as a static GitHub Pages project and includes secure owner-managed updates.

## Primary users

- MD Eyasin: owner, profile editor and announcement publisher.
- Collaborators: visitors evaluating skills and projects.
- General visitors: users discovering identity, projects, research and contact channels.
- Google-authenticated users: visitors who opt in to website updates.

## Core requirements

- Permanent dark visual system with no theme toggle.
- Verified identity and project data from `profile.json`.
- Responsive navigation, project filters, dialogs and proposal system.
- Research, CV, Rethertack, collaboration and account sections.
- Exactly one proposal workflow.
- Google sign-in with owner-only admin controls.
- Public announcement stream.
- Login metadata stored in Firestore.
- Email notifications for owner sign-ins and public updates.
- PWA, offline fallback, SEO metadata and GitHub Pages subpath support.
- Performance profiles for high, standard and low capability devices.
- No fabricated employment, achievements, metrics or project availability.

## Out of scope

- Public proposal submission to a proprietary backend.
- Fake authentication or fake metrics.
- Claims that concepts are live products.
- Storing proposal data on the server.

## Firebase setup

1. Create a Firebase project.
2. Enable Google Authentication.
3. Create Firestore.
4. Add `876-call.github.io` and `localhost` to authorized domains.
5. Add the public Firebase web configuration to `src/js/config.js`.
6. Deploy `firestore.rules` with Firebase CLI.
7. Set `GMAIL_ADDRESS` and `GMAIL_APP_PASSWORD` secrets for the Functions deployment.
8. Deploy `functions/index.js`.

Gmail notifications require a Google App Password. The Gmail password must never be placed in frontend code.

## Success criteria

- The public site works at `https://876-call.github.io/Founder-of-rethertack/`.
- The owner can sign in and publish announcements.
- Regular Google users receive public read access and a stored profile record.
- Owner login and website updates can trigger email notifications.
- All links and assets resolve.
- Mobile drawer, filters, dialog, proposal, forms and showcase controls work.

## Authentication and notification consent

- User records may enable or disable public update emails while signed in.
- Owner UI visibility is only an interface convenience; Firestore rules provide the
  authoritative owner authorization check.
- Account creation and sign-in are separate notification events.
- Announcement notification delivery is limited to consented users and the owner.
