# Setup

Target platform is Android. Windows, macOS and Linux all work for development.

## Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | 22+ | `npm install` |
| Rust | 1.92+ | `rustup`, plus `rustfmt`, `clippy` and the Android targets |
| JDK | 17–21 | Android Gradle requirement |
| Android SDK | platform 37.0, build-tools 37.0.0 | cmdline-tools only, no Studio |
| Android NDK | 27.2.12479018 | required by Tauri/Rust |
| Device/emulator | Android 8.0+ (API 26) | USB debugging on |

## One-time Android setup (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File scripts/install-android-sdk.ps1 -SetUserEnvironment
rustup target add aarch64-linux-android armv7-linux-androideabi x86_64-linux-android i686-linux-android
```

The script downloads the command-line tools, accepts licenses, installs
`platform-tools`, `platforms;android-37.0`, `build-tools;37.0.0` and the NDK, and
(optionally) persists:

```
ANDROID_HOME      = %LOCALAPPDATA%\Android\Sdk
ANDROID_SDK_ROOT  = %LOCALAPPDATA%\Android\Sdk
NDK_HOME          = %LOCALAPPDATA%\Android\Sdk\ndk\27.2.12479018
```

Open a **new** terminal afterwards so the variables are visible, then verify:

```powershell
$env:ANDROID_HOME
$env:NDK_HOME
adb devices
```

On macOS/Linux install the same packages with `sdkmanager` and export the same
variables in your shell profile.

> **Windows host toolchain.** If `rustup` is using `x86_64-pc-windows-gnu`, it
> needs a mingw-w64 `dlltool.exe` on `PATH` (WinLibs or LLVM-MinGW). Either
> install one of those, or install the MSVC Build Tools and run
> `rustup default stable-x86_64-pc-windows-msvc`. Symptom: `error calling
> dlltool 'dlltool.exe': program not found`.

## Run

```powershell
npm install

npm run dev          # browser preview, no Rust needed
npm run tauri dev    # native desktop window (fastest UI iteration with IPC)

npm run android:init # once per clone: generates src-tauri/gen/android
npm run android:dev  # build + install + run on device/emulator
```

`src-tauri/gen/` is generated and git-ignored, so run `android:init` after
cloning on a new machine.

## Build an APK

```powershell
npm run android:build
# output: src-tauri/gen/android/app/build/outputs/apk/universal/release/*.apk
```

Install it:

```powershell
adb install -r src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk
```

Release builds need a keystore. Create one, add the signing config to
`src-tauri/gen/android/app/build.gradle.kts` (generated, so keep the snippet in
your notes), and never commit the keystore or passwords:

```powershell
keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

## Checks

```powershell
npm run build        # once: Tauri embeds dist/ at Rust compile time
npm run rust:fmt
npm run rust:lint
npm run rust:test
```

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `error calling dlltool 'dlltool.exe'` | Windows GNU host toolchain needs mingw-w64. Install WinLibs/LLVM-MinGW and add its `bin` to `PATH`, or switch to `rustup default stable-x86_64-pc-windows-msvc` (needs MSVC Build Tools). |
| `build_script_build.exe` crashes (`STATUS_ACCESS_VIOLATION`) | Make sure WinLibs' `bin` comes **before** any other mingw/LLVM `bin` on `PATH`, so `dlltool.exe` resolves to WinLibs. `.cargo/config.toml` also pins the `gcc` linker. Or use the MSVC toolchain. |
| `ANDROID_HOME not set` | Set the env vars (see above) and open a new terminal. |
| `NDK not configured` | `NDK_HOME` must point at `...\ndk\27.2.12479018`, not `...\ndk`. |
| `Unsupported class file major version` | Use JDK 21 for Gradle. |
| `aapt2` / `build-tools` errors | Install exactly `build-tools;37.0.0` and `platforms;android-37.0`. |
| Gradle download stalls | Run once with network, then retry; Gradle caches in `~/.gradle`. |
| WebView is blank on device | Ensure `npm run build` runs before the APK and that `frontendDist` is `../dist`. |
| `tauri android init` fails on Windows path | Clone into a path without spaces/unicode. |
