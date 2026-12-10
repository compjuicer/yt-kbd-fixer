# yt-kbd-fixer

A Firefox-only Manifest V3 extension that remaps YouTube keyboard handling on `/watch` pages. It's plain JavaScript with no build step and no dependencies. The README describes what it does for users.

## Design decisions (settled with the owner — don't change without asking)

- **Two modes, video and page:**
  - Tab and Shift+Tab both toggle the mode, and native Tab focus movement is deliberately disabled on watch pages.
  - Pages start in video mode, and each navigation resets the mode to video.
  - Clicking inside `#movie_player` switches to video mode. Clicking anywhere else switches to page mode.
  - Fullscreen forces video mode and ignores the toggle.
- **Mode indicator:** a brief fading outline around the player or the viewport. Everything else uses YouTube's own on-screen feedback; don't draw custom overlays.
- **Video mode:**
  - Arrow keys seek and change volume. There is no long seek (Shift+Left/Right was removed by the owner).
  - Space plays and pauses.
  - 1–4 set the speed to 1x, 1.5x, 2x, 4x (`SPEEDS` in `common.js`).
  - `,` and `.` are left to YouTube for frame stepping.
- **Page mode:** arrows, Space, PageUp/PageDown and Home/End get the browser's native scrolling. YouTube's handlers are stopped, but `preventDefault` is not called.
- **Digits:** all digits not bound to an action are blocked in both modes, so the video never jumps to a percentage.
- **YouTube shortcuts:** shortcuts the extension doesn't define (k, j, l, f, m, c, …) pass through in both modes.
- **Text fields:** nothing is handled while you're typing in input, textarea, select or contenteditable elements.
- **Speed:** carries over between videos however YouTube's own player decides; the extension doesn't reset it.
- **Watch pages only:** Shorts is out of scope for now.
- **Distribution:** unsigned, for Firefox Developer Edition or Nightly with `xpinstall.signatures.required=false`.

## How it works / gotchas

- **Listener order:** the `keydown` listener sits on `window` in the capture phase at `document_start`, so it runs before YouTube's handlers. `stopImmediatePropagation` is what keeps YouTube from seeing a key. Don't move the listener to `document`, and don't load the script later.
- **SPA navigation:** YouTube is a single-page app, so `isWatch()` checks `location.pathname` on every event. `yt-navigate-finish` (a YouTube custom event) signals a navigation.
- **keyup/keypress leaks:** YouTube also acts on keyup/keypress, so blocking keydown alone isn't enough: Space in page mode still paused the video, and Space after a mouse pause toggled twice. `swallowed` records each `e.code` blocked on keydown, and its keyup/keypress are blocked too. They're only `preventDefault`'ed if the keydown was, so page-mode native scrolling survives.
- **Actions replay YouTube's own shortcuts (owner's explicit choice):** instead of reimplementing player behavior, each action dispatches a synthetic `keydown` of YouTube's native key on `#movie_player` (`k`, arrows, `<`/`>`), so YouTube does the work and shows its own UI. `keyCode` goes in the `KeyboardEvent` init dict because YouTube reads it. Our listeners ignore `!e.isTrusted`, so the replayed keys pass straight through to YouTube.
  - Seek and volume steps are therefore YouTube's fixed 5s / 5%; there are no amount settings.
  - Speed presses `>`/`<` until `<video>.playbackRate` hits the target. If YouTube stops short or overshoots, it falls back to setting `playbackRate` directly.
  - Earlier attempts that were dropped: calling the player API via `wrappedJSObject` (volume silently failed) and via a `"world": "MAIN"` script (speed failed, and custom overlays looked wrong).
- **Key combos:** stored as strings such as `Shift+ArrowLeft`, `Space` or `1`. Shift is only added as a prefix for named keys (length > 1), because for printable keys Shift already changes `e.key`. `combo()` in `common.js` is shared by the content script and the options page, so keep them consistent.
- **Settings:** live in `browser.storage.local` and are merged over `DEFAULTS` in `loadCfg()`, so a new action only needs entries in `DEFAULTS.keys`, `LABELS` and `actions` (in `content.js`); a new speed only needs `DEFAULTS.keys` and `SPEEDS`. The content script reloads settings on `storage.onChanged`. `storage` needs the fixed gecko id in `manifest.json`, so keep it.

## Status

The extension has been tested once with a temporary load, and the fixes from that test are untested. The open risks are:

- YouTube accepts synthetic key events (no `isTrusted` check), and `>` reaches 4x.
- The window-capture listener really runs ahead of YouTube's handlers for page-mode arrows and Space.

## Dev loop

Load `manifest.json` from `about:debugging#/runtime/this-firefox`, and click Reload after edits. To package, run `./build.sh`. It writes `build/yt-kbd-fixer-<version>.xpi` (gitignored), taking the version from `manifest.json`. The version is semver: bump it before each Mozilla upload, because Mozilla rejects a version number it has already seen.
