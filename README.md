# Valkryia

Your gentle companion through every cycle and every stage of life.

A private women's health app: cycle tracking, PCOS care (suspected or diagnosed), and, coming
next, perimenopause and menopause. Built with Expo SDK 58, React Native 0.88, Expo Router and
TypeScript. Android first; the same code runs on iPhone and web.

**v1 ships without Saga.** The pearl orb on the welcome screen is where she'll appear later.

## What's in v1

| Area | Screens |
|---|---|
| Start | Welcome, questionnaire with branching follow-ups and consent, phone sign-in with OTP |
| Home | Days since period, log a period, next period estimate, mood, water, movement, daily log, swap of the day |
| Track | Cycle, Mood, Symptoms, Body (hair fall for PCOS, supplement, lab results), all from her own logs |
| Nourish | Today's meals, plate guide, swaps, quiz, tips (2023 International PCOS Guideline) |
| Care | Specialists and booking requests, Visit prep summary (share or save as PDF) |
| Daily log | Flow, spotting, feelings, pain, sleep 1–10, energy, cravings, mind, stress 1–10, PCOS symptoms |
| Support | Support wheel after a low-mood + poor-sleep day; Breathe & Restore (Box, 4-7-8, Deep exhale) with gentle poses |
| Settings | Profile, reminders, privacy toggles, download my data, sign out, delete account |

Not yet in v1: Saga, perimenopause and menopause features (those users get the cycle features and
a "coming soon" note), real-time booking, payments, rewards for the support wheel.

## Install

Needs Node.js (LTS) and, to build, Android Studio (its built-in Java 21, the Android SDK and NDK 28.2).

```bash
npm install --legacy-peer-deps
```

Add packages with `npx expo install <package> -- --legacy-peer-deps`.

Check the code before committing:

```bash
npx tsc --noEmit
npx expo lint
npm test
```

## Data: demo mode or Supabase

Everything saves on the phone first (one AsyncStorage key, `valkryia.app.v1`), so the app works
offline. Data from earlier preview builds (the old `valkryia.onboarding.v1`, `valkryia.daily.v1`
and `valkryia.today.v1` keys) is brought across on first launch.

With no `.env` file the app runs in **demo mode**: nothing leaves the phone, and any 6-digit code
signs in.

For real phone sign-in and cloud backup:

1. Create a project at supabase.com.
2. SQL editor → paste `supabase/schema.sql` → Run. It creates the tables, locks every row to its
   owner (row-level security) and adds the `delete_my_account` function used by Settings.
3. Authentication → Providers → Phone → turn on and connect an SMS provider (for India, check DLT
   registration with the provider).
4. Copy `.env.example` to `.env` and add the project URL and anon key.
5. Rebuild the app.

In development builds, Settings → Developer → **Load sample data** fills 90 days of logs so the
charts and visit summary have something to show.

## Run on an Android phone (development)

1. On the phone, turn on Developer options and USB debugging, and connect it by USB.
2. Check it is seen: `adb devices`
3. Run: `npx expo run:android`

This builds a debug app and starts the Metro dev server, so code changes reload on the phone.
Because v1 adds native modules (notifications, printing, sharing), a fresh native build is needed
once; a phone with an older preview build needs the new one installed.

For a quick look in a browser: `npm run web`.

## Build the APK on Windows

The build is set up for a Windows PC with 8 GB of RAM, so it uses little memory (in
`plugins/withValkryiaAndroidBuild.js`, applied every time `android/` is generated):

- Gradle: one worker (`org.gradle.workers.max=1`), parallel builds off, 2 GB heap, Kotlin compiled
  inside the Gradle process.
- C++ (CMake/Ninja): job pools with one compile and one link at a time.
- arm64 only. No clean build: it continues from the Gradle cache.
- The build script uses Android Studio's Java 21 and stops if C: has less than 3 GB free.

Close heavy apps (browsers, chat apps) first; about 3.5 GB of free RAM is needed. Then:

```bash
npm run build:preview   # installs alongside other apps as com.biocanvas.valkryia.preview
npm run build:release   # com.biocanvas.valkryia
```

The APK is written to `dist/`. A first build takes about 50 minutes on a Windows PC with 8 GB of RAM.
Install it with:

```bash
adb install -r dist/valkryia-preview.apk
```

## Folder structure

```
app.config.ts            App name, package ids, fonts, plugins (preview/release via APP_VARIANT)
plugins/                 Expo config plugin: Android build memory limits, navigation bar
scripts/build-android.js Windows build script (Java, SDK, disk check, Gradle)
assets/                  App icons, splash, fonts (Manrope, Bricolage Grotesque)
supabase/schema.sql      Database tables, row-level security, delete-account function
src/
  app/                   Expo Router routes (each file is a screen)
    (tabs)/              Home, Track, Nourish, Care
    welcome, onboarding, sign-in, daily-log, breathe, visit-prep, settings
  components/            UI kit, cards, calendar picker, support wheel
  content/               All copy and options: log categories, swaps, quiz, specialists, poses
  data/                  Types, the app store, Supabase sync, migration from preview builds
  logic/                 Questionnaire engine and schema, personalisation, insights (+ tests)
  lib/                   Dates, reminders
  theme.ts               Colours, fonts, spacing
```

To change wording or options, edit `src/content/index.ts`. To change a questionnaire question,
edit `src/logic/schema.ts`.

## Before real users

- **Clinical review:** a gynaecologist and a nutritionist should review `src/content` and
  `src/logic/personalize.ts`. The app avoids diagnosis and supplement doses on purpose.
- **Specialists:** the Care tab lists roles, not real people. Add names and credentials only once
  consultants have agreed. Bookings are requests that the team confirms by SMS.
- **DPDP Act and Rules 2025:** consent is collected in the questionnaire; users can download and
  delete their data in Settings. Link the published privacy policy and terms in Settings. v1 does
  not handle parental consent, so keep the minimum age at 18 for now.
