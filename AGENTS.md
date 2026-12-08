# AGENTS.md

Instructions for AI agents (opencode and friends) and humans working in this
repo. Read this before changing code.

## What this project is

A Tauri 2 Android app: Rust for logic, a React/TS WebView for UI. The goal is a
lighter, ad-free Instagram client with a liquid-glass interface. It is not a
wrapper around the Instagram website and it does not ship private API endpoints.

## Commands

| Task | Command |
| --- | --- |
| Browser preview | `npm run dev` |
| Native desktop preview | `npm run tauri dev` |
| Typecheck + web build | `npm run build` |
| Rust format | `npm run rust:fmt` |
| Rust lint (CI gate) | `npm run rust:lint` |
| Rust tests | `npm run rust:test` |
| Android init (once) | `npm run android:init` |
| Android dev | `npm run android:dev` |
| Android APK | `npm run android:build` |

CI requires `cargo fmt --all --check`, clean clippy with `-D warnings`, passing
tests, and a successful `npm run build`. Run them before proposing a PR.

## Architecture rules

1. **Business logic goes in `crates/ig-core`, not `src-tauri`.**
   `src-tauri/src/lib.rs` is a thin command surface. If it parses, matches,
   downloads, filters or caches, it belongs in `ig-core`.
2. **`ig-core` must not depend on Tauri or the web UI.** It should stay usable
   from a CLI or a background worker.
3. **Keep Rust and TS types in sync.** `crates/ig-core/src/models.rs` and
   `src/lib/types.ts` are mirrors; changing one without the other is a bug.
   Fields serialize as camelCase.
4. **No network calls from the UI thread or from React.** Network work belongs
   behind a Tauri command or a background task; the UI receives typed data.
5. **Never commit secrets.** No session cookies, tokens, `.env`, keystores, or
   scraped user content. Session material, once implemented, stays in the OS
   keystore.
6. **The UI must stay usable without the native shell.** `npm run dev` has no
   Tauri IPC; bridge functions in `src/lib/tauri.ts` need a local fallback.
7. **Do not add a UI framework or icon package** without discussing it. CSS and
   inline SVG are intentional: they keep the WebView bundle small.

## Performance rules (non-negotiable)

Budgets live in `docs/PERFORMANCE.md`. In short:

- Backdrop blur radius ≤ 18px, and never animate the radius.
- No `filter: blur()` on large elements; use radial gradients for the aurora.
- Feed lists must be virtualized or capped before real data lands.
- Any new dependency that adds more than ~50 KB gzipped to the web bundle needs
  a justification in the PR.
- Test on a mid-range Android device or emulator profile, not only desktop.

## Style

- TypeScript: strict, no `any`, no unused locals. Prefer small components.
- Rust: `cargo fmt`, clippy clean, `Result` over panics, `thiserror` errors.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `perf:`, `chore:`).
- Keep user-facing strings plain and honest: don't claim a feature saves to the
  gallery until it does.

## Don't

- Don't implement credential scraping or bypass TLS pinning / signature checks.
- Don't add endpoint URLs for Instagram's private API in this repo.
- Don't log request bodies, cookies, or auth headers.
- Don't force-push `main`; it is protected.
