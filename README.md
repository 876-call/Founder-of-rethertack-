# MD Eyasin — Digital Identity

Premium dark-only digital identity and Rethertack technology ecosystem website for MD Eyasin.

## Technology

- HTML5, CSS3 and modular vanilla JavaScript
- JSON profile data
- Firebase Authentication and Firestore
- Firebase Cloud Functions with Gmail notifications
- GitHub Pages and PWA service worker

## Structure

```text
.github/workflows/
media/
src/css/
src/js/
src/assets/
functions/
index.html
profile.json
sw.js
manifest.webmanifest
404.html
robots.txt
sitemap.xml
README.md
PRD.md
SECURITY.md
firebase.json
firestore.rules
.nojekyll
```

## Local preview

```bash
python -m http.server 8080
```

Open `http://localhost:8080/`.

## Profile editing

Edit `profile.json`. Project statuses must remain `active`, `building`, or `concept`. Development stage details are separate and must not overstate project availability.

## Firebase setup

The repository does not contain private credentials. Add the public Firebase web configuration to `src/js/config.js`.

1. Create a Firebase project.
2. Enable Google Authentication.
3. Create a Firestore database.
4. Add production and localhost domains as authorized domains.
5. Deploy `firestore.rules`.
6. Configure Firebase secrets:

```bash
firebase functions:secrets:set GMAIL_ADDRESS
firebase functions:secrets:set GMAIL_APP_PASSWORD
firebase deploy --only firestore:rules,functions
```

Use a Gmail App Password for `GMAIL_APP_PASSWORD`; never commit the password.

## Validation

```bash
python scripts/validate-profile.py
```

The validation command must print `PASS:` before deployment.

## Deployment

The included GitHub Actions workflow deploys the repository root to GitHub Pages. Configure Pages to use **GitHub Actions**. The production URL is `https://rethertack.github.io/Identity/`.
