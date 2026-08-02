# Build Verification — V7.4.3

## Completed in the generation workspace

- Parsed every JavaScript, JSX, and MJS file for syntax errors.
- Checked every relative import for a matching file or route.
- Confirmed all dashboard optional modules have real href destinations.
- Confirmed no user-facing “gentle” copy remains under `app/`.
- Confirmed OpenAI remains the configured AI provider.

## Complete on Windows

```text
npm.cmd install
npm.cmd run build
npm.cmd run dev
```

Then test:

1. My Life Builder can hide, show, rename, and reorder modules.
2. Hidden modules disappear from dashboard navigation and Quick Actions.
3. Custom modules open and save their own intention, steps, and notes.
4. Meal Planner, Homeschool, Travel Planner, and Resources open without placeholder messages.
5. A custom Bible study topic can be edited and deleted.
6. Search shows only enabled lifestyle modules.
