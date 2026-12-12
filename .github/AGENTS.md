# GitHub Actions Agent Instructions

These rules apply to files under `.github/`, including workflows, action configuration and templates. They supplement the repository-root `/AGENTS.md` and `docs/ANDROID_DEBUG_SIGNING_POLICY.md`.

## Workflow objective

Implement the task in `tasks/ANDROID_CAPACITOR_BUILD_CI_TASK.md` as `.github/workflows/android-build.yml`. The workflow must build the existing Vite application and package its production assets into the committed Capacitor Android project, then build and publish a downloadable **debug APK artifact only**.

## Workflow design

- Trigger on pushes to `main`, pull requests targeting `main`, and manual `workflow_dispatch`. Do not trigger a store release or publish to Google Play.
- Use a GitHub-hosted Ubuntu runner and the checked-in Gradle wrapper.
- Use Bun with frozen lockfile installation (`bun install --frozen-lockfile`); do not mutate the dependency lockfile during CI.
- Run the repository's existing `bun run lint` and `bun run build` checks.
- Run `bunx cap sync android` after the web build so the APK embeds the current `dist/` assets.
- Set up a JDK compatible with the AGP version in the committed Android project. Inspect the actual generated project before selecting the JDK; do not guess a version from memory.
- Install/verify the Android SDK components required by the project's `compileSdk` and Android Gradle Plugin.
- Run `./gradlew --no-daemon :app:assembleDebug` from `android/`. Use `./gradlew`, never a globally installed Gradle.
- Upload `android/app/build/outputs/apk/debug/app-debug.apk` using the supported artifact upload action. Use a clear run-specific artifact name and a short retention period suitable for test builds.
- Verify the APK exists, is non-empty and is signed. Use Android SDK `apksigner verify --print-certs` (or the equivalent tool available in the installed build-tools) and print only the public certificate fingerprint.

## Permissions and safety

- Apply least privilege: `contents: read` at workflow/job level. Do not grant repository write, package write, deployment, ID-token or pull-request write permissions unless a separately approved feature requires them.
- The workflow must work for pull requests from forks. It must not require repository secrets.
- Never create, export, cache, upload or print a keystore, private key, store password, key password or service-account credential.
- Use the Android Gradle `debug` signing configuration. On a fresh GitHub-hosted runner the debug keystore is generated locally by Android tooling when needed. Do not cache the runner's `~/.android/debug.keystore` or include it in an artifact.
- Do not add a custom release signing configuration or use production signing secrets.
- Do not deploy, publish, tag a release, modify Firebase rules or write to external services.
- Avoid `pull_request_target`, untrusted expressions in shell commands, `|| true` masking of failures, broad token permissions and logging environment variables.

## Reliability

- Add a concurrency group per workflow/ref and cancel superseded runs where appropriate.
- Use explicit working directories and fail-fast shell settings.
- Keep action versions pinned to supported major tags and keep the workflow readable.
- Prefer Gradle's supported setup/cache action for dependency caching. Never cache the debug keystore, `~/.android` user credentials or generated APK as a build input.
- Ensure the uploaded APK is the actual output of the just-completed build, not a stale file.
- If a command fails, fail the job and expose a useful error; do not silently skip a missing Android project or missing APK.
- Do not claim that emulator tests ran unless the workflow actually boots an emulator and executes them.

## Completion report

State the workflow triggers, build steps, artifact name/path, runner JDK/SDK choices (and why they match the generated project), verification result, and any task/security issues not resolved. The workflow's success must be determined by real command exit codes.
