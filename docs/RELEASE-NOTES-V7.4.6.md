# Grace Before Hustle V7.4.6 — Mobile Foundation Audit

## Mobile dashboard

- The dashboard toolbar is now the only mobile header.
- It contains the Grace Before Hustle logo, menu, search, notifications, and saved-verses/favorites button.
- Obsolete progress-rank interface copy is absent from the application source.
- Mobile greeting, cards, navigation, and long names are constrained to the viewport.

## Routine Builder

Routine tasks now use stable task IDs rather than text-and-position IDs. This keeps completion state attached to the correct task after renaming or reordering.

Every task row supports:

- complete/incomplete toggle
- favorite/unfavorite
- task icon selection when task icons are enabled
- drag handle on desktop
- accessible up/down reordering on mobile
- inline editing
- confirmed deletion
- automatic saving

Old string-only routine data is migrated automatically to the new task format. Today’s existing completion state is also migrated when possible.

## Mobile and route audit

- The Daily Grace List now uses the same routine template and completion data as the dashboard.
- Focus Hub pages defensively repair malformed older local data instead of opening the error boundary.
- All visible static links were checked against existing routes.
- All buttons in the application source either perform an action, submit a form, or are intentionally disabled.
- Bottom navigation is scroll-safe and respects the phone safe area.

## Installation safety

`INSTALL-INTO-GITHUB.bat` mirrors the release `app` folder into the GitHub-connected project. Mirroring removes obsolete files that normal copy-and-replace can leave behind. It does not remove `.git`, `.env.local`, `node_modules`, or `.next`.
