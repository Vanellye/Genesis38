# Genesis38 Companion

Native Android companion shell based on the published Genesis38 registry (38 characters, five groups).

## Companion interaction
- Select any published companion from the launcher roster.
- Animal emoji are display avatars only; the published names and group identities remain unchanged.
- Drag the floating companion across the screen. Tap it to open its companion panel.
- Feed, groom, play, rest, teach, and treat controls update local care meters.
- Grant **Display over other apps** to show the floating companion. Stop the service from the launcher at any time.

## Local file inbox
- Use **Add files to local AI inbox** or the shortcut in the floating panel.
- Android's document picker accepts one or multiple files.
- The app records user-granted content URI references and shows the selected file names. It does not read file contents into a model or upload them in this build.
- A local inference adapter remains a separate integration gate and must bind only to an explicitly configured on-device runtime. Cloud/network execution stays disabled unless separately authorized.

## Build and privacy
Use JDK 17 and Android SDK 35: `gradle --no-daemon :app:assembleDebug`. Minimum Android API 26; target API 34. The app requests no microphone, contacts, location, accessibility or broad file-storage permissions.
