# Grace Before Hustle V7.5.0

A faith-first, customizable life-management website built with Next.js.

## V7.5.0 focus

- Clean mobile dashboard header: logo, menu, search, notifications, and favorites only
- No legacy rank, points, streak, or duplicate mobile branding in the active source
- Stable five-item mobile navigation
- Routine task completion, favorites, icon selection, editing, reordering, and deletion
- Automatic local saving for routines and module edits
- Guarded automatic page recovery before showing an error fallback
- Working dashboard cards and module routes
- A visible version stamp in My Life Builder for deployment verification

## Install into the GitHub-connected project

Extract the ZIP and double-click `INSTALL-INTO-GITHUB-V7.5.bat`. The installer makes a safety backup of the current source folders, fully replaces the application source, and prints `git status` so you can confirm GitHub detects the update.

## Verify locally

```text
npm.cmd install
npm.cmd run verify
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000`.

## OpenAI environment

Copy `.env.example` to `.env.local` and place the real server-only OpenAI key in `.env.local`. Never commit `.env.local`.
