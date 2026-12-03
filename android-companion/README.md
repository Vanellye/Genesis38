# Genesis38 Companion Atelier (Android)

Native Android test application using the official Genesis38 roster (38 identities across five groups).

## Companion
- Select any registered character; the floating overlay supports drag, tap, care, play and treat interactions.
- Animal faces are display-only avatar choices; published identity names and groups remain unchanged.
- Display-over-other-apps permission is user-granted and can be revoked; stop the foreground companion from the app.

## Local knowledge and AI
- Import TXT, Markdown, CSV, JSON, XML, HTML and LOG documents using Android's document picker.
- Extracted text is copied into app-private storage under the app sandbox (not a public folder or cloud bucket).
- Offline keyword search operates entirely on the device and lists source filenames with excerpts.
- Configure an OpenAI-compatible local endpoint (e.g. Ollama's local HTTP server) and model name. The app sends only the question and matching excerpts to that configured endpoint. The local model runtime must be reachable from the Android device; use the device/LAN address rather than localhost when the runtime runs on a different computer.
- Cloud AI is intentionally not connected in this build. The cloud button explains the missing secure gateway and sends no content. A future cloud integration must use a server-side credential and an explicit consent boundary.

## Build and privacy
- JDK 17 and Android SDK 35: `gradle --no-daemon :app:assembleDebug`.
- Minimum Android API 26; target API 34.
- No microphone, contacts, location, accessibility or broad storage permissions are requested.
- Debug APK artifacts are for R&D only, not a production-signed app.
