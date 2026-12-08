# Instagram Rip

A small, fast, ad-free Instagram client for **Android**, written in Rust with a
liquid-glass interface.

> Independent project. Not affiliated with, endorsed by, or supported by
> Instagram or Meta. See [Legal & account safety](#legal--account-safety).

## What it does

| Feature | Status | Where it lives |
| --- | --- | --- |
| Ad + tracker blocking | ✅ URL rules and sponsored-post filtering | `crates/ig-core/src/adblock.rs` |
| Watermark-free download resolution | ✅ picks the best clean rendition | `crates/ig-core/src/download.rs` |
| Saving downloads to the gallery | ⏳ needs the Android media store bridge | `docs/ROADMAP.md` |
| Story preview (without marking seen) | ✅ preview UI + read-receipt policy | `src/screens/Feed.tsx` |
| Message preview in the inbox | ✅ toggleable | `src/screens/Messages.tsx` |
| Comment copying | ✅ copy one or copy all | `src/screens/Feed.tsx` |
| Liquid glass UI | ✅ blur + specular glass, GPU budgeted | `src/styles.css` |
| Real Instagram session/feed | ⏳ private transport not built | `crates/ig-core/src/client.rs` |

The UI currently runs on mock data (`src/lib/mock.ts`) so every screen and
feature is clickable before the private API transport exists.

## Stack

- **Shell:** [Tauri 2](https://tauri.app) — Rust core, Android WebView UI.
- **UI:** React 19 + TypeScript + hand-written CSS (no UI framework, no icon package).
- **Core:** `crates/ig-core` — platform-independent models, adblock rules, download resolution.
- **Target:** Android only (min SDK 26). Desktop is just a development preview.

Why this stack, and what it costs in memory and frame time:
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md).

## Quick start

```powershell
npm install
npm run dev          # browser preview at http://localhost:1420
```

Native desktop preview:

```powershell
npm run tauri dev
```

Android (one-time SDK setup first — see [`docs/SETUP.md`](docs/SETUP.md)):

```powershell
npm run android:init
npm run android:dev            # build + run on a connected device/emulator
npm run android:build          # release APK
```

## Repo layout

```
crates/ig-core/        Rust domain logic: models, adblock, downloads, HTTP client
src-tauri/             Tauri shell: commands, capabilities, Android config
src/                   React UI
  components/          glass primitives, icons, tab bar
  screens/             Feed, Messages, Profile, Settings
  lib/                 types, mock data, state store, Tauri bridge
docs/                  architecture, performance budgets, setup, roadmap
scripts/               one-time toolchain installers
```

## Working together

`main` is protected: work on a branch and open a pull request.

```powershell
git switch -c feat/message-search
# ...edit...
git commit -m "feat(messages): filter threads by name"
git push -u origin feat/message-search
```

CI runs `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test`, and the
production web build on every pull request. See [`CONTRIBUTING.md`](CONTRIBUTING.md)
and [`AGENTS.md`](AGENTS.md) (also loaded by opencode automatically).

## Legal & account safety

Instagram's terms prohibit third-party clients and scraping. This repository is
an engineering sandbox; it ships **no** credentials, tokens, or private API
endpoints. If you connect a real account, use an account you are willing to
lose, keep session cookies on-device only, and follow the laws where you live.
Do not upload session data, `.env` files, or scraped personal content.
