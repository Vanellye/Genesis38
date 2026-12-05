# Termux and Android device setup notes

## What the screenshot establishes

- Termux is running on Android/aarch64.
- `$PREFIX` is `/data/data/com.termux/files/usr`.
- `aapt` and `aapt2` are installed.
- The only `android.jar` found by the shown search is `$PREFIX/share/aapt/android.jar`. This is the AAPT tool's framework stub, not a complete Android SDK platform installation.
- `pip install qnexus pytket` fails because the available qnexus releases require Python >=3.10 and <3.13, and pip reports no compatible pytket distribution for this environment.

## Do not keep retrying the same Termux install

The Quantinuum Nexus bridge is an optional provider integration, not a requirement for the browser Quantum Lab or the independent Android APK. Do not try to force-install x86_64/Linux wheels on Android, and do not treat `aapt`'s bundled `android.jar` as a full SDK.

Check the local runtime with:

    python --version
    python -c 'import sys,platform; print(sys.version); print(platform.platform(), platform.machine())'
    echo "$PREFIX"
    command -v java || true
    command -v gradle || true
    command -v sdkmanager || true

## Supported work paths

### 1. Use the hosted Quantum Lab without Nexus

Open the hosted Genesis38 preview and use **Run local simulation**. This runs the browser's classical statevector simulator. It needs no Python packages, Android SDK, Nexus login, or hardware access.

### 2. Build and test the APK independently

Keep the native Android project and its Gradle/SDK toolchain independent of the hosted site. The reliable release build path is the repository's Android CI runner with a supported Android SDK and JDK. AAPT alone does not provide the platform build tools, platform API jar, build-tools, Gradle plugin, or emulator.

For Termux, only use a deliberately maintained Android/Termux build toolchain that documents compatibility with the exact Android API level and Gradle/AGP versions in the APK project. Do not point `ANDROID_HOME` or `ANDROID_SDK_ROOT` at `$PREFIX/share/aapt`.

### 3. Optional Quantinuum Nexus provider bridge

Run the bridge on a supported Linux, macOS, or Windows Python environment, not directly in this Android Termux environment unless Quantinuum publishes compatible Android/aarch64 wheels and the dependency set is verified there.

Use Python 3.11 or 3.12 in a fresh virtual environment on that host:

    python3.12 -m venv .venv
    . .venv/bin/activate
    python -m pip install --upgrade pip
    python -m pip install qnexus pytket
    GENESIS38_NEXUS_DEVICE=H2-1LE GENESIS38_BACKEND_CLASS=emulator python quantum_bridge.py

The device name above is only an example; use a device actually available to the user's Nexus account. Keep the bridge bound to loopback and hardware disabled. Nexus credentials must be entered only through the supported provider login flow, never pasted into chat or committed to source control.

## Release gates

- Browser local simulation: independent of provider dependencies.
- Android APK: build and test on its own native CI toolchain; do not bundle the Nexus Python bridge into the APK.
- Nexus emulator: separate supported host environment and provider login.
- Nexus hardware: separately configured, explicit per-job approval only; no hardware job is submitted by this setup note.

A failed optional Nexus dependency install on Termux does not block browser simulation, the hosted companion page, or the independent Android APK release.
