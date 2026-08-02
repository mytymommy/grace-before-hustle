# Grace Before Hustle V7.4.6

A faith-first, customizable life-management web application built with Next.js.

## Current stable foundation

- Responsive dashboard
- Daily Scripture and Faith HQ
- Editable morning, afternoon, evening, and custom routines
- Shared task completion across Dashboard, Routine Builder, and Daily Grace List
- Task favorites, icons, reordering, editing, deletion, and automatic saving
- Search and notification center
- Grace AI OpenAI route foundation
- Custom themes and life modules
- Trading, Fitness, Meals, Homeschool, Family, Creator, Travel, Finance, Purpose, Resources, and custom-module routes

## Install into the GitHub-connected project

On Windows, extract the release and double-click:

```text
INSTALL-INTO-GITHUB.bat
```

The installer mirrors `app`, `public`, `docs`, and `scripts` into the existing repository so obsolete files cannot remain. It preserves the Git repository, local environment file, dependencies, and build cache.

## Verify

```text
npm.cmd install
npm.cmd run audit
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env.local` and place the real server-only OpenAI key in `.env.local`. Never commit `.env.local`.
