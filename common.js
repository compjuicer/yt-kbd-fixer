const DEFAULTS = {
  keys: {
    toggleMode: 'Tab',
    playPause: 'Space',
    seekBack: 'ArrowLeft',
    seekFwd: 'ArrowRight',
    volUp: 'ArrowUp',
    volDown: 'ArrowDown',
    speed1: '1',
    speed2: '2',
    speed3: '3',
    speed4: '4',
  },
};

const SPEEDS = { speed1: 1, speed2: 1.5, speed3: 2, speed4: 4 };

const LABELS = {
  toggleMode: 'Toggle video / page mode',
  playPause: 'Play / pause',
  seekBack: 'Seek back 5s',
  seekFwd: 'Seek forward 5s',
  volUp: 'Volume up 5%',
  volDown: 'Volume down 5%',
  ...Object.fromEntries(Object.entries(SPEEDS).map(([a, r]) => [a, `Speed ${r}x`])),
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
