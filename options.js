let cfg;
const save = () => browser.storage.local.set(cfg);

function render() {
  document.getElementById('keys').replaceChildren(...Object.keys(LABELS).map(a => {
    const row = document.createElement('tr');
    const label = document.createElement('td');
    label.textContent = LABELS[a];
    const b = document.createElement('button');
    b.textContent = cfg.keys[a];
    b.onclick = () => {
      b.textContent = 'press a key…';
      const h = e => {
        if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
        e.preventDefault();
        removeEventListener('keydown', h, true);
        if (e.key !== 'Escape') {
          cfg.keys[a] = combo(e);
          save();
        }
        render();
      };
      addEventListener('keydown', h, true);
    };
    const cell = document.createElement('td');
    cell.append(b);
    row.append(label, cell);
    return row;
  }));
}

loadCfg().then(c => {
  cfg = c;
  render();
  for (const n of ['seek', 'longSeek', 'volStep']) {
    const el = document.getElementById(n);
    el.value = cfg[n];
    el.onchange = () => { cfg[n] = +el.value; save(); };
  }
});
