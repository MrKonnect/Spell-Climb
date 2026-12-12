# Spell Climb — Agent Operating Instructions

These instructions apply to every AI coding agent working in this repository. Read this file before editing anything. Also read the nearest scoped `AGENTS.md`, `docs/ANDROID_DEBUG_SIGNING_POLICY.md`, and the task file referenced below.

## 1. Verified project baseline

Audit baseline: default branch `main`, commit `26defc089d1a2e893fcffda6eeab21596e68e041` (2026-12-12).

Spell Climb is currently a **React + TypeScript + Vite web application**, not a native Android Studio project. The app is rendered from `src/main.tsx` into `src/App.tsx`. There is currently no `android/` directory, Android manifest, Gradle build, Gradle wrapper, Java source, or Kotlin source. Do not write a workflow that assumes those files already exist.

The approved Android direction for the task in `tasks/ANDROID_CAPACITOR_BUILD_CI_TASK.md` is to package the existing web app in an Android WebView using **Capacitor**. Preserve the React application and its game implementation; do not rewrite it as a native Kotlin/Java app.

## 2. Project map

- `package.json`: Bun/Node package metadata and scripts. Current useful scripts are `build` (Vite production build) and `lint` (TypeScript no-emit check).
- `bun.lock`: checked-in Bun lockfile. Use Bun and keep this lockfile synchronized whenever dependencies change.
- `vite.config.ts`: React and Tailwind Vite plugins, root alias, and AI Studio HMR controls.
- `index.html`: mobile viewport, app title, web-font links, and Vite entry.
- `src/main.tsx`: React root bootstrap.
- `src/App.tsx`: main game state machine and orchestration (intro, playing, completion, victory), scoring, timer, input, progress, storage, sound and modal coordination.
- `src/types.ts`: shared game, profile, stats, challenge and leaderboard types.
- `src/components/`: onboarding, profile, keyboard, scrambled tiles, mountain progress, leaderboard, achievements, word storage and celebration UI.
- `src/data/words.ts`: mountain camps, word lists and encouragement content.
- `src/data/tacticalDictionary.ts`: recognised tactical-word dictionary and clues.
- `src/data/leaderboard.ts`: country list and seeded/local leaderboard content.
- `src/utils/`: audio, difficulty, streaks, geographic country detection, session history, local word storage and achievements.
- `src/services/firebase.ts`: Firebase Web SDK initialisation and Firestore gamer/profile/stat reads and writes.
- `firebase-applet-config.json`: public-client Firebase configuration used by the web SDK. It is not a substitute for server credentials or Firestore security rules.
- `firebase-blueprint.json` and `firestore.rules`: Firestore schema notes and currently deployed-rule source in the repository.

## 3. Non-negotiable engineering rules

1. **Preserve the product.** Keep the existing game, wording, word lists, scoring, difficulty progression, localStorage keys, Firebase database identifier and UI behaviour intact unless the task explicitly requires a change. Do not simplify or replace the game to make Android packaging easier.
2. **Use Capacitor, not a second app.** The Android project must load the Vite production output from `dist/`. Do not point a release or test build to an AI Studio preview URL, localhost, or a developer's machine.
3. **Respect the actual build system.** Use Bun with the checked-in `bun.lock`; update it after dependency changes. Keep package versions mutually compatible and verify the generated Android Gradle Plugin (AGP), Gradle wrapper and JDK combination from the files actually created.
4. **Keep changes focused and reversible.** Work on a task branch. Do not force-push, rewrite history, merge to `main`, or delete existing app behaviour. Do not overwrite unrelated user changes. Explain any unavoidable migration.
5. **No secrets in source or artifacts.** Never commit service-account JSON, private API keys, passwords, signing keystores, private key material or environment files. Do not print secrets in workflow logs. `.env.example` is a template only.
6. **Debug-only signing.** For this task, produce a debug/test APK using Android's automatically generated debug signing key on a fresh GitHub-hosted runner. Do not create or configure a production/release signing key, upload a keystore, or publish to an app store.
7. **Security findings must remain visible.** The current Firestore rules permit unauthenticated public reads and permissive client writes to gamer records. The phone/name “sign-up” flow stores a phone number and name but does not implement OTP/SMS identity verification or Firebase Authentication. Do not describe this as secure authentication and do not expand its privileges. Treat this as a production blocker requiring a separately designed Firebase Authentication and Firestore-rules remediation before real personal data or a public release.
8. **Clearly label simulated data.** The local leaderboard has hard-coded seed players and the “Live” activity ticker is a rotating in-app array, not evidence of real network activity. Session history starts with hard-coded sample sessions. Do not describe these as verified global/live records or convert them into a real leaderboard without an authenticated backend design.
9. **Privacy by design.** Country detection in `src/utils/geoDetect.ts` calls a third-party IP-geolocation endpoint and stores the selected country locally. Do not add new tracking, permissions or native data collection. Document this existing network behaviour and retain a safe fallback.
10. **Prove the result.** Run the existing TypeScript check and Vite production build, then the Android Gradle build. Add or update meaningful tests for any new build/configuration scripts. Report exact commands and outcomes; do not claim a build passed if it was not run.

## 4. Android target

Follow `tasks/ANDROID_CAPACITOR_BUILD_CI_TASK.md`. Unless the repository owner provides a different application ID, use the explicit provisional Android package ID `com.mrkonnect.spellclimb` and app name `Spell Climb`. Keep the application ID stable after the first distributed build.

The Android app must embed the generated `dist/` assets using Capacitor's local web assets. It must not require an active AI Studio preview session. Check the existing app flows in an Android emulator or device, especially touch input, browser storage, sound, speech synthesis, profile image upload, Firebase connectivity, Android back navigation and small-screen layout.

## 5. Required handoff

Before finishing, update `docs/ANDROID_MOBILE_AUDIT.md` with the final Android architecture and any changed findings. Implement the task acceptance criteria and produce `.github/workflows/android-build.yml`. In the final handoff, list files changed, commands run, APK artifact path/name, signing-certificate SHA-256 fingerprint, known limitations and any security blocker still open.
