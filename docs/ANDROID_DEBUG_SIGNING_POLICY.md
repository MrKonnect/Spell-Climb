# Android Debug APK Signing Policy

**Scope:** Internal/testing APKs produced by GitHub Actions for Spell Climb.  
**Applies to:** `.github/workflows/android-build.yml` and the Android Gradle project.  
**Not a production signing policy.**

## Required signing model

Use the Android Gradle Plugin's ordinary `debug` build type and its standard debug signing configuration.

A fresh GitHub-hosted runner has an ephemeral home directory. When Android Gradle tooling needs a debug signing key and none exists on that runner, it generates a local debug keystore (normally under `~/.android/debug.keystore`). The resulting APK is signed for development/testing, not as a trusted production release identity.

Do not add a custom production/release signing configuration for this task. Do not add GitHub secrets for signing. Do not ask the repository owner to provide a keystore or passwords.

## Mandatory restrictions

- Never commit a `.jks`, `.keystore`, PKCS#12 file, private key, alias password or store password.
- Never cache `~/.android/debug.keystore` or the runner's entire `~/.android` directory.
- Never upload a keystore or key material as a GitHub Actions artifact.
- Never print key passwords, private key bytes, keystore contents or secret environment variables in CI logs.
- Do not configure signing through `VITE_*` environment variables or include a key in the web bundle.
- Do not use this debug signing model for Google Play or production distribution.

## Verification

After `:app:assembleDebug` completes, CI must:
1. Assert `android/app/build/outputs/apk/debug/app-debug.apk` exists and is non-empty.
2. Verify its APK signature with the Android SDK `apksigner verify --print-certs` (or the supported equivalent installed with the build-tools).
3. Log only the public certificate SHA-256 digest and signature verification result.
4. Upload only the APK artifact, not the keystore, Gradle cache or user home directory.

A certificate fingerprint is public certificate metadata, not the private signing key.

## Expected installation consequence

Each fresh ephemeral runner normally generates its own debug keystore. Therefore two workflow runs can sign the same package ID with different certificates. Android may refuse to install a new build over the previous one with an error such as `INSTALL_FAILED_UPDATE_INCOMPATIBLE`.

For this initial milestone, uninstall the previous test APK before installing an APK from another run. This is expected and does not mean the APK is unsigned or corrupted.

If the QA process later requires in-place updates across builds, create a separate, explicitly approved **test-only persistent signing** design using a dedicated test keystore stored in protected GitHub secrets. Do not silently make the current workflow persistent or reuse production credentials.

## Acceptance criteria

- [ ] Gradle `debug` variant builds and verifies successfully.
- [ ] Signing uses only the runner-local generated debug identity.
- [ ] No signing secrets are required.
- [ ] Keystore is not committed, cached or uploaded.
- [ ] CI logs only signature verification and public certificate SHA-256.
- [ ] The artifact is named and documented as a debug/test APK.
- [ ] The handoff explains that each run may require uninstall/reinstall.
