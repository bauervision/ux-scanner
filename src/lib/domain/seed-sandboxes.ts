export const SANDBOX_INLINE_CONFIRM_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Inline Two-Step Destructive Confirmation</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #0b0e14; --surface: #121722; --surface-2: #19202e; --border: #252f42;
    --text: #e8ecf4; --muted: #8b96ad; --accent: #34d399; --danger: #f87171; --warn: #fbbf24;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 20px; }
  .shell { max-width: 720px; margin: 0 auto; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
  .title { font-size: 15px; font-weight: 600; margin: 0; }
  .sub { font-size: 12px; color: var(--muted); margin: 3px 0 0; }
  .seg { display: inline-flex; background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 3px; gap: 3px; }
  .seg button { border: 0; background: transparent; color: var(--muted); padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer; }
  .seg button.active { background: rgba(52,211,153,0.16); color: #6ee7b7; }
  .seg button.bad.active { background: rgba(248,113,113,0.16); color: #fca5a5; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
  .card-head { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--border); font-size: 12px; color: var(--muted); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; border-bottom: 1px solid rgba(37,47,66,0.65); min-height: 56px; }
  .row:last-child { border-bottom: 0; }
  .name { font-size: 14px; font-weight: 500; }
  .meta { font-size: 12px; color: var(--muted); margin-top: 2px; }
  .actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; min-width: 170px; }
  button.btn { border: 1px solid var(--border); background: var(--surface-2); color: var(--text); padding: 6px 11px; border-radius: 7px; font-size: 12px; cursor: pointer; transition: background 120ms, border-color 120ms; }
  button.btn:hover { border-color: #3d4c68; }
  button.btn-danger { border-color: rgba(248,113,113,0.45); background: rgba(248,113,113,0.14); color: #fca5a5; }
  button.btn-danger:hover { background: rgba(248,113,113,0.25); }
  button.btn-ghost { background: transparent; color: var(--muted); }
  .badge { font-size: 11px; padding: 3px 8px; border-radius: 999px; background: rgba(52,211,153,0.12); color: #6ee7b7; border: 1px solid rgba(52,211,153,0.3); }
  .badge.bad { background: rgba(248,113,113,0.12); color: #fca5a5; border-color: rgba(248,113,113,0.3); }
  .backdrop { position: fixed; inset: 0; background: rgba(5,7,11,0.72); display: none; align-items: center; justify-content: center; padding: 16px; }
  .backdrop.open { display: flex; }
  .modal { width: 100%; max-width: 380px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px; }
  .modal h3 { margin: 0 0 8px; font-size: 15px; }
  .modal p { margin: 0 0 16px; font-size: 13px; color: var(--muted); line-height: 1.5; }
  .modal-foot { display: flex; justify-content: flex-end; gap: 8px; }
  .toast { position: fixed; bottom: 16px; right: 16px; background: var(--surface-2); border: 1px solid var(--border); border-radius: 9px; padding: 10px 14px; font-size: 12px; display: none; align-items: center; gap: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.4); }
  .toast.open { display: flex; }
  .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px; }
  .metric { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; }
  .metric .k { font-size: 11px; color: var(--muted); }
  .metric .v { font-size: 15px; font-weight: 600; margin-top: 4px; }
</style>
</head>
<body>
<div class="shell">
  <div class="top">
    <div>
      <h2 class="title">Inline Two-Step Destructive Confirmation</h2>
      <p class="sub">Delete an API token below and compare mouse travel, focus stability, and fatigue.</p>
    </div>
    <div class="seg" role="tablist" aria-label="UX Variant">
      <button id="mode-new" class="active" onclick="setMode('new')">After: Inline Confirm</button>
      <button id="mode-old" class="bad" onclick="setMode('old')">Before: Modal Dialog</button>
    </div>
  </div>

  <div class="card">
    <div class="card-head">
      <span id="mode-label"><span class="badge">Zero layout shift · In-place confirmation · Esc to cancel</span></span>
      <button class="btn btn-ghost" onclick="resetItems()">Reset List</button>
    </div>
    <div id="list"></div>
  </div>

  <div class="metrics">
    <div class="metric"><div class="k">Deletions Tested</div><div class="v" id="stat-del">0</div></div>
    <div class="metric"><div class="k">Context Interruptions</div><div class="v" id="stat-int">0</div></div>
    <div class="metric"><div class="k">Pointer Travel</div><div class="v" id="stat-travel">0 px</div></div>
  </div>
</div>

<div class="backdrop" id="modal">
  <div class="modal" role="dialog" aria-modal="true">
    <h3>Delete API Token?</h3>
    <p id="modal-copy"></p>
    <div class="modal-foot">
      <button class="btn" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" onclick="confirmModal()">Delete Permanently</button>
    </div>
  </div>
</div>

<div class="toast" id="toast">
  <span id="toast-msg"></span>
  <button class="btn" onclick="undoLast()">Undo</button>
</div>

<script>
const INITIAL = [
  { id: 'tok_1', name: 'Production Deploy Key', meta: 'Last used 4m ago · us-east4' },
  { id: 'tok_2', name: 'Staging CI Runner', meta: 'Last used 2h ago · read/write' },
  { id: 'tok_3', name: 'Local Preview Token', meta: 'Created yesterday · ephemeral' },
  { id: 'tok_4', name: 'Legacy Webhook Secret', meta: 'Unused for 41 days' },
];
let items = INITIAL.map(x => ({...x}));
let mode = 'new';
let armedId = null;
let modalId = null;
let lastRemoved = null;
let toastTimer = null;
let stats = { del: 0, interruptions: 0 };

function setMode(next) {
  mode = next;
  armedId = null;
  closeModal();
  document.getElementById('mode-new').classList.toggle('active', mode === 'new');
  document.getElementById('mode-old').classList.toggle('active', mode === 'old');
  document.getElementById('mode-label').innerHTML = mode === 'new'
    ? '<span class="badge">Zero layout shift · In-place confirmation · Esc to cancel</span>'
    : '<span class="badge bad">Blocking backdrop · Pointer jumps to center · Focus hijack</span>';
  render();
}

function resetItems() {
  items = INITIAL.map(x => ({...x}));
  armedId = null;
  hideToast();
  render();
}

function armOrOpen(id) {
  if (mode === 'new') {
    armedId = id;
    render();
  } else {
    modalId = id;
    stats.interruptions++;
    const item = items.find(i => i.id === id);
    document.getElementById('modal-copy').textContent = 'Are you sure you want to delete "' + item.name + '"? Notice how your eyes and pointer had to jump away from the row.';
    document.getElementById('modal').classList.add('open');
    updateStats();
  }
}

function closeModal() {
  modalId = null;
  document.getElementById('modal').classList.remove('open');
}

function confirmModal() {
  if (modalId) removeItem(modalId);
  closeModal();
}

function removeItem(id) {
  const idx = items.findIndex(i => i.id === id);
  if (idx === -1) return;
  const [removed] = items.splice(idx, 1);
  lastRemoved = { item: removed, idx };
  armedId = null;
  stats.del++;
  showToast('Removed "' + removed.name + '"');
  render();
}

function undoLast() {
  if (!lastRemoved) return;
  items.splice(lastRemoved.idx, 0, lastRemoved.item);
  lastRemoved = null;
  hideToast();
  render();
}

function showToast(msg) {
  clearTimeout(toastTimer);
  document.getElementById('toast-msg').textContent = msg;
  document.getElementById('toast').classList.add('open');
  toastTimer = setTimeout(hideToast, 4500);
}
function hideToast() { document.getElementById('toast').classList.remove('open'); }

function updateStats() {
  document.getElementById('stat-del').textContent = String(stats.del);
  document.getElementById('stat-int').textContent = String(stats.interruptions);
  document.getElementById('stat-travel').textContent = mode === 'new' ? '~12 px' : '~380 px';
}

function render() {
  const list = document.getElementById('list');
  if (items.length === 0) {
    list.innerHTML = '<div class="row"><span class="meta">All tokens deleted. Click Reset List to test again.</span></div>';
  } else {
    list.innerHTML = items.map(item => {
      const isArmed = mode === 'new' && armedId === item.id;
      return '<div class="row">'
        + '<div><div class="name">' + item.name + '</div><div class="meta">' + item.meta + '</div></div>'
        + '<div class="actions">'
        + (isArmed
          ? '<button class="btn btn-ghost" onclick="armedId=null;render()">Cancel</button><button class="btn btn-danger" onclick="removeItem(\\'' + item.id + '\\')">Confirm</button>'
          : '<button class="btn" onclick="armOrOpen(\\'' + item.id + '\\')">Delete</button>')
        + '</div></div>';
    }).join('');
  }
  updateStats();
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { armedId = null; closeModal(); render(); }
});
render();
</script>
</body>
</html>`;

export const SANDBOX_COMMAND_PALETTE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Command Palette + Contextual Discovery</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #0b0e14; --surface: #121722; --surface-2: #19202e; --border: #252f42;
    --text: #e8ecf4; --muted: #8b96ad; --accent: #34d399; --violet: #a78bfa;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 20px; }
  .shell { max-width: 720px; margin: 0 auto; }
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
  .trigger { display: inline-flex; align-items: center; gap: 10px; background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 8px 12px; border-radius: 9px; cursor: pointer; font-size: 13px; }
  .trigger:hover { border-color: var(--accent); }
  kbd { background: var(--surface-2); border: 1px solid var(--border); border-radius: 5px; padding: 2px 6px; font-size: 11px; color: var(--muted); font-family: ui-monospace, monospace; }
  .seg { display: inline-flex; background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 3px; gap: 3px; }
  .seg button { border: 0; background: transparent; color: var(--muted); padding: 6px 11px; border-radius: 6px; font-size: 12px; cursor: pointer; }
  .seg button.active { background: rgba(52,211,153,0.16); color: #6ee7b7; }
  .workspace { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px; min-height: 260px; }
  .log { margin-top: 12px; display: flex; flex-direction: column; gap: 6px; }
  .log-item { font-size: 12px; padding: 8px 10px; background: var(--surface-2); border-radius: 7px; border: 1px solid var(--border); display: flex; justify-content: space-between; }
  .menus { display: flex; gap: 8px; flex-wrap: wrap; }
  details { position: relative; }
  summary { list-style: none; cursor: pointer; background: var(--surface-2); border: 1px solid var(--border); border-radius: 7px; padding: 6px 12px; font-size: 12px; }
  .menu-pop { margin-top: 6px; background: #0f141e; border: 1px solid var(--border); border-radius: 8px; padding: 6px; display: flex; flex-direction: column; gap: 4px; min-width: 190px; }
  .menu-pop button { text-align: left; background: transparent; border: 0; color: var(--text); padding: 6px 8px; border-radius: 5px; font-size: 12px; cursor: pointer; }
  .menu-pop button:hover { background: var(--surface-2); }
  .overlay { position: fixed; inset: 0; background: rgba(5,7,11,0.72); display: none; align-items: flex-start; justify-content: center; padding-top: 64px; }
  .overlay.open { display: flex; }
  .palette { width: 92%; max-width: 500px; background: var(--surface); border: 1px solid #35435e; border-radius: 13px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.55); }
  .palette input { width: 100%; border: 0; border-bottom: 1px solid var(--border); background: transparent; color: var(--text); padding: 14px 16px; font-size: 14px; outline: none; }
  .results { max-height: 260px; overflow-y: auto; padding: 6px; }
  .cmd { width: 100%; display: flex; justify-content: space-between; align-items: center; border: 0; background: transparent; color: var(--text); padding: 9px 10px; border-radius: 7px; font-size: 13px; cursor: pointer; text-align: left; }
  .cmd.selected, .cmd:hover { background: rgba(52,211,153,0.14); color: #ecfdf5; }
  .cat { font-size: 11px; color: var(--muted); }
</style>
</head>
<body>
<div class="shell">
  <div class="bar">
    <div class="seg">
      <button id="m-pal" class="active" onclick="setMode('palette')">After: Cmd/Ctrl+K Palette</button>
      <button id="m-men" onclick="setMode('menus')">Before: Nested Menus</button>
    </div>
    <button class="trigger" id="open-btn" onclick="openPalette()">
      <span>Run any command...</span>
      <kbd>Ctrl K</kbd>
    </button>
  </div>

  <div class="workspace">
    <div id="mode-area"></div>
    <div style="margin-top:16px;font-size:11px;text-transform:uppercase;color:var(--muted);letter-spacing:0.06em;">Executed Actions</div>
    <div class="log" id="log"></div>
  </div>
</div>

<div class="overlay" id="overlay" onclick="if(event.target===this)closePalette()">
  <div class="palette" role="dialog" aria-label="Command Palette">
    <input id="q" placeholder="Type a verb or target (e.g. 'theme', 'export', 'audit', 'deploy')..." oninput="filterCmds()" />
    <div class="results" id="results"></div>
  </div>
</div>

<script>
const COMMANDS = [
  { id: 'c1', label: 'Switch Theme to High-Contrast Dark', group: 'Appearance', key: 'G T' },
  { id: 'c2', label: 'Export Prototype Starter Project (.zip)', group: 'Sandbox', key: 'E Z' },
  { id: 'c3', label: 'Run Accessibility Contrast Audit', group: 'QA', key: 'A C' },
  { id: 'c4', label: 'Promote Pattern to Adopt Status', group: 'Library', key: 'P A' },
  { id: 'c5', label: 'Create New UX Research Cycle', group: 'Scanner', key: 'N R' },
  { id: 'c6', label: 'Copy AI Agent Implementation Brief', group: 'Handoff', key: 'C B' },
];
let mode = 'palette';
let filtered = [...COMMANDS];
let selectedIdx = 0;
let historyLog = [];

function setMode(next) {
  mode = next;
  document.getElementById('m-pal').classList.toggle('active', mode === 'palette');
  document.getElementById('m-men').classList.toggle('active', mode === 'menus');
  document.getElementById('open-btn').style.visibility = mode === 'palette' ? 'visible' : 'hidden';
  renderMode();
}

function renderMode() {
  const area = document.getElementById('mode-area');
  if (mode === 'palette') {
    area.innerHTML = '<div style="font-size:14px;font-weight:600;margin-bottom:6px;">Keyboard-First Intent Routing</div>'
      + '<p style="font-size:13px;color:var(--muted);margin:0;">Press <kbd>Ctrl+K</kbd> (or click the trigger above), type 2-3 letters, and hit <kbd>Enter</kbd>. Every command also advertises its shortcut so users graduate into speed organically.</p>';
  } else {
    const groups = [...new Set(COMMANDS.map(c => c.group))];
    area.innerHTML = '<div style="font-size:14px;font-weight:600;margin-bottom:8px;">Conventional Deep Menus</div>'
      + '<p style="font-size:12px;color:var(--muted);margin:0 0 12px;">Try finding "Run Accessibility Contrast Audit" by hunting through category menus:</p>'
      + '<div class="menus">' + groups.map(g =>
        '<details><summary>' + g + ' ▾</summary><div class="menu-pop">'
        + COMMANDS.filter(c => c.group === g).map(c => '<button onclick="runCmd(\\'' + c.id + '\\')">' + c.label + '</button>').join('')
        + '</div></details>'
      ).join('') + '</div>';
  }
}

function openPalette() {
  document.getElementById('overlay').classList.add('open');
  const input = document.getElementById('q');
  input.value = '';
  selectedIdx = 0;
  filterCmds();
  setTimeout(() => input.focus(), 10);
}
function closePalette() { document.getElementById('overlay').classList.remove('open'); }

function filterCmds() {
  const q = document.getElementById('q').value.trim().toLowerCase();
  filtered = COMMANDS.filter(c => (c.label + ' ' + c.group).toLowerCase().includes(q));
  selectedIdx = 0;
  renderResults();
}

function renderResults() {
  const box = document.getElementById('results');
  if (filtered.length === 0) {
    box.innerHTML = '<div style="padding:14px;font-size:12px;color:var(--muted);">No matching commands.</div>';
    return;
  }
  box.innerHTML = filtered.map((c, i) =>
    '<button class="cmd ' + (i === selectedIdx ? 'selected' : '') + '" onclick="runCmd(\\'' + c.id + '\\')">'
    + '<span>' + c.label + ' <span class="cat">· ' + c.group + '</span></span>'
    + '<kbd>' + c.key + '</kbd></button>'
  ).join('');
}

function runCmd(id) {
  const cmd = COMMANDS.find(c => c.id === id);
  if (!cmd) return;
  closePalette();
  historyLog.unshift({ label: cmd.label, via: mode === 'palette' ? 'Command Palette' : 'Nested Menu', time: new Date().toLocaleTimeString() });
  renderLog();
}

function renderLog() {
  const el = document.getElementById('log');
  el.innerHTML = historyLog.length === 0
    ? '<div style="font-size:12px;color:var(--muted);">No commands run yet.</div>'
    : historyLog.slice(0, 5).map(h => '<div class="log-item"><span>' + h.label + '</span><span style="color:var(--muted)">' + h.via + ' · ' + h.time + '</span></div>').join('');
}

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (mode === 'palette') openPalette();
  } else if (document.getElementById('overlay').classList.contains('open')) {
    if (e.key === 'Escape') closePalette();
    if (e.key === 'ArrowDown') { e.preventDefault(); selectedIdx = (selectedIdx + 1) % Math.max(1, filtered.length); renderResults(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); selectedIdx = (selectedIdx - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length); renderResults(); }
    if (e.key === 'Enter' && filtered[selectedIdx]) { e.preventDefault(); runCmd(filtered[selectedIdx].id); }
  }
});

renderMode();
renderLog();
</script>
</body>
</html>`;

export const SANDBOX_OPTIMISTIC_UNDO_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Optimistic UI with Undo Toast</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #0b0e14; --surface: #121722; --surface-2: #19202e; --border: #252f42;
    --text: #e8ecf4; --muted: #8b96ad; --accent: #34d399; --danger: #f87171;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 20px; }
  .shell { max-width: 700px; margin: 0 auto; }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
  .seg { display: inline-flex; background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 3px; gap: 3px; }
  .seg button { border: 0; background: transparent; color: var(--muted); padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; }
  .seg button.active { background: rgba(52,211,153,0.16); color: #6ee7b7; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
  .row { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid rgba(37,47,66,0.65); }
  .row:last-child { border-bottom: 0; }
  .btn { border: 1px solid var(--border); background: var(--surface-2); color: var(--text); padding: 6px 12px; border-radius: 7px; font-size: 12px; cursor: pointer; }
  .btn:disabled { opacity: 0.45; cursor: wait; }
  .toast { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); background: #17202e; border: 1px solid #354663; border-radius: 10px; padding: 10px 14px; display: none; align-items: center; gap: 12px; font-size: 13px; box-shadow: 0 12px 32px rgba(0,0,0,0.45); }
  .toast.open { display: flex; }
  .pill { font-size: 11px; padding: 3px 8px; border-radius: 999px; background: rgba(52,211,153,0.14); color: #6ee7b7; }
</style>
</head>
<body>
<div class="shell">
  <div class="top">
    <div class="seg">
      <button id="m-opt" class="active" onclick="setMode('optimistic')">After: Optimistic + Undo (0ms)</button>
      <button id="m-blk" onclick="setMode('blocking')">Before: Blocking Spinner (1200ms)</button>
    </div>
    <label style="font-size:12px;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
      <input type="checkbox" id="sim-fail" /> Simulate network failure
    </label>
  </div>

  <div class="card">
    <div class="row" style="background:rgba(255,255,255,0.02);font-size:12px;color:var(--muted);">
      <span>Inbox Triage Queue — click Archive rapidly on multiple items</span>
      <button class="btn" onclick="reset()">Reset</button>
    </div>
    <div id="rows"></div>
  </div>
</div>

<div class="toast" id="toast">
  <span id="toast-text"></span>
  <button class="btn" id="undo-btn" onclick="undo()">Undo</button>
</div>

<script>
const SEED = [
  { id: 1, title: 'Design review: Navigation rail density', tag: 'UX' },
  { id: 2, title: 'Telemetry alert: Mobile form drop-off +8%', tag: 'Analytics' },
  { id: 3, title: 'User feedback: Export starter zip works cleanly', tag: 'Research' },
  { id: 4, title: 'RFC: Keyboard shortcut discoverability audit', tag: 'Spec' },
];
let items = SEED.map(x => ({...x}));
let mode = 'optimistic';
let busyId = null;
let lastAction = null;
let timer = null;

function setMode(next) {
  mode = next;
  document.getElementById('m-opt').classList.toggle('active', mode === 'optimistic');
  document.getElementById('m-blk').classList.toggle('active', mode === 'blocking');
  render();
}

function reset() {
  items = SEED.map(x => ({...x}));
  busyId = null;
  hideToast();
  render();
}

function archive(id) {
  const shouldFail = document.getElementById('sim-fail').checked;
  const idx = items.findIndex(x => x.id === id);
  if (idx === -1) return;
  const target = items[idx];

  if (mode === 'blocking') {
    busyId = id;
    render();
    setTimeout(() => {
      busyId = null;
      if (shouldFail) {
        showToast('Network error archiving "' + target.title + '"', false);
      } else {
        items = items.filter(x => x.id !== id);
      }
      render();
    }, 1200);
    return;
  }

  // Optimistic mode: instant UI update + undo window + rollback on failure
  items.splice(idx, 1);
  lastAction = { item: target, idx };
  render();
  showToast('Archived "' + target.title + '"', true);

  if (shouldFail) {
    setTimeout(() => {
      if (lastAction && lastAction.item.id === target.id) {
        items.splice(lastAction.idx, 0, lastAction.item);
        lastAction = null;
        render();
        showToast('Sync failed — automatically restored "' + target.title + '"', false);
      }
    }, 900);
  }
}

function undo() {
  if (!lastAction) return;
  items.splice(lastAction.idx, 0, lastAction.item);
  lastAction = null;
  hideToast();
  render();
}

function showToast(msg, canUndo) {
  clearTimeout(timer);
  document.getElementById('toast-text').textContent = msg;
  document.getElementById('undo-btn').style.display = canUndo ? 'inline-block' : 'none';
  document.getElementById('toast').classList.add('open');
  timer = setTimeout(hideToast, 4000);
}
function hideToast() { document.getElementById('toast').classList.remove('open'); }

function render() {
  const el = document.getElementById('rows');
  if (items.length === 0) {
    el.innerHTML = '<div class="row"><span style="font-size:13px;color:var(--muted);">Inbox zero! Hit Reset to compare modes again.</span></div>';
    return;
  }
  el.innerHTML = items.map(item => {
    const busy = busyId === item.id;
    return '<div class="row">'
      + '<div><div style="font-size:14px;font-weight:500;">' + item.title + '</div><span class="pill">' + item.tag + '</span></div>'
      + '<button class="btn" ' + (busy ? 'disabled' : '') + ' onclick="archive(' + item.id + ')">' + (busy ? 'Archiving...' : 'Archive') + '</button>'
      + '</div>';
  }).join('');
}
render();
</script>
</body>
</html>`;

export const SANDBOX_AI_INTENT_PREVIEW_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>AI Streaming Intent Preview & Diff Approval</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #0b0e14; --surface: #121722; --surface-2: #19202e; --border: #252f42;
    --text: #e8ecf4; --muted: #8b96ad; --accent: #34d399; --violet: #a78bfa; --danger: #f87171;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); padding: 20px; }
  .shell { max-width: 720px; margin: 0 auto; }
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 14px; flex-wrap: wrap; }
  .seg { display: inline-flex; background: var(--surface); border: 1px solid var(--border); border-radius: 9px; padding: 3px; gap: 3px; }
  .seg button { border: 0; background: transparent; color: var(--muted); padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; }
  .seg button.active { background: rgba(167,139,250,0.2); color: #ddd6fe; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px; }
  .btn { border: 1px solid var(--border); background: var(--surface-2); color: var(--text); padding: 7px 13px; border-radius: 8px; font-size: 12px; font-weight: 500; cursor: pointer; }
  .btn-primary { background: rgba(52,211,153,0.18); border-color: rgba(52,211,153,0.45); color: #6ee7b7; }
  .step { display: flex; align-items: center; gap: 8px; font-size: 12px; padding: 7px 10px; border-radius: 7px; background: var(--surface-2); margin-top: 6px; }
  .dot { width: 8px; height: 8px; border-radius: 999px; background: var(--accent); }
  .diff { margin-top: 12px; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; font-family: ui-monospace, monospace; font-size: 12px; }
  .diff div { padding: 6px 10px; }
  .del { background: rgba(248,113,113,0.12); color: #fca5a5; }
  .add { background: rgba(52,211,153,0.12); color: #6ee7b7; }
</style>
</head>
<body>
<div class="shell">
  <div class="bar">
    <div class="seg">
      <button id="m-new" class="active" onclick="setMode('intent')">After: Intent Plan + Diff Gate</button>
      <button id="m-old" onclick="setMode('opaque')">Before: Opaque Magic Button</button>
    </div>
    <button class="btn btn-primary" onclick="runAi()">Ask AI to Optimize Settings Layout</button>
  </div>

  <div class="card" id="stage">
    <div style="font-size:13px;color:var(--muted);">Click "Ask AI to Optimize Settings Layout" to compare user trust and inspectability.</div>
  </div>
</div>

<script>
let mode = 'intent';
function setMode(next) {
  mode = next;
  document.getElementById('m-new').classList.toggle('active', mode === 'intent');
  document.getElementById('m-old').classList.toggle('active', mode === 'opaque');
  document.getElementById('stage').innerHTML = '<div style="font-size:13px;color:var(--muted);">Ready. Click the primary action to run in <strong>' + (mode === 'intent' ? 'Intent Preview' : 'Opaque') + '</strong> mode.</div>';
}

function runAi() {
  const stage = document.getElementById('stage');
  if (mode === 'opaque') {
    stage.innerHTML = '<div style="font-size:13px;color:var(--muted);">Thinking...</div>';
    setTimeout(() => {
      stage.innerHTML = '<div style="font-size:14px;font-weight:600;color:#fca5a5;">Settings silently overwritten!</div>'
        + '<p style="font-size:12px;color:var(--muted);margin:6px 0 0;">User has no idea what changed, why it changed, or how to revert cleanly.</p>';
    }, 1100);
    return;
  }

  stage.innerHTML = '<div style="font-size:13px;font-weight:600;color:#ddd6fe;">Streaming Intent Trace</div>'
    + '<div class="step"><span class="dot"></span>1. Audited current layout: detected 64px vertical overflow at 1280×800</div>';

  setTimeout(() => {
    stage.innerHTML += '<div class="step"><span class="dot"></span>2. Proposed 2-column grouping to keep Save & Reset above the fold</div>';
  }, 450);

  setTimeout(() => {
    stage.innerHTML += '<div class="diff">'
      + '<div class="del">- .settings-grid { grid-template-columns: 1fr; gap: 24px; }</div>'
      + '<div class="add">+ .settings-grid { grid-template-columns: 1fr 1fr; gap: 16px; }</div>'
      + '</div>'
      + '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;">'
      + '<button class="btn" onclick="decide(false)">Reject Proposal</button>'
      + '<button class="btn btn-primary" onclick="decide(true)">Apply 1 Change</button>'
      + '</div>';
  }, 950);
}

function decide(accepted) {
  document.getElementById('stage').innerHTML = accepted
    ? '<div style="font-size:14px;font-weight:600;color:#6ee7b7;">Change applied with full user consent & audit trail.</div>'
    : '<div style="font-size:14px;font-weight:600;color:var(--muted);">Proposal rejected — workspace untouched.</div>';
}
</script>
</body>
</html>`;
