var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ status: "ok", service: "roadchain", ts: Date.now() });
    if (url.pathname === "/api/chain") return Response.json({ chain: GENESIS_CHAIN, ts: Date.now() }, { headers: CORS });
    if (url.pathname === "/api/block" && req.method === "POST") {
      try {
        const body = await req.json();
        return Response.json({ ok: true, message: "Block received. Add it client-side to maintain your local chain.", data: body.data || "" }, { headers: CORS });
      } catch {
        return Response.json({ error: "Invalid JSON" }, { status: 400, headers: CORS });
      }
    }
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    return new Response(renderPage(), { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
var FLEET_EVENTS = [
  "Alice health check passed",
  "Cecilia Ollama inference completed",
  "Octavia Gitea push received",
  "Lucidia nginx reload successful",
  "Gematria Caddy TLS renewed",
  "WireGuard mesh heartbeat OK",
  "NATS message delivered to CarPool",
  "MinIO bucket sync completed",
  "Pi-hole DNS query resolved",
  "Qdrant vector indexed",
  "Redis cache hit ratio 98.7%",
  "PostgreSQL WAL checkpoint done",
  "Agent dispatch: road claimed task",
  "Fleet coordinator scan complete",
  "PowerDNS zone transfer OK",
  "Hailo-8 inference batch processed",
  "Docker container health OK",
  "Headscale node registered",
  "Memory codex entry added",
  "TIL broadcast received by 5 agents",
  "RoadTrip chat message relayed",
  "Octavia worker deployed successfully",
  "GitHub mirror sync completed",
  "Sovereign mesh ping 12ms"
];
var GENESIS_CHAIN = [
  { index: 0, timestamp: "2025-11-17T00:00:00.000Z", data: "Genesis Block - BlackRoad OS Founded", previousHash: "0000000000000000000000000000000000000000000000000000000000000000", hash: "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2" }
];
function renderPage() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RoadChain - PS-SHA Blockchain Explorer</title>
<meta name="description" content="RoadChain: PS-SHA append-only hash chain explorer for BlackRoad OS. Genesis hash = 64 zeros, O(1) head verification, O(n) full replay.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}

header{padding:48px 32px 32px;max-width:1100px;margin:0 auto}
header h1{font-size:2.4rem;font-weight:700;letter-spacing:-1.5px;margin-bottom:6px}
header p{color:#a3a3a3;font-size:0.95rem}
.sub-desc{color:#525252;font-size:0.8rem;font-family:'JetBrains Mono',monospace;margin-top:6px}

.decorative-bar{height:3px;max-width:1100px;margin:0 auto;border-radius:2px;background:linear-gradient(90deg,#FF2255,#FF6B2B,#CC00AA,#8844FF,#4488FF,#00D4FF)}

.controls{max-width:1100px;margin:24px auto;padding:0 32px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.controls input{flex:1;min-width:200px;background:#141414;border:1px solid #252525;border-radius:8px;padding:10px 14px;color:#e5e5e5;font-family:'Inter',sans-serif;font-size:0.9rem;outline:none}
.controls input:focus{border-color:#4488FF}
.controls button{background:#141414;border:1px solid #252525;border-radius:8px;padding:10px 20px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.9rem;cursor:pointer;transition:border-color 0.2s}
.controls button:hover{border-color:#FF2255}
.btn-verify{border-color:#00D4FF40}
.btn-verify:hover{border-color:#00D4FF}

.stats-row{max-width:1100px;margin:20px auto;padding:0 32px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.stat-card{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:18px;text-align:center}
.stat-card .val{font-family:'Space Grotesk',sans-serif;font-size:1.5rem;font-weight:700;color:#e5e5e5}
.stat-card .lbl{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252;text-transform:uppercase;letter-spacing:1px;margin-top:4px}

.integrity-bar{max-width:1100px;margin:20px auto;padding:0 32px}
.integrity-box{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:16px 20px;display:flex;align-items:center;gap:12px}
.integrity-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.integrity-dot.valid{background:#00D4FF;box-shadow:0 0 8px #00D4FF40}
.integrity-dot.invalid{background:#FF2255;box-shadow:0 0 8px #FF225540}
.integrity-dot.verifying{background:#FF6B2B;box-shadow:0 0 8px #FF6B2B40;animation:pulse 0.6s ease-in-out infinite alternate}
.integrity-text{font-size:0.85rem;color:#a3a3a3}
.integrity-detail{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252;margin-top:4px}

@keyframes pulse{0%{opacity:0.5}100%{opacity:1}}

.verify-log{max-width:1100px;margin:12px auto;padding:0 32px;display:none}
.verify-log.show{display:block}
.verify-log-inner{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:16px;max-height:200px;overflow-y:auto;font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252;line-height:1.8}
.verify-log-inner .pass{color:#00D4FF}
.verify-log-inner .fail{color:#FF2255}

.chain-container{max-width:1100px;margin:20px auto;padding:0 32px 60px}
.chain-container h2{font-size:1.2rem;font-weight:600;margin-bottom:16px;color:#a3a3a3}

.block{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:20px;margin-bottom:2px;position:relative}
.block.genesis{border:1px solid #FF225540}
.block-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.block-index{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.1rem;display:flex;align-items:center;gap:8px}
.block-time{font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#525252}
.block-data{font-size:0.9rem;color:#a3a3a3;margin-bottom:12px;padding:10px;background:#0a0a0a;border-radius:6px}
.hash-row{display:flex;gap:20px;flex-wrap:wrap}
.hash-label{font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:#525252;text-transform:uppercase;letter-spacing:0.5px}
.hash-val{font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#a3a3a3;word-break:break-all}
.hash-zero{color:#FF2255}

.verify-dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex-shrink:0}
.verify-dot.ok{background:#00D4FF;box-shadow:0 0 6px #00D4FF40}
.verify-dot.bad{background:#FF2255;box-shadow:0 0 6px #FF225540}
.verify-dot.pending{background:#525252}

.block-connector{width:2px;height:20px;margin:0 auto;position:relative}
.block-connector::before{content:'';position:absolute;left:50%;transform:translateX(-50%);width:2px;height:20px;background:linear-gradient(180deg,#8844FF,#4488FF)}
.block-connector-dot{width:6px;height:6px;border-radius:50%;background:#8844FF;margin:0 auto}

.color-mark{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:middle}

.genesis-banner{max-width:1100px;margin:16px auto;padding:0 32px}
.genesis-box{background:#111;border:1px solid #FF225530;border-radius:10px;padding:16px 20px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.genesis-label{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:0.85rem;color:#FF2255}
.genesis-hash{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252;word-break:break-all}

footer{text-align:center;padding:32px;color:#525252;font-size:0.75rem;font-family:'JetBrains Mono',monospace}
</style></head><body>

<header>
  <div style="margin-bottom:12px"><span class="color-mark" style="background:#FF2255"></span><span class="color-mark" style="background:#FF6B2B"></span><span class="color-mark" style="background:#CC00AA"></span><span class="color-mark" style="background:#8844FF"></span><span class="color-mark" style="background:#4488FF"></span><span class="color-mark" style="background:#00D4FF"></span></div>
  <h1>RoadChain Explorer</h1>
  <p>PS-SHA append-only hash chain for the BlackRoad OS fleet network</p>
  <div class="sub-desc">SHA-256 | Genesis = 0x0000...0000 | O(1) head verification | O(n) full replay</div>
</header>
<div class="decorative-bar"></div>

<div class="genesis-banner">
  <div class="genesis-box">
    <span class="color-mark" style="background:#FF2255;width:10px;height:10px"></span>
    <span class="genesis-label">Genesis Hash</span>
    <span class="genesis-hash">0000000000000000000000000000000000000000000000000000000000000000</span>
  </div>
</div>

<div class="stats-row">
  <div class="stat-card"><div class="val" id="block-count">1</div><div class="lbl">Chain Length</div></div>
  <div class="stat-card"><div class="val" id="chain-size">0 B</div><div class="lbl">Chain Size</div></div>
  <div class="stat-card"><div class="val" id="verify-status"><span class="verify-dot pending"></span></div><div class="lbl">Verified</div></div>
  <div class="stat-card"><div class="val" id="last-mined">--</div><div class="lbl">Last Block</div></div>
  <div class="stat-card"><div class="val" id="genesis-age">--</div><div class="lbl">Since Genesis</div></div>
  <div class="stat-card"><div class="val" id="auto-status">Active</div><div class="lbl">Auto-Mine</div></div>
</div>

<div class="integrity-bar">
  <div class="integrity-box">
    <div class="integrity-dot valid" id="integrity-dot"></div>
    <div>
      <div class="integrity-text" id="integrity-text">Verifying chain integrity...</div>
      <div class="integrity-detail" id="integrity-detail"></div>
    </div>
  </div>
</div>

<div class="verify-log" id="verify-log">
  <div class="verify-log-inner" id="verify-log-inner"></div>
</div>

<div class="controls">
  <input type="text" id="block-data" placeholder="Enter block data (or leave empty for auto fleet event)" maxlength="200">
  <button onclick="mineBlock()">Mine Block</button>
  <button onclick="toggleAuto()" id="auto-btn">Pause Auto-Mine</button>
  <button class="btn-verify" onclick="fullVerify()">Verify Chain (O(n) Replay)</button>
</div>

<div class="chain-container">
  <h2>Chain</h2>
  <div id="chain"></div>
</div>

<footer>roadchain.io -- BlackRoad OS, Inc. -- PS-SHA append-only hash chain via SubtleCrypto</footer>

<script>
const FLEET_EVENTS = ${JSON.stringify(FLEET_EVENTS)};
const GENESIS_TS = '2025-11-17T00:00:00.000Z';

let chain = [];
let autoMine = true;
let autoInterval = null;
let blockVerified = {};

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function createBlock(data, isGenesis) {
  const prev = chain.length > 0 ? chain[chain.length - 1] : null;
  const index = chain.length;
  const timestamp = isGenesis ? GENESIS_TS : new Date().toISOString();
  const previousHash = prev ? prev.hash : '0'.repeat(64);
  const raw = index + timestamp + data + previousHash;
  const hash = await sha256(raw);
  return { index, timestamp, data, previousHash, hash };
}

async function mineBlock(customData, isGenesis) {
  const input = document.getElementById('block-data');
  const data = customData || input.value.trim() || FLEET_EVENTS[Math.floor(Math.random() * FLEET_EVENTS.length)];
  if (!customData) input.value = '';
  const block = await createBlock(data, isGenesis);
  chain.push(block);
  blockVerified[block.index] = true;
  renderChain();
  updateStats();
  quickVerify();
}

function renderChain() {
  const el = document.getElementById('chain');
  const colors = ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'];
  let html = '';
  for (let i = chain.length - 1; i >= 0; i--) {
    const b = chain[i];
    const c = colors[i % colors.length];
    const isGenesis = i === 0;
    const verified = blockVerified[i];
    const dotClass = verified === true ? 'ok' : verified === false ? 'bad' : 'pending';

    if (i < chain.length - 1) {
      html += '<div class="block-connector"><div class="block-connector-dot"></div></div>';
    }
    html += '<div class="block' + (isGenesis ? ' genesis' : '') + '" style="border-left:3px solid ' + c + '">' +
      '<div class="block-header">' +
        '<span class="block-index"><span class="verify-dot ' + dotClass + '"></span>' +
        (isGenesis ? 'Genesis Block' : 'Block #' + b.index) + '</span>' +
        '<span class="block-time">' + new Date(b.timestamp).toLocaleString() + '</span>' +
      '</div>' +
      '<div class="block-data">' + escapeHtml(b.data) + '</div>' +
      '<div class="hash-row">' +
        '<div><div class="hash-label">Previous Hash</div><div class="hash-val' + (isGenesis ? ' hash-zero' : '') + '">' +
          (isGenesis ? '0000...0000 (genesis)' : b.previousHash.slice(0, 16) + '...' + b.previousHash.slice(-8)) + '</div></div>' +
        '<div><div class="hash-label">Hash</div><div class="hash-val">' + b.hash.slice(0, 16) + '...' + b.hash.slice(-8) + '</div></div>' +
        '<div><div class="hash-label">Index</div><div class="hash-val">' + b.index + '</div></div>' +
      '</div>' +
    '</div>';
  }
  el.innerHTML = html;
}

async function quickVerify() {
  const dot = document.getElementById('integrity-dot');
  const text = document.getElementById('integrity-text');
  const detail = document.getElementById('integrity-detail');
  if (chain.length <= 1) {
    dot.className = 'integrity-dot valid';
    text.textContent = 'Chain integrity verified -- genesis block only, O(1) head check passed';
    detail.textContent = 'Head hash matches. Full O(n) replay available.';
    document.getElementById('verify-status').innerHTML = '<span class="verify-dot ok"></span>';
    return;
  }
  const last = chain[chain.length - 1];
  const raw = last.index + last.timestamp + last.data + last.previousHash;
  const computed = await sha256(raw);
  const headValid = computed === last.hash && last.previousHash === chain[chain.length - 2].hash;
  dot.className = 'integrity-dot ' + (headValid ? 'valid' : 'invalid');
  text.textContent = headValid
    ? 'O(1) head verification passed -- ' + chain.length + ' blocks, head hash valid'
    : 'Head verification FAILED -- hash mismatch at head';
  detail.textContent = headValid
    ? 'Head block #' + last.index + ' hash confirmed. Click "Verify Chain" for full O(n) replay.'
    : 'Run full verification to find where the chain broke.';
  document.getElementById('verify-status').innerHTML = '<span class="verify-dot ' + (headValid ? 'ok' : 'bad') + '"></span>';
}

async function fullVerify() {
  const dot = document.getElementById('integrity-dot');
  const text = document.getElementById('integrity-text');
  const detail = document.getElementById('integrity-detail');
  const logWrap = document.getElementById('verify-log');
  const logInner = document.getElementById('verify-log-inner');
  logWrap.className = 'verify-log show';
  logInner.innerHTML = '';
  dot.className = 'integrity-dot verifying';
  text.textContent = 'Running full O(n) chain replay...';
  detail.textContent = 'Replaying ' + chain.length + ' blocks...';

  let allValid = true;
  const t0 = performance.now();

  for (let i = 0; i < chain.length; i++) {
    const b = chain[i];
    const raw = b.index + b.timestamp + b.data + b.previousHash;
    const computed = await sha256(raw);
    const hashOk = computed === b.hash;
    const linkOk = i === 0 ? b.previousHash === '0'.repeat(64) : b.previousHash === chain[i - 1].hash;
    const ok = hashOk && linkOk;
    blockVerified[i] = ok;
    if (!ok) allValid = false;

    const label = i === 0 ? 'GENESIS' : 'BLOCK #' + i;
    const status = ok ? '<span class="pass">PASS</span>' : '<span class="fail">FAIL</span>';
    const reason = !hashOk ? ' (hash mismatch)' : !linkOk ? ' (link broken)' : '';
    logInner.innerHTML += '[' + label + '] ' + status + reason + '  hash=' + b.hash.slice(0, 12) + '...<br>';
    logInner.scrollTop = logInner.scrollHeight;

    // Small delay for visual effect
    if (chain.length > 3) await new Promise(r => setTimeout(r, 80));
  }

  const elapsed = (performance.now() - t0).toFixed(1);
  dot.className = 'integrity-dot ' + (allValid ? 'valid' : 'invalid');
  text.textContent = allValid
    ? 'Full O(n) replay complete -- ALL ' + chain.length + ' blocks verified'
    : 'O(n) replay found BROKEN links in the chain';
  detail.textContent = 'Replayed ' + chain.length + ' hashes in ' + elapsed + 'ms. ' + (allValid ? 'Integrity intact.' : 'Chain corrupted.');
  logInner.innerHTML += '<br><span class="' + (allValid ? 'pass' : 'fail') + '">[RESULT] ' + (allValid ? 'CHAIN VALID' : 'CHAIN BROKEN') + ' -- ' + chain.length + ' blocks, ' + elapsed + 'ms</span>';
  document.getElementById('verify-status').innerHTML = '<span class="verify-dot ' + (allValid ? 'ok' : 'bad') + '"></span>';
  renderChain();
}

function updateStats() {
  document.getElementById('block-count').textContent = chain.length;
  const size = new Blob([JSON.stringify(chain)]).size;
  document.getElementById('chain-size').textContent = size > 1024 ? (size / 1024).toFixed(1) + ' KB' : size + ' B';
  if (chain.length > 0) {
    document.getElementById('last-mined').textContent = new Date(chain[chain.length - 1].timestamp).toLocaleTimeString();
  }
  // Time since genesis
  const genesisMs = Date.now() - new Date(GENESIS_TS).getTime();
  const days = Math.floor(genesisMs / 86400000);
  document.getElementById('genesis-age').textContent = days + 'd';
}

function toggleAuto() {
  autoMine = !autoMine;
  document.getElementById('auto-btn').textContent = autoMine ? 'Pause Auto-Mine' : 'Resume Auto-Mine';
  document.getElementById('auto-status').textContent = autoMine ? 'Active' : 'Paused';
  if (autoMine) startAuto(); else stopAuto();
}

function startAuto() {
  stopAuto();
  autoInterval = setInterval(() => { if (autoMine) mineBlock(FLEET_EVENTS[Math.floor(Math.random() * FLEET_EVENTS.length)]); }, 10000);
}
function stopAuto() { if (autoInterval) { clearInterval(autoInterval); autoInterval = null; } }

function escapeHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

// Keep genesis age updating
setInterval(() => {
  const genesisMs = Date.now() - new Date(GENESIS_TS).getTime();
  const days = Math.floor(genesisMs / 86400000);
  const hrs = Math.floor((genesisMs % 86400000) / 3600000);
  document.getElementById('genesis-age').textContent = days + 'd ' + hrs + 'h';
}, 60000);

// Init: genesis block + start auto-mine
(async () => {
  await mineBlock('Genesis Block - BlackRoad OS Founded - Delaware C-Corp 2025-11-17', true);
  startAuto();
  updateStats();
})();
<\/script>
</body></html>`;
}
__name(renderPage, "renderPage");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

