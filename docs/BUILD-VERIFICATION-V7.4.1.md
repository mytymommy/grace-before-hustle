# V7.4.1 Build Verification

## Completed in the generation workspace

- JavaScript and JSX syntax validation passed with the TypeScript parser.
- Relative import validation passed.
- New icon references were checked against the shared icon component.
- JSON syntax validation passed.
- Navigation routes and Faith HQ route references were checked.

## Local laptop verification

Run:

```text
npm.cmd install
npm.cmd run build
npm.cmd run dev
```

Then verify:

1. `/faith` loads.
2. The daily Scripture remains the same after refresh.
3. Open in YouVersion launches the selected passage.
4. Journal text remains after refresh.
5. Mark Bible study complete updates the matching Bible/Scripture routine task.
6. Study topics open Verse Mapping with the chosen reference.
7. Saved verse maps appear in Study History.
8. Search finds Faith HQ, journals, saved verses, and studies.
9. The notification center shows today’s Scripture until marked complete.
10. Mobile navigation includes Faith.
