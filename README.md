# Grace Before Hustle v6 Foundation

A clean Next.js foundation for the Grace Before Hustle life-management platform.

## Included

- Luxury cream, black, olive, and gold brand system
- Gold heart logo rendered directly in code
- Responsive desktop and mobile navigation
- Dashboard with priorities, Grace Journey, scripture, prayer, schedule, and AI suggestions
- Editable routines saved in the browser
- My Life Builder settings saved in the browser
- Grace AI route prepared for OpenAI
- Content Studio and Trading HQ foundation pages
- No D-Rank, XP, or Foundation ranking language

## Install

1. Back up your current project.
2. Copy every item from this folder into the root of your `grace-before-hustle` repository.
3. Choose **Replace/Merge** when Windows asks.
4. In GitHub Desktop, confirm files are at the root and under `app/`, not `docs/app/`.
5. Commit and push.
6. In Vercel, add `OPENAI_API_KEY` under Project Settings → Environment Variables.
7. Redeploy after adding the key.

## Local development

```bash
npm install
npm run dev
```

## Important

The dashboard, routines, and settings currently save to the individual browser using localStorage. A database and user login can be added in a future sprint.
