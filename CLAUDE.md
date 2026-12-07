# ClubHQ: handoff from the Claude chat

Owner: Suvam Tripathy (IIM Raipur MBA 2026–28, MIS course, Group 9). Ex-Java/Spring Boot developer, so technical explanations can be direct. He wants every step checked with him: ask before big decisions, keep token use lean, and don't build a cheap or substandard version.

## What ClubHQ is
A single platform for IIM Raipur's 28 student bodies (15 clubs and 13 committees, listed in `data.js`). It covers:
- **Recruitment:** one profile per student. Rounds are checked for clashes per applicant: a POC can't book a slot if any of their applicants has another body's round then, and the app suggests free slots. A student can hold **one membership in total**, and the **first selection wins** (enforced with a lease/transaction on the person record). Rounds run 5–11 PM. Placement dates are blocked.
- **Events:** the pre-event form (mirrors the SAC .docx) goes POC → SAC → SA Office → Chairperson. Guest lectures go to the **Placement Office first**.
- **Rooms:** a POC requests a room and the PGP Office allots a free one that fits, 5–11 PM. Rooms: Gyanshila CR-101..105 (PGP1) and CR-201..205 (PGP2), GD-1..6, MDC hall, Madai auditorium, Cafeteria (informal). The library (Maina) can't be booked.
- **Promotion:** SAC and SA Office always approve. Media & PR (a POC of the `mpr` body) also approves posters and social posts; the IT Committee (POC of `itc`) also approves mass mail.
- **Registration:** solo or team, with capacity and waitlist, fees tracked as paid/unpaid, outside participants added by the POC, and attendance.
- **Post-event report** (mirrors the SAC .docx): bills with GST, the 7-item checklist and judges. Due **7 days** after the event. It goes SAC → SAO → Chair, and approval books the expenses.
- **Prize pathway, 8 stages:** results → consent and bank details → post-event report → SAC → SAO → Chair → Accounts transfer → winner confirms. SLA [0,2,2,2,2,2,3,1] days, under 2 weeks in total. Each step is **hash-chained** (a blockchain concept) and has a tamper test. Bank details are masked except for the SAO and Accounts roles.
- **Budgets:** remaining = allocation + approved sponsorship − approved spend. Spend covers event expenses, prize money, refreshments for drives and guests, and miscellaneous. There's an 80% warning and a linear run-out forecast to 31 Mar 2027.
- **Calendar, idea board** (crowdsourcing: upvote, then a club adopts the idea), a **TAM rating**, an **adoption S-curve**, and an **Insights** page with descriptive, predictive and prescriptive sections.
- **System page:** risk register, audit trail (non-repudiation), data model.
- **AI assistant** (floating button, not a tab): drafts the pre-event form, checks the post-event report, writes promotion copy, and answers questions from live data (RAG). A human approves everything it produces.
- **Portals with separate logins:** Student, POC, SAC, SAO, Chair, PGP Office, Placement, Accounts, Admin. All sample data is fictional. Branding: maroon #7a1e2c, brown, white and amber. The logo is original (shield, flame and rising arrow, redrawn as vector from Suvam's mockup; master file `icons/logo.svg`); we can't use the official IIM Raipur logo.
- MIS concepts mapped into the app: RDBMS and keys, DDDM, CAP and database choice, security dimensions and the DPDP Act, SDLC/Agile, digitization → transformation, enterprise systems and complements, TAM, diffusion of innovation, blockchain, AI agents with autonomy levels, crowdsourcing.

## Two versions
1. **Inside Claude (live, for reference):** the claude.ai artifact https://claude.ai/artifact/NTxGwu3QBxtjaeWbLM7wt1. It uses Claude's artifact `db`, `user` and `sample` capabilities and the demo password `clubhq`.
2. **Standalone downloadable app (this folder):** built and tested locally in preview mode. **Not deployed yet.**
   - `index.html`, `app.js`, `data.js`: the same app. `app.js` detects `window.CHQ_AUTH` and switches to standalone mode.
   - `firebase.js`: adapter that implements the same `claude.use('db'|'user'|'sample')` interface on Firebase Auth and Firestore. It loads Firebase lazily from gstatic.
   - `config.js`: **needs the Firebase config, the admin email, and the AI proxy URL.**
   - `firestore.rules`: role-based rules. Replace `ADMIN_EMAIL`, then paste into the Firebase console.
   - `manifest.webmanifest`, `sw.js`, `icons/`: the installable PWA.
   - `android/`: Trusted Web Activity for `io.github.suvamtripathy17del.clubhq`, signed with `android/clubhq.keystore` (password `clubhq2026`; a demo key, committed). SHA-256 is in `.well-known/assetlinks.json`.
   - `.github/workflows/android.yml`: builds the APK and publishes it as a GitHub Release (`ClubHQ.apk`).
   - `ai-proxy/worker.js`: Cloudflare Worker holding `ANTHROPIC_API_KEY` (models claude-haiku-5-5 and claude-sonnet-5-5).
   - Demo logins: `<personId>@demo.clubhq.app` with password `clubhq2026`. The account is created on first sign-in. Google sign-in accepts **@iimraipur.ac.in only**.

## Decisions made
- PWA plus an Android APK; no iOS App Store (iPhone users install via Add to Home Screen).
- Firebase backend.
- AI kept, through a Cloudflare Worker.
- Public repo **`suvamtripathy17-del/suvamtripathy17-del.github.io`**, served at the root site so the Android app runs full screen.

## Status (7 Dec 2026)
Done: steps 1–5 and 6. Live at https://suvamtripathy17-del.github.io on Firebase `clubhq-iimr` (admin 26mba385@iimraipur.ac.in), sample data loaded, APK v1.0.2 released. Fixes made: APK workflow now installs explicit SDK packages; rules helper `is` renamed `hasRole` (`is` is reserved). The Admin portal tile is hidden in live mode until the admin signs in: sign in with Google from any portal. Demo portals and the Accounts transfer verified on the live site by Suvam. Next: step 8 (real devices, class demo script).

Redesign (7 Dec): clean-minimal style; role-based nav (left sidebar on desktop, bottom tab bar plus a "More" sheet on phones; each role sees only its tabs, list `NAVR` in app.js); reworked sign-in, Home dashboards (greeting plus stat tiles), Events and Money. Colours come from `design/PALETTE.md` (`--color-*` tokens, WCAG-checked, `light-dark()` for dark mode); the older short tokens (`--m`, `--ink`, ...) now point at them.
AI postponed (no budget): `aiProxy` stays empty, so the AI-writing buttons are hidden and the floating button opens an explainer panel. `ai-proxy/worker.js` is ready (verifies Firebase ID tokens) for when it's wanted. An unused cloud environment "ClubHQ" was created during setup and can be deleted.
Sample data: e15 (Vaad-Vivaad) has three prizes waiting at stage 6, so the Accounts portal can demo a transfer.

## Next steps (in order)
1. Suvam creates the GitHub repo `suvamtripathy17-del.github.io` (public, with README). The Claude chat's GitHub integration couldn't create repos.
2. He creates the Firebase project `clubhq-iimr`:
   - Enable Google and Email/Password sign-in.
   - Add the authorised domain `suvamtripathy17-del.github.io`.
   - Create Firestore in asia-south1, production mode.
   - Register a web app and copy its `firebaseConfig`.
3. Fill in `config.js` (firebase config and adminEmail) and `firestore.rules` (ADMIN_EMAIL), then push everything to `main`. GitHub Pages serves the site; `.nojekyll` is present so `.well-known` is served.
4. Paste the rules into the Firebase console and publish.
5. The admin signs in through the Admin portal with Google and clicks **Load sample data** (about 580 docs). Then test each portal with the demo accounts.
6. Check the Actions run for the APK and fix the Gradle build if needed: AGP 8.5.2, Gradle 8.7, JDK 17, compileSdk 34, androidbrowserhelper 2.5.0. Never built yet.
7. AI: he creates an Anthropic API key (never paste it into chat) and a Cloudflare Worker from `ai-proxy/worker.js` with the secret, then sets `aiProxy` in `config.js`.
8. Test on a real Android phone, an iPhone and a laptop. Prepare the class demo script.

## Testing
Run `python3 -m http.server` in this folder. With `config.firebase = null` the app runs in **preview mode**: in-memory sample data, with all portals working.
