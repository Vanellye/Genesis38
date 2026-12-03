# Genesis38 Android Companion

Native Android companion shell for the Genesis38 pet studio.

## Features
- User-initiated floating pet bubble with a draggable overlay.
- Feed, pamper/groom, play, rest, and teach actions.
- Foreground-service notification and explicit Stop control.
- In-app **Check for updates** action. It checks the public GitHub Releases feed and opens the official release page when a newer version is available.
- Versioned APK releases are produced automatically after main-branch pushes when release signing is configured.

## Install and use
Install the APK, launch Genesis38 Companion, grant **Display over other apps**, then tap **Enable floating companion**. Use Stop to end the overlay service.

## Configure secure, upgrade-compatible releases

Android only permits an in-place APK upgrade when the new APK is signed with the same signing certificate as the installed APK. Configure these four GitHub Actions repository secrets before publishing signed releases:

- `GENESIS38_KEYSTORE_BASE64`: base64-encoded persistent Java keystore.
- `GENESIS38_KEYSTORE_PASSWORD`: keystore password.
- `GENESIS38_KEY_ALIAS`: signing key alias.
- `GENESIS38_KEY_PASSWORD`: signing key password.

Create and safeguard the keystore offline; never commit it or paste passwords into source files or chat. Keep the same keystore and credentials for every future release. If the existing prototype APK was installed from the CI debug build, uninstall that prototype once before installing the first consistently signed release. After that one-time transition, subsequent releases signed by the same key can upgrade the installed app in place.

Without signing secrets, CI still builds a debug APK artifact, but deliberately does not publish it as an upgradeable release.

## Platform boundaries
- Minimum Android API 26; target API 34.
- Overlay permission is user-granted and can be revoked at any time.
- Android battery and foreground-service policies may stop the service.
- Companion care currently uses a local fallback; this app does not claim a live CANIS AI runtime.
- No microphone, contacts, location, accessibility service, or broad file permissions are requested.
