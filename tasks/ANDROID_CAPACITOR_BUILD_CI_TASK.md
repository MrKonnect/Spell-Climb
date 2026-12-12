# Implementation Task: Capacitor Android Packaging + GitHub Actions Debug Build

**Repository:** `MrKonnect/Spell-Climb`  
**Base branch:** `main`  
**Task owner:** AI Studio coding agent  
**Primary instructions:** `/AGENTS.md` and `/.github/AGENTS.md`  
**Source audit:** `docs/ANDROID_MOBILE_AUDIT.md`

## Objective

Turn the existing Spell Climb React/Vite app into an installable Android test application without rewriting the app, then create a reliable GitHub Actions workflow at:

```text
.github/workflows/android-build.yml
```

The workflow must build the web app, package its local assets through Capacitor, create a debug APK, verify its test signature, and publish the APK as a downloadable workflow artifact.

**This milestone is for local/internal testing only.** Do not create a production/release signing setup, publish to Google Play, deploy Firebase changes, or treat the current Firestore data model as safe for real personal information.

## Phase 0 — Reconfirm repository state

1. Read root `AGENTS.md`, `.github/AGENTS.md` and `docs/ANDROID_MOBILE_AUDIT.md`.
2. Inspect `git status`, current branch and latest commit. Do not discard uncommitted user work.
3. Confirm there is still no Android/Gradle project. If one has been added since the audit, inspect and reuse it instead of generating a duplicate.
4. Confirm `bun.lock` matches `package.json`.
5. Run and record baseline:
   - `bun install --frozen-lockfile`
   - `bun run lint`
   - `bun run build`
6. Diagnose any baseline failure precisely. Do not silence TypeScript errors, weaken checks or use `|| true`. Only make source fixes that are necessary and directly related; document unrelated pre-existing failures separately.

## Phase 1 — Add Capacitor to the existing app

Use a compatible, mutually supported stable Capacitor version for `@capacitor/core`, `@capacitor/cli` and `@capacitor/android`. Keep the versions on the same Capacitor major. Check the official Capacitor setup and Android documentation for the chosen version; do not copy obsolete setup instructions without validation.

1. Add Capacitor packages using Bun and update `bun.lock`.
2. Add `capacitor.config.ts` with:
   - app name: `Spell Climb`;
   - app ID: `com.mrkonnect.spellclimb` (provisional; use a different owner-specified ID if one is supplied);
   - `webDir: "dist"`;
   - no remote `server.url`;
   - no cleartext HTTP setting unless a separately justified development-only need exists.
3. Add convenient scripts in `package.json` if useful, such as:
   - `android:sync`: build the web app and run Capacitor sync;
   - `android:open`: open the Android project in Android Studio.
   Make sure the scripts work when invoked from the repository root under Bun.
4. Generate the Android platform with Capacitor, then commit the complete `android/` project including its Gradle wrapper and wrapper properties. Keep generated dependencies/caches and local IDE state out of Git.
5. Ensure the generated Android project's application ID matches the Capacitor config and final APK.
6. Do not install native plugins unless a feature demonstrably requires one. The current app primarily uses standard browser APIs, Firebase Web SDK and React UI.

## Phase 2 — Android-specific compatibility and behaviour

Preserve the React app and ensure the Android wrapper loads local bundled assets. Do not use an AI Studio preview URL, remote Vite server, Cloud Run URL or developer localhost as the production/test WebView origin.

Review and address only necessary wrapper-level issues:

- Configure an appropriate app label and launcher icon using existing approved assets where available. Do not invent or replace the visual brand.
- Use portrait orientation only if the existing design and product requirements justify it; otherwise retain normal Android orientation behaviour.
- Set status/navigation bar handling and WebView safe-area behaviour so the existing responsive layout is not obscured.
- Handle Android hardware back navigation sensibly: close the topmost open modal/sheet first, then navigate/confirm exit rather than unexpectedly terminating active gameplay. Use the Capacitor App plugin only if required and add it at a version compatible with the selected Capacitor major.
- Ensure the app launches from local `dist/` assets when offline. Network-dependent Firebase and IP-geolocation features should fail gracefully.
- Preserve existing localStorage keys and browser storage. Do not clear game data during normal startup or upgrade.
- Test profile image file selection. Do not add camera/storage permissions for a normal system file-picker flow unless required by the chosen Android implementation.
- Test sound effects and ambient sound after a user gesture; handle AudioContext suspension gracefully.
- Test speech synthesis. Android voice availability varies by device; lack of a Tagalog voice must not crash the app or block gameplay.
- Check Firebase connectivity only after the app loads; offline or denied access should show a useful state rather than a blank screen.

Do not implement Google Play billing, ads, push notifications, camera, contacts, background location or unrelated features in this task.

## Phase 3 — Create the GitHub Actions workflow

Create `.github/workflows/android-build.yml`. Follow `.github/AGENTS.md`.

### Required triggers

- `push` to `main`;
- `pull_request` targeting `main`;
- `workflow_dispatch` for manual test builds.

### Required job sequence

1. Checkout repository.
2. Set up Bun and use `bun install --frozen-lockfile`.
3. Set up a JDK version compatible with the actual AGP and Gradle versions generated in `android/`.
4. Set up Android SDK and required platform/build-tools components that match `compileSdk`.
5. Run `bun run lint`.
6. Run `bun run build`.
7. Run `bunx cap sync android`.
8. From `android/`, run `./gradlew --no-daemon :app:assembleDebug`.
9. Assert the expected APK exists and is non-empty:
   `android/app/build/outputs/apk/debug/app-debug.apk`.
10. Verify the APK signature using Android SDK `apksigner`; print only the public signing-certificate SHA-256 fingerprint.
11. Upload the APK as a GitHub Actions artifact (for example, `spell-climb-android-debug` plus a run/commit identifier), with a short retention such as 7 days.

Use supported, stable major versions of GitHub Actions. Use least-privilege workflow permissions (`contents: read` is sufficient). Add a concurrency group to cancel superseded runs. Fail the job on any missing file or failed command.

Do not add a deployment or release step. Do not build an unsigned APK and then mislabel it signed. Do not upload Gradle caches, local project state or signing-key files as artifacts.

## Phase 4 — Temporary debug signing model

Follow `docs/ANDROID_DEBUG_SIGNING_POLICY.md` as a mandatory signing policy for every CI and Gradle change.

Use Android's normal Gradle **debug** build type. The Android Gradle Plugin automatically generates a local debug keystore when needed. GitHub-hosted runners are ephemeral, so the debug key created for a job is temporary to that runner.

To reinforce the one-run test boundary:
- Do not cache `~/.android/debug.keystore` or the whole `~/.android` directory.
- Do not commit the debug keystore.
- Do not upload the keystore.
- Do not add GitHub secrets for signing.
- Do not create a release signing configuration.
- Do not log passwords or private-key material.

Verify the resulting certificate with `apksigner verify --print-certs` and record the SHA-256 digest in the workflow log. This is a **debug certificate**, not a production-trusted identity.

Because separate hosted runs generate separate debug keys, Android can reject an update over a previously installed APK signed with a different key (commonly `INSTALL_FAILED_UPDATE_INCOMPATIBLE`). Uninstall the previous test copy before installing a newly signed run's APK. If a stable upgrade path is later needed for a continuing QA track, create a separate approved test-keystore process using protected GitHub secrets; that is explicitly outside this task.

## Phase 5 — Validation and QA

### Automated validation

- `bun install --frozen-lockfile`
- `bun run lint`
- `bun run build`
- `bunx cap sync android`
- `cd android && ./gradlew --no-daemon :app:assembleDebug`
- verify APK file, package ID and signature;
- confirm workflow succeeds from a clean runner and uploaded artifact can be downloaded.

Do not state that device tests passed based only on a successful Gradle build.

### Manual/emulator smoke test

Install the APK on a real Android device or emulator and record device/Android version and result for:

1. cold launch to Spell Climb start screen;
2. profile fields, mascot and difficulty selection;
3. start game, select tiles, use on-screen keyboard, backspace, clear and shuffle;
4. correct and incorrect word handling, hints, tactical word banking and level progression;
5. timed mode and timer transitions;
6. settings, profile, daily streak, storage, stars, leaderboard, chart and victory overlays;
7. sound effects, ambient audio and speech toggle;
8. profile image file selection;
9. app background/foreground and process restart with local progress retained;
10. hardware back handling and offline startup;
11. small-screen rendering and no clipped controls.

Test Firebase-dependent flows separately and only against a safe test Firebase environment. Do not use real personal records as test fixtures.

## Phase 6 — Security gates and non-goals

The source audit records critical pre-existing Firebase issues: public unauthenticated reads and permissive writes for `users` and `stats`, plus a phone/name form that does not verify phone ownership. Do not claim that the new APK makes these flows safe. Do not broaden Firestore access or deploy rule changes as part of a packaging task.

Before any public release or collection of real personal data, create and execute a separate security task that:
- defines a genuine Firebase Authentication identity flow (phone OTP only if actually implemented and configured);
- binds Firestore documents to the authenticated UID;
- denies unauthorised reads/writes in Firestore rules;
- tests access with Firebase Emulator Suite/security tests;
- removes or clearly labels seeded leaderboard and sample session data;
- adds clear privacy disclosures for country detection and data handling.

Out of scope here: Play Store/App Bundle release, production signing, publishing, Firebase rule deployment, backend leaderboard redesign, changing the game rules, or rewriting the React application in Kotlin.

## Definition of done

- [ ] Capacitor config exists and points to the local `dist/` output.
- [ ] Android Studio project and Gradle wrapper are committed.
- [ ] Android app ID matches the configured ID.
- [ ] Existing web app is preserved and builds successfully.
- [ ] `.github/workflows/android-build.yml` runs for push, pull request and manual dispatch.
- [ ] CI runs type-check, Vite build, Capacitor sync and Gradle debug APK build.
- [ ] APK signature verifies; only the public certificate fingerprint is logged.
- [ ] APK is uploaded as a short-lived workflow artifact.
- [ ] No keystore/private key/secrets are committed, cached or uploaded.
- [ ] Emulator/device smoke-test results and known limitations are documented.
- [ ] Firestore/auth findings are recorded as unresolved release blockers, not hidden.
- [ ] `docs/ANDROID_MOBILE_AUDIT.md` reflects the completed implementation.
