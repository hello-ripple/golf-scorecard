# Stableford Scorecard

A standalone, mobile-first progressive web app for personal golf scoring. No backend, package installation, build step, external fonts, analytics or CDN dependencies are required.

## Local preview

Open a terminal in this folder and run:

```sh
python3 -m http.server 8000
```

Visit http://localhost:8000. The scorecard can also open directly as a file, but offline PWA installation requires HTTPS or localhost.

## Deploy as a separate project

1. Create a new GitHub repository for this app (not the Ripple repository).
2. Upload the contents of this folder to the root of that repository.
3. Import the repository as a new project in Vercel. Use a static/Other framework preset, no build command, and the repository root as the directory serving the static files.
4. Open the deployed HTTPS URL and check that the footer says “Ready to use offline on this device.”
5. Visit the URL once on each player's phone, then install it using the browser's Add to Home Screen / Install app option. Confirm offline operation in aeroplane mode before relying on it on the course.

Review the hosting plan and eligibility before deploying. No Supabase project, authentication or database is required for this version.

## Using the scorecard

- Enter your own name and the course-adjusted daily handicap (0–54); do not enter an unadjusted GA Handicap. The default is 17, as in the supplied scorecard.
- White and red tees retain the exact supplied hole sequence, metres, par, stroke indices and ratings.
- Tap + or − on an empty hole to start at par, then adjust; tap P for pickups, or type a score between 1 and 20.
- A pickup scores no points but counts as a hole played. Gross and net totals exclude pickups.
- Select “Save round & start new” to archive the current round, including unfinished rounds.
- Round history includes per-hole details and downloadable CSV exports.
- Scores and settings are stored in localStorage in the current browser. Clearing site data, private browsing, or changing device/browser can remove or isolate scores. CSV export is an external record, not an importable backup. No accounts, shared rounds, cross-device sync, or leaderboard are included.

The old scorecard's local storage is migrated only if the new app is served from the same web origin (same protocol, hostname and port) and the prior storage is available. A different deployed URL cannot read previous browser storage.

## Tests

Run `node scoring.test.js` for the course data and Stableford computations. This checks both tees, all daily handicaps from 0 to 54, shot allocation, net-par scoring, pickups and validation.

Manual release checks: verify mobile layout, typed scores, score steppers, pickup toggle, tabs, saving and clearing round scores, CSV export, reload persistence, installation on iPhone and Android, and offline reload/scoring. A headless browser smoke test was attempted but the local Chromium executable was unavailable, so browser/install/offline behaviour remains to be confirmed on a working browser. The service worker caches the first successful online visit; cache version should be incremented when changing app assets.

This is an independent personal scorekeeping tool and does not submit official golf scores or calculate official handicaps.
