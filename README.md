# Grace Before Hustle V7.4.4 — Grace Journey Polish

A luxury, faith-centered life operating system with a stable daily-flow foundation, OpenAI-powered Grace AI, global search, real notifications, customizable themes, editable routines, Faith HQ, and personalized lifestyle modules.

## What changed in V7.4.4

- Rebuilt the Grace Journey section as **A grace-filled growth journey**.
- Added the approved journey statement: **Celebrate faithfulness, consistency, and intentional growth—without pressure, comparison, or performance.**
- Added meaningful stage cards for Rooted, Steady, Blooming, Flourishing, and Grace-Filled.
- Updated the live Grace Journey stage notes shown in the Daily Grace List.
- Replaced the final remaining user-facing “gentle” wording with “intentional.”
- Updated the daily priority placeholder to use intentional language.

## What changed in V7.4.3

- Replaced interface wording that used “gentle” with stronger, consistent “intentional” language.
- Added full working foundation pages for Meal Planner, Homeschool HQ, Travel Planner, and Resources.
- Removed the remaining dashboard “coming soon” buttons. Every visible dashboard card now opens a real page.
- Added a My Life Modules builder in Settings.
- Users can show or hide optional modules.
- Users can rename optional module tabs and descriptions.
- Users can reorder optional modules.
- Users can add and delete custom lifestyle modules such as Marriage, Pregnancy, Reading, Real Estate, Gardening, Work, or Self-Care.
- Custom modules receive their own editable page with an intention, action steps, completion tracking, and reflection notes.
- Sidebar, top navigation, mobile navigation, Quick Actions, and global search now follow the user’s module choices.
- Added edit and delete controls for custom Bible study topics.
- Deleting a Bible study topic can keep or remove linked saved verse maps.

## Existing V7.4 foundation

- Working global search and notifications
- Morning, afternoon, evening, and custom routines
- Theme and typography customization
- OpenAI server route using `OPENAI_API_KEY`
- Faith HQ with daily Scripture, YouVersion links, journaling, study topics, and verse mapping
- Creator HQ and Trading HQ
- Family, Fitness, Finance, and Purpose foundation pages
- Local browser autosave and route error handling

## Run locally on Windows

```text
npm.cmd install
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000`.

## Connect Grace AI to OpenAI

1. Copy `.env.example` and rename the copy to `.env.local`.
2. Add your server-side key:

```text
OPENAI_API_KEY=your_key_here
```

3. Restart the development server.

Never add `NEXT_PUBLIC_` to the OpenAI key name, and never commit `.env.local` to GitHub.

## Prototype storage note

This version still saves routines, themes, modules, journals, content, trading notes, and foundation-page data in the current browser. Account login, cloud database syncing, private user separation, backups, and multi-device access belong to V7.5.
