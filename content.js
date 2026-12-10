let cfg = DEFAULTS;
let mode = 'video';

loadCfg().then(c => cfg = c);
browser.storage.onChanged.addListener(() => loadCfg().then(c => cfg = c));

const playerEl = () => document.getElementById('movie_player');
const video = () => document.querySelector('#movie_player video');
const isWatch = () => location.pathname === '/watch';

// YouTube's own shortcuts, replayed so its player does the work and shows its own UI.
const YT = {
  playPause: { key: 'k', code: 'KeyK', keyCode: 75 },
  left: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  right: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  up: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  down: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  faster: { key: '>', code: 'Period', keyCode: 190, shiftKey: true },
  slower: { key: '<', code: 'Comma', keyCode: 188, shiftKey: true },
};

function press(k, times = 1) {
  for (let i = 0; i < times; i++) {
    playerEl().dispatchEvent(new KeyboardEvent('keydown', { ...k, bubbles: true, cancelable: true }));
  }
}

function setSpeed(rate) {
  const v = video();
  for (let i = 0; i < 20 && v.playbackRate !== rate; i++) {
    const prev = v.playbackRate;
    press(rate > prev ? YT.faster : YT.slower);
    if (v.playbackRate === prev || (prev < rate) !== (v.playbackRate < rate)) break;
  }
  if (v.playbackRate !== rate) v.playbackRate = rate;
}

const actions = {
  playPause: () => press(YT.playPause),
  seekBack: () => press(YT.left),
  seekFwd: () => press(YT.right),
  volUp: () => press(YT.up),
  volDown: () => press(YT.down),
  ...Object.fromEntries(Object.entries(SPEEDS).map(([a, r]) => [a, () => setSpeed(r)])),
};

// e.code -> whether keyup/keypress should also be preventDefault'ed
const swallowed = new Map();

function flash() {
  const r = mode === 'video'
    ? playerEl()?.getBoundingClientRect()
    : { top: 0, left: 0, width: innerWidth, height: innerHeight };
  if (!r) return;
  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'fixed', top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px',
    border: '3px solid #3ea6ff', boxSizing: 'border-box', pointerEvents: 'none', zIndex: 2147483647,
    transition: 'opacity 400ms 150ms',
  });
  document.body.append(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.style.opacity = 0));
  setTimeout(() => el.remove(), 700);
}

function setMode(m) {
  if (m === mode) return;
  mode = m;
  document.activeElement?.blur();
  flash();
}

function stop(e) {
  e.preventDefault();
  e.stopImmediatePropagation();
  swallowed.set(e.code, true);
}

window.addEventListener('keydown', e => {
  if (!e.isTrusted || !isWatch()) return;
  const t = e.composedPath()[0];
  if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;

  const c = combo(e);
  const fs = !!document.fullscreenElement;

  if (c === cfg.keys.toggleMode || c === 'Shift+' + cfg.keys.toggleMode) {
    stop(e);
    if (!fs) setMode(mode === 'video' ? 'page' : 'video');
    return;
  }

  const m = fs ? 'video' : mode;
  if (m === 'video') {
    const action = Object.keys(actions).find(a => cfg.keys[a] === c);
    if (action) {
      stop(e);
      actions[action]();
      return;
    }
  }

  if (/^[0-9]$/.test(e.key)) return stop(e);

  if (m === 'page' && /^(Shift\+)?(Arrow\w+|Space|PageUp|PageDown|Home|End)$/.test(c)) {
    e.stopImmediatePropagation();
    swallowed.set(e.code, false);
  }
}, true);

for (const type of ['keypress', 'keyup']) {
  window.addEventListener(type, e => {
    if (!e.isTrusted || !swallowed.has(e.code)) return;
    if (swallowed.get(e.code)) e.preventDefault();
    e.stopImmediatePropagation();
    if (type === 'keyup') swallowed.delete(e.code);
  }, true);
}

window.addEventListener('mousedown', e => {
  if (!isWatch() || document.fullscreenElement) return;
  setMode(e.target.closest?.('#movie_player') ? 'video' : 'page');
}, true);

document.addEventListener('yt-navigate-finish', () => mode = 'video');
