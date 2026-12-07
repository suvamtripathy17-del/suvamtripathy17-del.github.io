# ClubHQ

One platform for IIM Raipur's 28 clubs and committees: clash-free recruitment, pre- and post-event approvals, room booking, promotion approvals, event registration, budgets, and a tracked prize-money pathway. MIS course project, Group 9, PGP 2026–28.

**App:** https://suvamtripathy17-del.github.io · **Android:** [ClubHQ.apk](https://github.com/suvamtripathy17-del/suvamtripathy17-del.github.io/releases/latest/download/ClubHQ.apk) · iPhone: open the app in Safari → Share → Add to Home Screen.

All people, events, amounts and bank details in the demo are fictional sample data.

## How it is built
- **Front end:** a single-page web app (`index.html`, `app.js`, `data.js`) installable as a PWA (`manifest.webmanifest`, `sw.js`).
- **Back end:** Firebase Authentication (Google sign-in for @iimraipur.ac.in, demo email accounts) and Cloud Firestore with role-based rules (`firestore.rules`).
- **Android:** a Trusted Web Activity in `android/`, built and released by GitHub Actions (`.github/workflows/android.yml`). Full-screen is verified by `.well-known/assetlinks.json`.
- **AI assistant:** a Cloudflare Worker (`ai-proxy/worker.js`) that holds the Anthropic API key.

## Setup
1. Paste the Firebase web config and admin email into `config.js`.
2. Paste `firestore.rules` into Firebase console → Firestore → Rules (replace `ADMIN_EMAIL`) and publish.
3. Sign in through the Admin portal and click **Load sample data**.
4. Optional AI: deploy `ai-proxy/worker.js` on Cloudflare Workers with secret `ANTHROPIC_API_KEY`, then put its URL in `config.js` as `aiProxy`.

Note: `android/clubhq.keystore` is a demo signing key committed for the class project. Use a private key stored as a GitHub secret for any real release.
