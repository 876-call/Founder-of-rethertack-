# Validation Report

## Executed checks

- `python scripts/validate-profile.py`
  - Passed: 12 projects, 14 social identities and required files found.
- JavaScript syntax checks
  - Passed for `src/js/app.js`, `src/js/projects.js`, `src/js/data-loader.js`, and `functions/index.js`.
- Local HTTP preview
  - Verified the page title and profile rendering.
- Mobile browser validation at 375px
  - Verified project cards, project filtering and 375px horizontal-overflow fix.
- Mobile drawer
  - Verified open/close state and Escape-key behavior.
- Proposal workflow
  - Verified required fields, preview text, copy availability and Gmail/WhatsApp draft activation.
- GitHub
  - Code pushed to `main`.
  - GitHub Actions runs were created.
  - Static deployment workflow failure was identified: GitHub Pages source is not enabled.

## Not executed or blocked

- Firebase Google login: public Firebase config is present, but Firebase CLI authentication and deployment credentials are unavailable.
- Firestore rules deployment: blocked until Firebase CLI authentication is completed.
- Gmail secrets: `GMAIL_ADDRESS` and `GMAIL_APP_PASSWORD` were not requested or stored in the repository.
- Cloud Functions deployment: blocked until Firebase CLI authentication and Gmail secrets are available.
- Real owner and visitor login: requires deployed Firebase Auth and Firestore.
- Gmail login/update notifications: requires deployed Functions and Gmail secrets.
- Production Pages deployment: blocked until GitHub Pages is enabled with GitHub Actions in repository Settings.
- Full 320px–1920px visual audit: not executed.
- Real Lighthouse/Web Vitals audit: not executed.
