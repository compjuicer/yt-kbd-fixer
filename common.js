const DEFAULTS = {
  keys: {
    toggleMode: 'Tab',
    playPause: 'Space',
    seekBack: 'ArrowLeft',
    seekFwd: 'ArrowRight',
    longSeekBack: 'Shift+ArrowLeft',
    longSeekFwd: 'Shift+ArrowRight',
    volUp: 'ArrowUp',
    volDown: 'ArrowDown',
    speed1: '1',
    speed2: '2',
    speed3: '3',
    speed4: '4',
  },
  seek: 5,
  longSeek: 30,
  volStep: 5,
};

const LABELS = {
  toggleMode: 'Toggle video / page mode',
  playPause: 'Play / pause',
  seekBack: 'Seek back',
  seekFwd: 'Seek forward',
  longSeekBack: 'Long seek back',
  longSeekFwd: 'Long seek forward',
  volUp: 'Volume up',
  volDown: 'Volume down',
  speed1: 'Speed 1x',
  speed2: 'Speed 2x',
  speed3: 'Speed 3x',
  speed4: 'Speed 4x',
};

function combo(e) {
  const key = e.key === ' ' ? 'Space' : e.key;
  return (e.ctrlKey ? 'Ctrl+' : '') + (e.altKey ? 'Alt+' : '') + (e.metaKey ? 'Meta+' : '') +
    (e.shiftKey && key.length > 1 ? 'Shift+' : '') + key;
}

async function loadCfg() {
  const s = await browser.storage.local.get(null);
  return { ...DEFAULTS, ...s, keys: { ...DEFAULTS.keys, ...s.keys } };
}
