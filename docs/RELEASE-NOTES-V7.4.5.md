# Grace Before Hustle V7.4.5 — Mobile Header & Routine Completion Fix

## Fixed

- Replaced the obsolete `/dashboard` route layout with a clean passthrough layout.
- Neutralized the legacy `AppShell` so older repository files can no longer reintroduce:
  - D-Rank
  - Foundation rank language
  - XP and C-Rank progress
  - one-day streak display
  - duplicate mobile logo/header
- Converted routine task hearts into accessible completion buttons.
- Routine tasks can now be completed and uncompleted from the Routines page.
- Routine completion uses the same date-based storage and task IDs as the Dashboard.
- Completion changes update Dashboard progress after navigation or refresh.
- Added per-routine completion counts and a Reset Today control.
- Added keyboard focus, pressed-state labels, completed styling, and mobile support.

## Upgrade note

When upgrading a repository that began on V2 or V3, replace the existing `app` folder rather than only merging files. V7.4.5 also overwrites the two known legacy wrapper files so the mobile rank header is removed even during a merge-style upgrade.
