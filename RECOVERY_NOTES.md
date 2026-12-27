# How this project was put back together (23 Dec 2026)

The Valkryia-app GitHub repo had only the top-level files: the `src`, `plugins`, `scripts`,
`supabase` and `assets` folders were missing. This folder fills them in.

## Recovered from Alisha's demo build (Valkryia_app_demo.html)

Every screen and all app logic in `src/` was recovered from the compiled demo:
routes, UI kit, cards, content, questionnaire engine and schema, personalisation, insights,
store and migration. Checked in a browser: the recovered app and her demo give identical
screens, pixel for pixel, through onboarding, sign-in, all four tabs, settings, sample data,
booking, visit prep and the daily log. (The support wheel lands on a random slice, so that
screen differs between runs on purpose.)

The fonts in `assets/fonts` came from the demo too. The icons came from her repo.

What was lost in the compiled demo and is not the original wording:
- Names inside functions are short (`e`, `t`, `s`) and there are no comments or types.
  Each recovered file starts with `// @ts-nocheck`. Rename and add types when you edit a file.
- Her unit tests were not in the demo, so `npm test` has nothing to run yet.

## Written fresh (the demo ran in demo mode in a browser, so these were not in it)

- `src/data/supabase.ts`: phone sign-in with a code, cloud backup, pull on sign-in, delete account.
- `supabase/schema.sql`: tables, owner-only row-level security, `delete_my_account`.
- `src/lib/reminders.ts`: daily check-in 8:30 pm, supplement 9:00 am, water 3 times a day,
  period heads-up 2 days before. Local notifications only.
- `plugins/withValkryiaAndroidBuild.js` and `scripts/build-android.js`: the low-memory Windows
  build described in the README. Compare with the proven versions in C:\valkryia_app.

The Settings "Developer" section now shows only in development builds or demo mode, as the
README says.

## Not tested yet

On a real Android phone: notifications, printing and sharing the visit summary, and Supabase
sign-in and sync (needs the project URL and anon key in `.env`, and an SMS provider).
