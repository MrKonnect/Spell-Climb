# Spell Climb — Android Readiness and Source Audit

**Audit date:** 2026-12-12  
**Audited branch:** `main`  
**Audited commit:** `26defc089d1a2e893fcffda6eeab21596e68e041`

This document records the repository facts inspected before the Capacitor/Android CI task. Re-run and update the audit if the base commit changes materially.

## 1. Executive findings

- The repository is a **React 19 + TypeScript + Vite web app**. It is not currently an Android application project.
- There is no Android manifest, `android/` directory, Gradle project, Gradle wrapper or Java/Kotlin source at the audited commit.
- The correct least-disruptive Android approach is to add Capacitor and embed the Vite production output. The current React UI and game logic should remain the single source of product behaviour.
- The package scripts provide `bun run build` and `bun run lint` (TypeScript `tsc --noEmit`). A `bun.lock` is checked in. No test runner or test script was present in `package.json`.
- A production distribution is **not security-ready** until Firestore access rules and the gamer identity/authentication model are corrected.

## 2. Repository architecture inspected

| Area | Files | Responsibility |
|---|---|---|
| Web bootstrap | `index.html`, `src/main.tsx`, `vite.config.ts`, `src/index.css` | HTML shell, React root, Vite/Tailwind build |
| App coordinator | `src/App.tsx` | Game lifecycle, scoring, timer, input handling, local progress, modals, sound and Firebase sync |
| Domain types | `src/types.ts` | Game, stage, profile, leaderboard, stats and achievement types |
| Game content | `src/data/words.ts`, `src/data/tacticalDictionary.ts` | Mountain camps, challenge words, definitions and tactical-word lookup |
| Country/leaderboard data | `src/data/leaderboard.ts` | Country options, seeded entries, local leaderboard storage |
| Primary screens | `src/components/StartScreen.tsx`, `TopHeader.tsx`, `MountainClimbVisual.tsx` | Onboarding, game controls and progress display |
| Gameplay controls | `LetterSlots.tsx`, `ScrambledTiles.tsx`, `OnscreenKeyboard.tsx`, `DifficultyBadge.tsx` | Touch/keyboard spelling interaction and difficulty |
| Player and feedback UI | `ClimberAvatar.tsx`, `ProfileAvatar.tsx`, `ProfileModal.tsx`, `GamerAuthModal.tsx`, `EncouragementOverlay.tsx`, `VictoryModal.tsx`, `DailyStreakModal.tsx` | Profile, gamer record form, avatar, rewards and transitions |
| Progress UI | `LeaderboardModal.tsx`, `ProgressOverTimeChart.tsx`, `StarShowcaseModal.tsx`, `SetAsideStorageModal.tsx` | Local leaderboard, progress chart, achievements and saved words |
| Browser utilities | `src/utils/audio.ts`, `difficulty.ts`, `dailyStreak.ts`, `geoDetect.ts`, `sessionTracker.ts`, `setAsideStorage.ts`, `stars.ts` | Web Audio, speech, challenge rules and local persistence |
| Cloud service | `src/services/firebase.ts`, `firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules` | Firebase Web SDK and Firestore gamer/profile/stat records |

## 3. Existing runtime and build facts

- `package.json` uses React/React DOM 19, Vite 6, TypeScript 5.8, Tailwind CSS 4, Motion, Lucide, Recharts, Firebase and canvas-confetti.
- The `build` script is `vite build`; Vite's production output directory is the default `dist/`.
- The `lint` script is `tsc --noEmit`; it is a type-check, not a lint-rule engine.
- The repository uses Bun's `bun.lock`; use Bun to maintain deterministic dependency resolution.
- `index.html` includes a Google Fonts stylesheet link. The game also calls a public IP-geolocation endpoint in `src/utils/geoDetect.ts`, with timezone and Nigeria fallbacks.
- `src/utils/audio.ts` uses browser Web Audio and `speechSynthesis`; Android WebView/device support must be tested on-device. The Tagalog voice available depends on installed Android voices.
- Profile photos are read as data URLs and saved with profile settings in localStorage. Validate storage behaviour and size constraints on Android.
- Game settings, daily streak, saved tactical words, stars, leaderboard entries and session history use browser localStorage. Preserve existing keys during Capacitor packaging so the WebView retains app-local data.
- The Firebase configuration is a client/web configuration. Any API key in a Firebase Web config is visible to clients by design; security must be enforced by Authentication, Firestore rules and backend controls, not by hiding a web API key.

## 4. Important security and product-integrity findings

### Critical: Firestore rules are permissive

The checked-in `firestore.rules` currently permits:
- public reads of `/users/{userId}` and `/stats/{userId}`;
- client writes when submitted data contains a string `phoneNumber` and, for users, a string `name`.

Those rules do not verify that the caller owns the record. Phone numbers, names and progress records may be exposed or overwritten by unauthenticated clients. The Android packaging task must not widen this access. A Firebase Authentication identity model and UID-bound Firestore security rules must be designed and deployed before storing real personal data or distributing a public app. Rule changes must be tested with the Firebase Emulator Suite or an equivalent security test before deployment.

### Critical: phone/name form is not identity verification

`src/components/GamerAuthModal.tsx` offers register and lookup by phone number/name. `src/services/firebase.ts` writes documents using a normalised phone number as the document ID. The inspected flow does not perform OTP/SMS verification or Firebase Authentication. Do not label the screen as verified sign-in or treat a typed phone number as proof of ownership.

### High: leaderboard and session data are seeded/local

`src/data/leaderboard.ts` contains fixed sample climbers/records; `LeaderboardModal.tsx` includes a fixed rotating activity list and simulates weekly/today score changes locally. `src/utils/sessionTracker.ts` provides default sample sessions when local history is empty. The displayed “Live” activity and seeded entries are not fetched from a verified real-time global leaderboard. Make demo content clearly identifiable before presenting it as real user activity.

### High: country lookup makes a third-party request

`src/utils/geoDetect.ts` calls `https://ipapi.co/json/` after local/timezone checks and caches the result. Preserve the fallback and do not add additional tracking. Document this behaviour in the app's privacy information before public distribution.

## 5. Android compatibility review

The existing UI is a mobile-responsive web app, so Capacitor is appropriate for an initial Android build. Validate, rather than assume, all of the following in Android WebView:

- scrambled-tile taps, on-screen keyboard and physical keyboard behaviour;
- modal scroll, safe-area insets, portrait orientation and small displays;
- localStorage persistence across app restarts and app upgrades;
- Web Audio start/resume and mute lifecycle;
- speech synthesis on devices without a Tagalog voice;
- file input / profile image upload and large data URL handling;
- Firestore network connectivity, offline failure handling and country lookup fallback;
- Android hardware back button behaviour for modals and game navigation;
- loading with no network connection after the local web assets have been packaged.

No extra Android runtime permissions should be requested unless a concrete feature needs them. The current `metadata.json` declares no requested permissions.

## 6. Scope of the first Android milestone

The first milestone is intentionally a **debug/testing APK**, not a store release:

1. Add Capacitor dependencies and configuration.
2. Generate and commit a reproducible Android Studio project and Gradle wrapper.
3. Build the Vite app into `dist/` and synchronise the assets into Android.
4. Add a GitHub Actions workflow to run the web checks and `:app:assembleDebug`.
5. Upload the debug APK as a short-lived GitHub Actions artifact.
6. Verify its package ID, APK signature and SHA-256 certificate fingerprint.
7. Record emulator/device smoke-test results.

Use a fresh runner's automatically generated Android debug signing key. Never commit or upload a keystore. A per-run debug certificate means a new APK may not install as an in-place update over a build signed with a different run's certificate; uninstall the previous test APK before installing the next one.

## 7. Not verified by this static source review

This audit does not claim that the current web build succeeds, that Firebase is correctly provisioned, or that the app has passed Android emulator/device tests. Those must be established by running the commands and tests in the implementation task. This document is a repository/source inspection, not a penetration test or legal privacy assessment.


## 8. Additional configuration consistency finding

- `metadata.json` declares a server-side Gemini capability, and `.env.example` documents `GEMINI_API_KEY` and `APP_URL`.
- The complete tracked Git tree at the audited commit contains no `server.js`, server source directory or backend route. Repository code search did not find `GEMINI_API_KEY`, `@google/genai` imports, Express server startup or a server request handler in the app source.
- `package.json` does include `@google/genai`, `express`, `dotenv` and server-related types, but their current use is not demonstrated in the tracked runtime source.
- Do not invent a Gemini feature, start a backend server or move a Gemini API key into the Android client as part of packaging. AI Studio must check whether a backend is intentionally omitted/generated by the hosting environment. Any actual Gemini call must remain server-side with secrets outside the APK; never put `GEMINI_API_KEY` into Vite `VITE_*` variables or a bundled client asset.
