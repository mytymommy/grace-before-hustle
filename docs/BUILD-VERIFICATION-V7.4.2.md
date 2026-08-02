# V7.4.2 Build Verification

Run on the user’s laptop:

```text
npm.cmd install
npm.cmd run build
npm.cmd run dev
```

Verify these routes:
- /dashboard
- /faith
- /routines
- /family
- /fitness
- /finance
- /purpose
- /content
- /trading
- /grace-ai
- /settings

Dashboard checks:
- Today’s Progress title is readable in the default and dark themes.
- Today’s Focus title is readable in the default and dark themes.
- Selecting a focus persists after refresh.
- Open HQ routes to the matching section.
