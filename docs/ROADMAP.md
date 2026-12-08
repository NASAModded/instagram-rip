# Roadmap

Ordered by dependency, not by excitement. Check items off in PRs.

## M0 — Scaffold (done)

- [x] Tauri 2 + React/TS + Android toolchain
- [x] `ig-core` workspace split with models, adblock, download selection
- [x] Liquid-glass design system with an off switch
- [x] Mock-data UI for feed, stories, messages, profile, settings
- [x] Typed Tauri commands (`app_info`, `adblock_reason`, `download_source`)
- [x] CI: fmt, clippy, tests, web build
- [x] opencode config + AGENTS.md

## M1 — Session and transport

- [ ] Login flow (WebView cookie capture or credential flow — decide first)
- [ ] Cookie storage in the Android keystore, never in JS
- [ ] `Transport` trait + pagination in `ig-core`
- [ ] Error surfaces: offline, logged out, rate limited
- [ ] Decide and document the ToS/account risk posture

## M2 — Real feed

- [ ] Map feed JSON into `models::Post`/`Media` (fixtures from your own account)
- [ ] Sponsored-post filtering on real payloads
- [ ] Virtualized list, image sizing to viewport, memory ceiling test
- [ ] Pull to refresh + cursor pagination

## M3 — Downloads that actually save

- [ ] Android media-store bridge (`MediaStore` insert) in Rust
- [ ] Progress + cancel in the Rust worker, UI toast/progress
- [ ] Deterministic filenames (`download::suggested_filename`) + dedupe
- [ ] Verify watermark-free selection against recorded samples

## M4 — Messages and stories

- [ ] Thread list, thread view, send
- [ ] Preview without read receipts (verify no "seen" call)
- [ ] Story viewer with progress and no view reporting
- [ ] Notification preview (optional plugin)

## M5 — Polish and release

- [ ] Icon and splash (replace scaffold icons)
- [ ] Signed APK + versioning (`versionCode` per release)
- [ ] Crash/log hygiene: no secrets, opt-in diagnostics
- [ ] Device matrix pass (API 26, 33, 35) against performance budgets
- [ ] README screenshots and a short demo GIF

## Known risks

- **Private API churn.** Endpoints change; keep parsing in one module with
  fixtures so breakage is a one-file fix.
- **Blur cost on low-end GPUs.** Mitigation: glass off switch, radius cap, small
  blur surfaces. Measure before increasing.
- **Legal.** Third-party clients violate Instagram's terms. Keep the repo free of
  credentials and private endpoints; document the risk in the README.
