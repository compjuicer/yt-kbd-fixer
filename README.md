# yt-kbd-fixer

A Firefox extension that makes YouTube's keyboard handling predictable on watch pages.

## How it works

There are two modes: **video** and **page**. Press **Tab** to switch between them. A blue outline briefly flashes around the player or the page to show which mode you're in. Clicking the player switches to video mode, and clicking anywhere else switches to page mode. Fullscreen always uses video mode.

| Key | Video mode | Page mode |
| --- | --- | --- |
| Tab / Shift+Tab | Switch to page mode | Switch to video mode |
| Left / Right | Seek 5s | Scroll |
| Up / Down | Volume ±5% | Scroll |
| Space | Play / pause | Scroll |
| 1 – 4 | Speed 1x, 1.5x, 2x, 4x | Nothing |
| 0, 5 – 9 | Nothing (no more accidental jumps) | Nothing |

Keys are ignored while you're typing in a text field. Other YouTube shortcuts (k, j, l, f, m, c, `,`, `.` and so on) still work. All actions are performed by YouTube's own player, so you see YouTube's usual icons and speed display.

You can rebind keys in the extension's Preferences (`about:addons` → YT Kbd Fixer → Preferences).

## Install

The extension isn't signed by Mozilla, so it needs **Firefox Developer Edition** or **Nightly**. Regular Firefox won't install unsigned extensions permanently.

1. Open `about:config` and set `xpinstall.signatures.required` to `false`.
2. Build the package:
   ```sh
   git clone https://github.com/compjuicer/yt-kbd-fixer.git
   cd yt-kbd-fixer
   ./build.sh   # writes build/yt-kbd-fixer-<version>.xpi
   ```
3. Open `about:addons`, click the gear icon, choose **Install Add-on From File…**, and pick the `.xpi` from `build/`.

### Try it without installing (any Firefox)

Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…**, and select `manifest.json`. The extension is removed when Firefox restarts.

## Development

The code is plain JavaScript with no build step.

- `content.js`: key handling and mode switching; actions are replayed as YouTube's own shortcut keys
- `common.js`: default key bindings and settings, shared with the options page
- `options.html` / `options.js`: the Preferences page

After you edit a file, click **Reload** on the extension in `about:debugging`.
