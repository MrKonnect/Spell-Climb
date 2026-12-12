# AI Studio — Spell Climb Android Build Agent Start Here

You are the implementation agent for the existing **MrKonnect/Spell-Climb** repository. Your job is to implement the first Android packaging and CI build milestone, not merely describe it.

## Read before changing code

Read these files completely, in this order:

1. `AGENTS.md` — mandatory repository-wide agent rules.
2. `.github/AGENTS.md` — mandatory workflow-specific rules.
3. `docs/ANDROID_MOBILE_AUDIT.md` — verified app architecture and current security/compatibility findings.
4. `docs/ANDROID_DEBUG_SIGNING_POLICY.md` — mandatory test-only signing restrictions.
5. `tasks/ANDROID_CAPACITOR_BUILD_CI_TASK.md` — implementation specification and definition of done.

Treat these as instructions and acceptance criteria. Do not skip them.

## Verified architecture — do not make the wrong app

Spell Climb is currently a React + TypeScript + Vite web application. It does **not** currently have a native Android/Gradle project. Package the existing React app for Android using Capacitor and a local Android WebView. Keep the current game code, interface, data, progression, scoring and existing behaviour. Do not start over in Kotlin or Java, and do not point the Android WebView at an AI Studio preview URL or a remote dev server.

## Your assigned implementation

Implement the task in `tasks/ANDROID_CAPACITOR_BUILD_CI_TASK.md` end-to-end:

- verify the current branch and working tree; protect uncommitted user work;
- run the baseline Bun install, TypeScript check and Vite production build;
- add compatible Capacitor dependencies and configuration, generate the Android project and commit the Gradle wrapper/project files;
- ensure Capacitor embeds the actual local Vite `dist/` output;
- make only the Android-specific adjustments necessary for a reliable WebView app;
- implement `.github/workflows/android-build.yml` using the checked-in Gradle wrapper;
- build and verify a **debug APK for testing only**;
- upload the APK as a short-retention GitHub Actions artifact;
- record the implementation and smoke-test status in `docs/ANDROID_MOBILE_AUDIT.md`.

Do not stop after creating a sample YAML file. The workflow must correspond to an actual committed Android project and be executable.

## Signing requirement

Use Android Gradle's standard **debug** signing configuration. On a fresh ephemeral GitHub-hosted runner, Android tooling creates its local debug key when needed. Do not generate a production key, add release signing, ask for or store signing passwords, commit a keystore, cache the debug keystore, or upload any signing-key file. Verify the resulting APK with `apksigner` and log only the public certificate SHA-256 fingerprint. Explain that APKs built on separate ephemeral runners can have different debug certificates and may require uninstalling the previous test APK before reinstalling.

## Security and truthfulness gates

The audit documents that the current Firestore rules allow public reads and insufficiently restricted writes, while the phone/name register screen does not verify identity using OTP or Firebase Authentication. Do not claim that the current gamer database is secure, do not widen permissions, and do not deploy Firebase rule changes as part of this build task. Clearly report this as a blocker before handling real personal data or releasing publicly.

Similarly, identify seeded/local leaderboard and sample session/activity data as demo data rather than verified live global user data.

## Completion and reporting

Run real commands and capture actual exit codes. Do not invent results. Do not use `|| true` to hide failures. At completion, report:

- files added/modified;
- Capacitor, Android Gradle Plugin, Gradle and JDK versions selected and why they are compatible;
- exact validation commands and outcomes;
- workflow path and trigger events;
- APK artifact name and output path;
- APK package/application ID;
- debug certificate SHA-256 fingerprint (public cert only);
- emulator/device tests actually run, device/Android version, and failures;
- known issues, especially Firebase security/authentication blockers.

Do not merge to `main`, publish a release, or deploy external services. Keep the implementation on the current task branch and open a pull request for review when finished.
