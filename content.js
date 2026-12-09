let cfg = DEFAULTS;
let mode = 'video';
let rateTouched = false;

loadCfg().then(c => cfg = c);
browser.storage.onChanged.addListener(() => loadCfg().then(c => cfg = c));

const playerEl = () => document.getElementById('movie_player');
const player = () => playerEl()?.wrappedJSObject;
const video = () => document.querySelector('#movie_player video');
const isWatch = () => location.pathname === '/watch';

function setVolume(delta) {
  const p = player();
  p.setVolume(Math.max(0, Math.min(100, p.getVolume() + delta)));
  if (delta > 0 && p.isMuted()) p.unMute();
}

function setSpeed(rate) {
  video().playbackRate = rate;
  rateTouched = true;
}

const actions = {
  playPause: () => { const v = video(); v.paused ? v.play() : v.pause(); },
  seekBack: () => video().currentTime -= cfg.seek,
  seekFwd: () => video().currentTime += cfg.seek,
  longSeekBack: () => video().currentTime -= cfg.longSeek,
  longSeekFwd: () => video().currentTime += cfg.longSeek,
  volUp: () => setVolume(cfg.volStep),
  volDown: () => setVolume(-cfg.volStep),
  speed1: () => setSpeed(1),
  speed2: () => setSpeed(2),
  speed3: () => setSpeed(3),
  speed4: () => setSpeed(4),
};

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
}

window.addEventListener('keydown', e => {
  if (!isWatch()) return;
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
  }
}, true);

window.addEventListener('mousedown', e => {
  if (!isWatch() || document.fullscreenElement) return;
  setMode(e.target.closest?.('#movie_player') ? 'video' : 'page');
}, true);

document.addEventListener('yt-navigate-finish', () => {
  mode = 'video';
  if (rateTouched) {
    const v = video();
    if (v) v.playbackRate = 1;
    rateTouched = false;
  }
});
