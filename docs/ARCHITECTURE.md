# Architecture

## Goals

- Ship an Android client that feels native-smooth at 60 fps on mid-range phones.
- Be dramatically lighter than the official app (target ≈ 150 MB RSS, ≈ 20 MB APK).
- Make each "unlock" (adblock, downloads, previews, copy) a first-class,
  toggleable feature with tests, not a hack.
- Keep the Instagram-specific logic isolated so it can be replaced/tested.

## Non-goals

- Desktop or iOS support (desktop exists only as a dev preview).
- Reproducing Instagram's private API endpoints in this repository.
- Feature parity with the official app.

## Stack decision

| | Official Instagram | Tauri 2 (chosen) | Slint | Pure Dioxus |
| --- | --- | --- | --- | --- |
| APK size | 80–120 MB | 15–25 MB | 10–15 MB | 15–25 MB |
| RAM, typical | 300–500 MB | 90–160 MB | 50–90 MB | 90–160 MB |
| Liquid glass (content backdrop blur) | n/a | real GPU compositing | not supported out of the box | webview, same as Tauri |
| Video / image decoding | native | Chrome/WebView, hardware accelerated | manual | WebView |
| Time to a working feed DM/story UI | — | low | very high | medium |

Tauri wins because liquid glass is a compositing problem the WebView already
solves, and because building comment sheets, stories and a video player from
scratch in a native Rust toolkit would delay every feature. It stays far lighter
than the official app; see [`PERFORMANCE.md`](PERFORMANCE.md) for the budgets and
measurement procedure.

## Layers

```
┌──────────────────────────────────────────────┐
│ React + TS (src/)                            │  UI, animation, gestures
│  components/ screens/ lib/                   │
└───────────────┬──────────────────────────────┘
                │ Tauri IPC (typed commands)
┌───────────────▼──────────────────────────────┐
│ src-tauri/src/lib.rs                         │  thin command surface
└───────────────┬──────────────────────────────┘
                │ plain Rust function calls
┌───────────────▼──────────────────────────────┐
│ crates/ig-core                               │  models, adblock, download
│  models.rs  adblock.rs  download.rs  client.rs│  selection, HTTP transport
└──────────────────────────────────────────────┘
```

Rules:

- `ig-core` never imports Tauri or touches the DOM.
- `src-tauri` never contains business logic.
- IPC payloads are `ig-core` models serialized as camelCase.

## Data flow (once the transport exists)

1. Rust fetches, checks the URL against `AdblockEngine::block_reason`, and drops
   sponsored posts with `strip_sponsored` **before** the payload crosses IPC.
2. UI renders models; it never parses Instagram JSON.
3. Media URLs are handed to the WebView for playback and to the downloader for
   saving. `download::best_download` is the only place that picks a rendition.

## Feature implementation notes

### Adblocking

Two layers because Instagram inlines ads:

- **URL rules** (`adblock.rs`) catch ad/tracking hosts and endpoints.
- **Sponsored flag** filtering removes in-feed ads the server already returned.

Both are unit tested. Rules are static `&'static str` data, so matching allocates
only when lowercasing the URL.

### Watermark-free downloads

Instagram returns multiple renditions of a video. `best_download` filters
watermarked and audio-only variants, then takes the largest by pixel count.
Returning the URL is not the same as saving it: writing to the Android media
store is the next milestone (see `ROADMAP.md`).

### Story preview

Opening a story must not send a read receipt. The UI treats stories as previews
by default and labels them "Not marked as seen". When the real transport lands,
the request path for "view" must be omitted, not just hidden in the UI.

### Message preview

The inbox shows message text from cached thread data; the setting only changes
presentation. Do not trigger a "seen" sync just to render a preview.

### Copy comments

Comments are copied through `navigator.clipboard`, with a local fallback. No
network round-trip is needed once the comment list is loaded.

### Liquid glass

A CSS design system (`src/styles.css`):

- layered translucent gradient + `backdrop-filter: blur(18px) saturate(180%)`;
- specular highlight baked into the background layer (no extra composited element);
- toggling off removes the filter and uses an opaque panel;
- the animated aurora uses radial gradients, never `filter: blur()`, so the GPU
  cost stays on the compositor.

## Auth / transport (not implemented)

The real transport needs: a login flow, cookie storage in the Android keystore,
request signing, and pagination. That work is deliberately gated because it
implies accepting Instagram's terms and handling another person's session.
When it is built, it must live behind a `Transport` trait in `ig-core` and must
never log secrets. Do not add endpoint constants to this repo.

## State & storage

- UI settings persist in `localStorage` (`instagram-rip.settings.v1`).
- Session secrets (future) → OS keystore, never JS.
- Media cache (future) → Rust-side LRU on disk, bounded by size, cleared on logout.
