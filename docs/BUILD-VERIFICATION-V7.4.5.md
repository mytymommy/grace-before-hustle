# V7.4.5 Build Verification

Verify the following before deployment:

1. `npm.cmd install`
2. `npm.cmd run build`
3. `npm.cmd run dev`
4. On mobile, `/dashboard` begins with the clean dashboard toolbar and contains no D-Rank, Foundation, XP, streak, or duplicate branding.
5. On `/routines`, select and unselect each heart.
6. Confirm the routine completion count changes immediately.
7. Navigate to `/dashboard` and confirm Today's Progress reflects the same completed tasks.
8. Refresh both pages and confirm today's completion state remains saved.
9. Select Reset Today and confirm only that routine's current-day completions clear.
