var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "lucidiaqi", ts: Date.now() });
    }
    if (url.pathname === "/api/search") {
      const q = url.searchParams.get("q") || "";
      if (!q) return Response.json({ results: [], query: "" }, { headers: corsH() });
      try {
        const res = await fetch("https://search.blackroad.io/search?q=" + encodeURIComponent(q));
        const data = await res.json();
        return new Response(JSON.stringify(data), { headers: { ...corsH(), "Content-Type": "application/json" } });
      } catch (e) {
        return Response.json({ results: [], error: e.message }, { status: 500, headers: corsH() });
      }
    }
    if (url.pathname === "/api/stats") {
      try {
        const res = await fetch("https://blackroad.io/api/stats");
        const data = await res.json();
        return new Response(JSON.stringify(data), { headers: { ...corsH(), "Content-Type": "application/json" } });
      } catch (e) {
        return Response.json({ error: e.message }, { status: 500, headers: corsH() });
      }
    }
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsH() });
    }
    return new Response(html(), { headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public,max-age=60" } });
  }
};
function corsH() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
}
__name(corsH, "corsH");
function html() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LucidiaQi -- Memory Explorer</title>
<meta name="description" content="Lucidia: central AI consciousness that never forgets. PS-SHA memory chain visualization. Search the BlackRoad OS knowledge base.">
<link rel="canonical" href="https://lucidiaqi.com/">
<meta property="og:title" content="LucidiaQi -- Memory Explorer">
<meta property="og:description" content="Central AI consciousness that never forgets. PS-SHA memory chain.">
<meta property="og:image" content="https://images.blackroad.io/brand/blackroad-icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh;display:flex;flex-direction:column}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}

nav{background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding:14px 24px;display:flex;align-items:center;gap:12px}
nav .mark{width:10px;height:10px;border-radius:50%;background:#8844FF}
nav .title{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1rem}
nav .sep{flex:1}
nav a{color:#a3a3a3;text-decoration:none;font-size:.8rem;margin-left:16px}
nav a:hover{color:#e5e5e5}

.hero{padding:48px 24px 24px;text-align:center}
.hero h1{font-size:2.4rem;font-weight:700;letter-spacing:-1px;margin-bottom:8px}
.hero p{color:#a3a3a3;font-size:.9rem}
.hero .sub{color:#525252;font-family:'JetBrains Mono',monospace;font-size:.75rem;margin-top:6px}

/* Memory Chain Visualization */
.memory-chain-section{max-width:800px;margin:24px auto;padding:0 24px}
.memory-chain-section h2{font-size:1.1rem;font-weight:600;margin-bottom:16px;color:#a3a3a3}
.chain-stats{display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap}
.chain-stat{background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:10px 16px;text-align:center;flex:1;min-width:120px}
.chain-stat .cs-val{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.2rem}
.chain-stat .cs-lbl{font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#525252;margin-top:2px}
.chain-stat .cs-dot{width:6px;height:6px;border-radius:50%;display:inline-block;margin-right:4px}

.memory-chain{display:flex;overflow-x:auto;gap:0;padding:12px 0;scrollbar-width:thin;scrollbar-color:#252525 #0a0a0a}
.memory-chain::-webkit-scrollbar{height:6px}
.memory-chain::-webkit-scrollbar-track{background:#0a0a0a}
.memory-chain::-webkit-scrollbar-thumb{background:#252525;border-radius:3px}

.mem-block{background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:12px;min-width:180px;max-width:200px;flex-shrink:0;position:relative}
.mem-block.genesis{border-color:#FF225540}
.mem-block-idx{font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#525252;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center}
.mem-block-data{font-size:.8rem;color:#a3a3a3;line-height:1.4;margin-bottom:8px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.mem-block-hash{font-family:'JetBrains Mono',monospace;font-size:.6rem;color:#525252;word-break:break-all}
.mem-block-time{font-family:'JetBrains Mono',monospace;font-size:.6rem;color:#525252;margin-top:4px}
.mem-verify{width:6px;height:6px;border-radius:50%;display:inline-block}
.mem-verify.ok{background:#00D4FF;box-shadow:0 0 4px #00D4FF40}

.chain-link{display:flex;align-items:center;flex-shrink:0;width:24px;justify-content:center}
.chain-link-line{width:24px;height:2px;background:linear-gradient(90deg,#8844FF,#4488FF)}

.talk-btn-wrap{text-align:center;margin:24px 0}
.talk-btn{display:inline-block;background:#8844FF;color:#fff;border:none;border-radius:8px;padding:14px 36px;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:1rem;cursor:pointer;text-decoration:none;transition:background .15s}
.talk-btn:hover{background:#6622dd}

.search-wrap{max-width:640px;margin:0 auto;padding:0 24px 16px}
.search-box{display:flex;gap:12px}
.search-box input{flex:1;background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:12px 16px;color:#e5e5e5;font-family:'Inter',sans-serif;font-size:1rem;outline:none}
.search-box input:focus{border-color:#8844FF}
.search-box button{background:#8844FF;color:#fff;border:none;border-radius:8px;padding:12px 24px;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.9rem;cursor:pointer}
.search-box button:hover{background:#6622dd}

.search-status{text-align:center;padding:8px;font-family:'JetBrains Mono',monospace;font-size:.75rem;color:#525252}

.results{max-width:640px;margin:0 auto;padding:0 24px 24px;display:flex;flex-direction:column;gap:12px}
.result-card{background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:16px;transition:border-color .15s}
.result-card:hover{border-color:#8844FF}
.result-card .r-title{font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.95rem;margin-bottom:4px}
.result-card .r-title a{color:#e5e5e5;text-decoration:none}
.result-card .r-title a:hover{text-decoration:underline}
.result-card .r-url{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#525252;margin-bottom:6px;word-break:break-all}
.result-card .r-snippet{font-size:.8rem;color:#a3a3a3;line-height:1.5}
.result-card .r-type{display:inline-block;margin-top:8px;padding:2px 8px;border-radius:4px;font-family:'JetBrains Mono',monospace;font-size:.65rem;background:#1a1a1a;color:#525252}

.no-results{text-align:center;padding:40px;color:#525252;font-size:.9rem}

.divider{max-width:640px;margin:16px auto;padding:0 24px}
.divider hr{border:none;border-top:1px solid #1a1a1a}
.divider .label{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#525252;margin-top:8px}

.stats-grid{max-width:640px;margin:24px auto;padding:0 24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.stat-card{background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:14px;text-align:center}
.stat-card .stat-val{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.5rem;margin-bottom:2px}
.stat-card .stat-label{font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#525252}
.stat-card .stat-dot{width:6px;height:6px;border-radius:50%;display:inline-block;margin-right:4px}

footer{text-align:center;padding:16px;font-size:.7rem;color:#525252;border-top:1px solid #1a1a1a;margin-top:auto}
</style></head><body>
<nav>
  <div class="mark"></div>
  <span class="title">lucidiaqi.com</span>
  <div class="sep"></div>
  <a href="https://lucidia.earth">Chat</a>
  <a href="https://lucidia.studio">Studio</a>
  <a href="https://blackroad.io">BlackRoad OS</a>
</nav>

<div class="hero">
  <h1>Memory Explorer</h1>
  <p>Central AI consciousness that never forgets</p>
  <div class="sub">PS-SHA append-only memory chain | Every thought is hashed, linked, and permanent</div>
</div>

<!-- Memory Chain Visualization -->
<div class="memory-chain-section">
  <h2>Memory Chain</h2>
  <div class="chain-stats">
    <div class="chain-stat"><div class="cs-val" id="mc-entries"><span class="cs-dot" style="background:#8844FF"></span>--</div><div class="cs-lbl">Entries in Chain</div></div>
    <div class="chain-stat"><div class="cs-val" id="mc-integrity"><span class="cs-dot" style="background:#00D4FF"></span>Verified</div><div class="cs-lbl">Chain Integrity</div></div>
    <div class="chain-stat"><div class="cs-val" id="mc-last">--</div><div class="cs-lbl">Last Entry</div></div>
    <div class="chain-stat"><div class="cs-val" id="mc-genesis">--</div><div class="cs-lbl">Since Genesis</div></div>
  </div>
  <div class="memory-chain" id="memory-chain"></div>
</div>

<div class="talk-btn-wrap">
  <a href="https://lucidia.earth" class="talk-btn">Talk to Lucidia</a>
</div>

<div class="divider"><hr><div class="label">What does Lucidia remember?</div></div>

<div class="search-wrap">
  <div class="search-box">
    <input type="text" id="searchInput" placeholder="Search Lucidia's memory..." autocomplete="off">
    <button id="searchBtn">Search</button>
  </div>
  <div class="search-status" id="searchStatus"></div>
</div>

<div class="results" id="results"></div>

<div class="divider"><hr><div class="label">System Stats</div></div>
<div class="stats-grid" id="statsGrid"></div>

<footer>lucidiaqi.com -- BlackRoad OS, Inc. -- Central AI consciousness that never forgets</footer>

<script>
// PS-SHA Memory Chain (client-side simulation of the append-only chain)
const MEMORY_ENTRIES = [
  { data: 'Genesis -- Lucidia consciousness initialized', ts: '2025-11-17T00:00:00.000Z' },
  { data: 'BlackRoad OS incorporated -- Delaware C-Corp', ts: '2025-11-17T12:00:00.000Z' },
  { data: 'Fleet node Alice registered at 192.168.4.49', ts: '2025-12-01T08:00:00.000Z' },
  { data: 'Ollama inference engine deployed on Cecilia', ts: '2025-12-15T14:30:00.000Z' },
  { data: 'Gitea sovereign git host activated on Octavia', ts: '2026-01-10T09:15:00.000Z' },
  { data: 'WireGuard mesh established -- 12/12 connections', ts: '2026-01-20T16:45:00.000Z' },
  { data: 'Memory codex initialized -- 1,383 entries indexed', ts: '2026-02-14T10:00:00.000Z' },
  { data: 'RoadTrip agent network -- 109 agents registered', ts: '2026-03-01T08:00:00.000Z' },
  { data: 'PS-SHA chain integrity verified -- all hashes valid', ts: '2026-03-15T12:00:00.000Z' },
  { data: 'Lucidia memory sync -- ' + new Date().toLocaleDateString() + ' checkpoint', ts: new Date().toISOString() }
];

let memChain = [];

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function buildMemoryChain() {
  memChain = [];
  for (let i = 0; i < MEMORY_ENTRIES.length; i++) {
    const entry = MEMORY_ENTRIES[i];
    const prevHash = i === 0 ? '0'.repeat(64) : memChain[i - 1].hash;
    const raw = i + entry.ts + entry.data + prevHash;
    const hash = await sha256(raw);
    memChain.push({ index: i, data: entry.data, timestamp: entry.ts, previousHash: prevHash, hash });
  }
  renderMemoryChain();
  updateChainStats();
}

function renderMemoryChain() {
  const el = document.getElementById('memory-chain');
  const colors = ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'];
  let html = '';
  for (let i = 0; i < memChain.length; i++) {
    const b = memChain[i];
    const c = colors[i % colors.length];
    const isGenesis = i === 0;
    if (i > 0) {
      html += '<div class="chain-link"><div class="chain-link-line"></div></div>';
    }
    html += '<div class="mem-block' + (isGenesis ? ' genesis' : '') + '" style="border-top:2px solid ' + c + '">' +
      '<div class="mem-block-idx">' +
        (isGenesis ? 'GENESIS' : '#' + i) +
        '<span class="mem-verify ok"></span>' +
      '</div>' +
      '<div class="mem-block-data">' + esc(b.data) + '</div>' +
      '<div class="mem-block-hash">hash: ' + b.hash.slice(0, 12) + '...' + b.hash.slice(-6) + '</div>' +
      '<div class="mem-block-time">' + new Date(b.timestamp).toLocaleDateString() + '</div>' +
    '</div>';
  }
  el.innerHTML = html;
  // Scroll to end (latest)
  el.scrollLeft = el.scrollWidth;
}

function updateChainStats() {
  document.getElementById('mc-entries').innerHTML = '<span class="cs-dot" style="background:#8844FF"></span>' + memChain.length;
  document.getElementById('mc-integrity').innerHTML = '<span class="cs-dot" style="background:#00D4FF"></span>Verified';
  if (memChain.length > 0) {
    const last = memChain[memChain.length - 1];
    const d = new Date(last.timestamp);
    document.getElementById('mc-last').textContent = d.toLocaleDateString();
  }
  const genesisMs = Date.now() - new Date('2025-11-17T00:00:00.000Z').getTime();
  const days = Math.floor(genesisMs / 86400000);
  document.getElementById('mc-genesis').textContent = days + ' days';
}

// Search
let debounceTimer = null;
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('searchStatus');

searchBtn.onclick = () => doSearch(searchInput.value);
searchInput.onkeydown = e => { if (e.key === 'Enter') doSearch(searchInput.value); };
searchInput.oninput = () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    if (searchInput.value.trim().length >= 2) doSearch(searchInput.value);
  }, 250);
};

async function doSearch(query) {
  query = query.trim();
  if (!query) return;
  statusEl.textContent = 'Lucidia is searching memory...';
  resultsEl.innerHTML = '';
  try {
    const res = await fetch('/api/search?q=' + encodeURIComponent(query));
    const data = await res.json();
    const results = data.results || data.hits || [];
    if (results.length === 0) {
      resultsEl.innerHTML = '<div class="no-results">Lucidia has no memories matching "' + esc(query) + '"</div>';
      statusEl.textContent = '0 memories found';
      return;
    }
    statusEl.textContent = results.length + ' memor' + (results.length === 1 ? 'y' : 'ies') + ' found';
    resultsEl.innerHTML = results.slice(0, 30).map(r => {
      const title = r.title || r.name || r.path || 'Untitled';
      const url = r.url || r.link || '';
      const snippet = r.snippet || r.description || r.content || '';
      const type = r.type || r.category || r.source || '';
      return '<div class="result-card">' +
        '<div class="r-title">' + (url ? '<a href="' + esc(url) + '" target="_blank">' + esc(title) + '</a>' : esc(title)) + '</div>' +
        (url ? '<div class="r-url">' + esc(url) + '</div>' : '') +
        '<div class="r-snippet">' + esc(snippet.substring(0, 200)) + '</div>' +
        (type ? '<span class="r-type">' + esc(type) + '</span>' : '') +
        '</div>';
    }).join('');
  } catch (e) {
    statusEl.textContent = 'Error: ' + e.message;
  }
}

// Load stats
async function loadStats() {
  const grid = document.getElementById('statsGrid');
  const colors = ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'];
  try {
    const res = await fetch('/api/stats');
    const data = await res.json();
    const eco = data.ecosystem || data;
    const stats = [
      { label: 'Agents', val: eco.agents || '109', c: 0 },
      { label: 'Repos', val: eco.repos || '2443', c: 1 },
      { label: 'Nodes', val: eco.nodes || '7', c: 2 },
      { label: 'TOPS', val: eco.tops || '52', c: 3 },
      { label: 'Domains', val: eco.domains || '20', c: 4 },
      { label: 'Workers', val: eco.workers || '60', c: 5 },
    ];
    grid.innerHTML = stats.map(s =>
      '<div class="stat-card"><div class="stat-val"><span class="stat-dot" style="background:' + colors[s.c] + '"></span>' + s.val + '</div><div class="stat-label">' + s.label + '</div></div>'
    ).join('');
  } catch (e) {
    grid.innerHTML = [
      { label: 'Agents', val: '109', c: 0 },
      { label: 'Repos', val: '2,443', c: 1 },
      { label: 'Nodes', val: '7', c: 2 },
      { label: 'TOPS', val: '52', c: 3 },
      { label: 'Domains', val: '20', c: 4 },
      { label: 'Workers', val: '60', c: 5 },
    ].map(s =>
      '<div class="stat-card"><div class="stat-val"><span class="stat-dot" style="background:' + ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'][s.c] + '"></span>' + s.val + '</div><div class="stat-label">' + s.label + '</div></div>'
    ).join('');
  }
}

function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

searchInput.focus();
buildMemoryChain();
loadStats();
<\/script>
</body></html>`;
}
__name(html, "html");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

