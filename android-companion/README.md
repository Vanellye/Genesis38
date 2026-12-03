# Genesis38 Android Companion (prototype)

This is a separate, native Android companion shell for the Genesis38 pet studio.

## What it provides
- User-initiated floating pet bubble using Android's overlay permission.
- Draggable bubble that stays above other apps while the foreground service is active.
- Feed, pamper/groom, play, rest, and teach actions in a small overlay panel.
- A persistent foreground-service notification and an explicit Stop control in the launcher activity.
- Minimum Android API 26; target API 34.

## Important boundaries
- The overlay requires the user to grant **Display over other apps** in Android Settings. It cannot silently appear over other apps.
- Android may stop foreground services under battery, policy, or user restrictions. The user can stop it at any time.
- This prototype uses a local fallback care model. It does **not** connect to CANIS Sett Gateway or claim that an AI companion is running.
- The Android overlay is intentionally isolated from the CANIS bridge. The bridge's repeated crash must not take down the launcher or overlay.
- Care values currently live in service memory and reset when the service restarts. The Genesis38 web studio separately persists care state and journal in browser local storage.
- No microphone, contacts, location, accessibility service, or broad file permissions are requested.

## Build
Open this folder as an Android Gradle project, use JDK 17 and Android SDK 35, then run:

```sh
gradle --no-daemon :app:assembleDebug
```

Install the resulting `app/build/outputs/apk/debug/app-debug.apk` on an Android device. Launch Genesis38 Companion, grant overlay permission, then tap Enable floating companion.

## Next integration gate
Add a versioned, timeout-bounded CANIS client behind a separate process/service boundary, with health checks, reconnection backoff, and a local fallback. Do not bind the overlay lifecycle to CANIS process health. Verify on-device process death, permission revocation, orientation changes, and Android battery-management behavior before calling the overlay production-ready.
