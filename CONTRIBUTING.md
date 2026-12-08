# Contributing

Two-person project, PR-based workflow. Keep `main` releasable.

## Workflow

1. Branch from `main`: `feat/...`, `fix/...`, `chore/...`, `docs/...`.
2. Keep commits small and in Conventional Commit form:
   `feat(downloads): prefer 1080p clean rendition`.
3. Open a PR early (draft is fine), describe the change, link the issue.
4. CI must be green: `fmt`, `clippy`, tests, web build.
5. Squash-merge. Delete the branch.

## Local checks

```powershell
npm run rust:fmt
npm run rust:lint
npm run rust:test
npm run build
```

For UI work, run `npm run dev` and check both liquid glass **on** and **off**
(Settings → Liquid glass) plus **Reduce motion**.

## Code guidelines

- Domain logic in `crates/ig-core`; Tauri commands stay thin.
- Rust and TS models must match (`models.rs` ↔ `types.ts`, camelCase on the wire).
- New UI primitives go in `src/components`; screens compose them.
- Add tests for rule matching, selection logic, and anything with branches.
  UI-only changes don't need tests, but do need a screenshot in the PR.
- Accessibility: interactive elements are real `<button>`/`<label>` elements and
  have an `aria-label` when the icon is the only content.

## Feature toggles

Every "unlock" is a user-visible toggle in `src/lib/store.tsx` and must work when
disabled:

| Toggle | Off behaviour |
| --- | --- |
| Adblock | sponsored cards reappear |
| Liquid glass | solid panels, no backdrop filter |
| Story preview | story tap shows a disabled hint |
| Message preview | inbox shows "New message" |
| Copy comments | copy controls disappear |
| Watermark-free downloads | download still resolves best source (UI label hides) |

## Adding dependencies

Explain the size/compile-time cost in the PR. Android builds are the constraint:
pure-Rust, `rustls` (not OpenSSL), no new WebView libraries.

## Data & privacy

No session cookies, tokens, scraped media, phone numbers, or `.env` files in
commits, issues, or screenshots. Redact usernames in bug reports.

## Using opencode

`AGENTS.md` is the source of truth for agent behaviour and is picked up
automatically. `opencode.jsonc` pins which docs it loads and asks for
confirmation before pushing. Review agent diffs before merging.
