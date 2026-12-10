# yt-kbd-fixer

A Firefox-only Manifest V3 extension that remaps YouTube keyboard handling on `/watch` pages. It's plain JavaScript with no build step and no dependencies. The README describes what it does for users.

## Design decisions (settled with the owner — don't change without asking)

- **Two modes, video and page:**
  - Tab and Shift+Tab both toggle the mode, and native Tab focus movement is deliberately disabled on watch pages.
  - Pages start in video mode, and each navigation resets the mode to video.
  - Clicking inside `#movie_player` switches to video mode. Clicking anywhere else switches to page mode.
  - Fullscreen forces video mode and ignores the toggle.
- **Mode indicator:** a brief fading outline around the player or the viewport. There are no on-screen labels for seek, volume or speed changes.
- **Video mode:**
  - Arrow keys seek and change volume. Shift+Left/Right does the long seek (30s).
  - Space plays and pauses.
  - 1–4 set the speed to 1x–4x.
  - `,` and `.` are left to YouTube for frame stepping.
- **Page mode:** arrows, Space, PageUp/PageDown and Home/End get the browser's native scrolling. YouTube's handlers are stopped, but `preventDefault` is not called.
- **Digits:** all digits not bound to an action are blocked in both modes, so the video never jumps to a percentage.
- **YouTube shortcuts:** shortcuts the extension doesn't define (k, j, l, f, m, c, …) pass through in both modes.
- **Text fields:** nothing is handled while you're typing in input, textarea, select or contenteditable elements.
- **Speed:** resets to 1x on navigation if the extension changed it. It does not carry over between videos.
- **Watch pages only:** Shorts is out of scope for now.
- **Distribution:** unsigned, for Firefox Developer Edition or Nightly with `xpinstall.signatures.required=false`.

## How it works / gotchas

- **Listener order:** the `keydown` listener sits on `window` in the capture phase at `document_start`, so it runs before YouTube's handlers. `stopImmediatePropagation` is what keeps YouTube from seeing a key. Don't move the listener to `document`, and don't load the script later.
- **SPA navigation:** YouTube is a single-page app, so `isWatch()` checks `location.pathname` on every event. `yt-navigate-finish` (a YouTube custom event) signals a navigation.
- **Volume:** goes through YouTube's player API (`#movie_player` → `setVolume`, `getVolume`, `isMuted`, `unMute`) so YouTube's slider and saved volume stay in sync. Content scripts can only reach page-defined methods through Firefox's `wrappedJSObject` (Xray vision), which makes this code Firefox-specific.
- **Seek, play/pause and speed:** these use the `<video>` element directly. Speed has to: YouTube's `setPlaybackRate` caps at 2x.
- **Key combos:** stored as strings such as `Shift+ArrowLeft`, `Space` or `1`. Shift is only added as a prefix for named keys (length > 1), because for printable keys Shift already changes `e.key`. `combo()` in `common.js` is shared by the content script and the options page, so keep them consistent.
- **Settings:** live in `browser.storage.local` and are merged over `DEFAULTS` in `loadCfg()`, so a new action only needs entries in `DEFAULTS.keys`, `LABELS` and `actions` (in `content.js`). The content script reloads settings on `storage.onChanged`. `storage` needs the fixed gecko id in `manifest.json`, so keep it.

## Status

The extension has not yet been tested in a real browser. The riskiest assumptions are:

- `wrappedJSObject` player API calls work for volume.
- YouTube doesn't revert a `playbackRate` above 2x.
- The window-capture listener really runs ahead of YouTube's handlers for page-mode arrows and Space.

## Dev loop

Load `manifest.json` from `about:debugging#/runtime/this-firefox`, and click Reload after edits. To package, run `./build.sh`. It writes `build/yt-kbd-fixer-<version>.xpi` (gitignored), taking the version from `manifest.json`. The version is semver: bump it before each Mozilla upload, because Mozilla rejects a version number it has already seen.
