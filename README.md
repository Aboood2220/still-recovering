# Still Recovering

A training dashboard for lifting, running, and the recovery in between. Built around a routine of strength training, indoor cardio, and occasional outdoor runs.

## What works

- A seven-day training overview ending on the latest recorded date.
- Activity history with strength, running, and other activity filters.
- WHOOP CSV imports for workouts, physiological cycles, and sleep.
- Recovery, resting heart rate, HRV, and sleep summaries.
- Manual workout logging and a training journal.
- Separate fictional demo and personal workspaces.
- Browser-local persistence, JSON backup download, and personal data deletion.

## Run locally

With Python 3 installed, run `python3 -m http.server 4173 ` in this folder. Open http://localhost:4173. No dependencies or build step required.

Run parser and aggregation tests with `node --test core.test.mjs` (Node 20+).

## Import your data

Choose **Import WHOOP**, then select the original workouts, physiological_cycles, and sleeps CSVs together. Reimporting matches records by their original timestamps and activity type. Missing numeric metrics remain unknown. Sleep summaries prefer the sleep export and exclude naps, avoiding double counting with cycle records.

Raw CSV data is processed in the browser. Only the fields used by the app are retained in localStorage. No fitness data is sent to a server. Do not commit exports, backups, or personal data. Clearing browser storage deletes the personal workspace. JSON downloads are archival backups; restore import is not yet implemented.

## Limits and next steps

This is a browser-local prototype, not a live WHOOP or Strava integration. WHOOP workout CSVs inspected for this project do not contain distance, pace, or individual lifting sets/reps. Distances can be entered on manual workouts. Outdoor and indoor runs cannot be reliably distinguished from generic imported Running labels. No cross-provider matching is implemented yet; future Strava support must resolve overlapping workouts before combining sources.

Next steps: Strava CSV import with duplicate review, workout editing, lifting sets/reps, JSON restore, and optional secure account sync. No AI predictions or medical recommendations are made.

## Structure

- `index.html`: accessible page structure and forms
- `style.css`: responsive dark theme
- `core.mjs`: CSV parsing, import normalization, summaries, fictional demo
- `app.js`: UI rendering and local workspace state
- `core.test.mjs`: parser, deduplication, and aggregation checks

Built with plain HTML, CSS, and JavaScript. UI uses DM Sans and Space Grotesk when Google Fonts is available, with system font fallbacks.
