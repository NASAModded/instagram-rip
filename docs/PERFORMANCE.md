# Performance

The point of this app is to be *lighter and smoother than Instagram*. Treat these
numbers as requirements, not aspirations.

## Budgets

| Metric | Budget | How to check |
| --- | --- | --- |
| APK size | ≤ 25 MB | file size of `app-universal-release.apk` |
| RSS after 5 min of scrolling | ≤ 150 MB | `adb shell dumpsys meminfo <pkg>` |
| Cold start to first paint | ≤ 1.5 s | `adb shell am start -W` |
| Feed scroll | 60 fps, no frame > 24 ms | `adb shell dumpsys gfxinfo <pkg>` |
| JS bundle (gzip) | ≤ 120 KB | `vite build` output |
| Backdrop blur radius | ≤ 18 px on animated surfaces | code review |

## Where the frames go

1. **Backdrop blur is the expensive part.** Each blurred surface forces the
   compositor to sample a region of the layer behind it. Rules:
   - Radius stays at the CSS variable `--glass-blur` (18px). Never animate it.
   - Blur small surfaces (bars, chips, sheets). Do not blur a full-screen
     scrolling feed behind another full-screen scroller.
   - The glass "off" switch must exist and must not remove features.
2. **Background animation.** The aurora uses three radial gradients animated with
   `transform` only. A `filter: blur()` on a 78vmax element would cost several
   milliseconds per frame on a mid-range GPU; gradients are effectively free.
3. **Images.** Once real media lands: request CDN sizes that match the viewport,
   lazy-load off-screen posts, and never decode a full-resolution image into a
   thumbnail. Virtualize the feed beyond ~20 posts.
4. **Videos.** Only one player decoded at a time, muted until visible, paused when
   scrolled out.
5. **Rust work off the UI thread.** Deserialization and rule matching happen in
   async commands. Tauri IPC payloads stay small: filter server-side before sending.

## Build profiles

Root `Cargo.toml`:

- `release`: `lto = "fat"`, `codegen-units = 1`, `opt-level = "s"`,
  `panic = "abort"`, `strip = true` — smallest binary without giving up the hot
  paths (adblock/download selection are allocation-light by design).
- `dev`: `opt-level = 1` for our code and `2` for dependencies, so `tauri dev`
  stays usable without full release compile times.

## Measuring on device

```powershell
adb shell dumpsys meminfo com.nasamodded.instagramrip
adb shell dumpsys gfxinfo com.nasamodded.instagramrip reset
# scroll the feed for 10s, then:
adb shell dumpsys gfxinfo com.nasamodded.instagramrip
```

For the WebView itself:

1. Enable USB debugging.
2. Open `chrome://inspect` on the desktop Chrome.
3. Inspect the `Instagram Rip` webview → Performance panel.

Record the result in the PR when a change touches the feed, glass, or media.

## Known trade-offs

- The WebView costs ~60–90 MB baseline. That is the price of liquid-glass fidelity
  and fast feature work; it is still 3–5× below the official app.
- `backdrop-filter` support and cost vary by WebView version. Min SDK 26 plus a
  current Android System WebView is the support baseline.
- Settings → Liquid glass off is the documented escape hatch for low-end phones.
