# Grace Before Hustle V7.4.3 — Lifestyle Foundation

## Navigation and module personalization

- Added a shared module registry used by the dashboard sidebar, top navigation, mobile navigation, Quick Actions, and global search.
- Added module visibility toggles, editable names, editable descriptions, ordering controls, and default restoration.
- Added custom lifestyle modules with dedicated editable pages.
- Core areas remain available: Dashboard, Faith HQ, Routines, Grace AI, and My Life Builder.

## New working module pages

- Meal Planner
- Homeschool HQ
- Travel Planner
- Resources

Each page includes a saved daily intention, editable action steps, completion tracking, reflection notes, and a roadmap for the future full module.

## Faith HQ

- Added edit controls for custom Bible study topics.
- Added permanent topic deletion with confirmation.
- Users can keep linked saved verse maps or delete them with the topic.
- Existing custom topics are automatically given stable IDs.

## Copy consistency

- Replaced user-facing “gentle” language with “intentional” language across current pages and server prompts.
- Routines headline remains: “Create peaceful structure for every part of your day.”
- Faith HQ remains: “Meet with God. Study His Word. Live it daily.”

## Verification

- JavaScript and JSX syntax checked with the TypeScript parser.
- Relative import paths checked.
- Full `npm install` and `next build` must be run on the user’s Windows computer because the isolated build registry does not contain the pinned Next.js release.
