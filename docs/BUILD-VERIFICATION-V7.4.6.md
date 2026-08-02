# V7.4.6 Verification Checklist

## Automated checks completed in the release workspace

- JavaScript and JSX parsed successfully with the TypeScript parser.
- Foundation audit passed for source copy, buttons, and static routes.
- No obsolete rank/progress interface copy is present in `app`.
- No user-facing “gentle” copy is present in `app`.

## Run on the laptop

From the GitHub-connected project folder:

```text
npm.cmd install
npm.cmd run audit
npm.cmd run build
npm.cmd run dev
```

## Desktop checks

1. Open `/dashboard` and confirm the greeting, search, notifications, favorites, routines, focus cards, and quick-action cards work.
2. Open `/routines` and test complete, favorite, icon, drag, arrows, edit, delete, duplicate, reset, and add routine.
3. Refresh and confirm every edit remains.
4. Open every main route from the header and search.

## Phone checks after deployment

1. The dashboard begins with one clean toolbar: logo, menu, search, notifications, and favorites.
2. No obsolete rank, progress-level, duplicate logo, or raw legacy schedule appears.
3. Routine tasks can be completed and unchecked.
4. Routine favorites, icons, editing, arrows, and deletion work on touch.
5. Every dashboard card opens its intended route.
6. The bottom navigation fits the screen and can scroll horizontally when needed.
7. Fitness, Family, Finance, Purpose, Meals, Homeschool, Travel, Resources, and custom modules display responsive cards rather than raw text.
