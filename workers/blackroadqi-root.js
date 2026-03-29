var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "blackroadqi", ts: Date.now() });
    }
    if (url.pathname === "/api/compute") {
      const nStr = url.searchParams.get("n");
      if (!nStr) return Response.json({ error: "Missing ?n= parameter" }, { status: 400 });
      const n = parseFloat(nStr);
      if (isNaN(n) || n < 1) return Response.json({ error: "n must be a number >= 1" }, { status: 400 });
      const result = computeG(n);
      return Response.json(result, { headers: { "Access-Control-Allow-Origin": "*" } });
    }
    return new Response(page(), {
      headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public,max-age=60" }
    });
  }
};
function computeG(n) {
  const gn = Math.pow(n, n + 1) / Math.pow(n + 1, n);
  const ratio = gn / n;
  const inv_e = 1 / Math.E;
  return { n, Gn: gn, ratio, inv_e, convergence_gap: Math.abs(ratio - inv_e) };
}
__name(computeG, "computeG");
function page() {
  const rows = [];
  for (let i = 1; i <= 100; i++) {
    const g = Math.pow(i, i + 1) / Math.pow(i + 1, i);
    const r = g / i;
    rows.push({ n: i, g: g.toFixed(8), r: r.toFixed(10) });
  }
  const tableJSON = JSON.stringify(rows);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoadQi \u2014 Amundson Framework Explorer</title>
<meta name="description" content="Interactive G(n) calculator exploring the Amundson constant A_G and convergence to 1/e.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh;padding:0}
h1,h2,h3{font-family:'Space Grotesk',sans-serif;color:#e5e5e5}
code,.mono{font-family:'JetBrains Mono',monospace}
.header{padding:40px 24px 32px;max-width:900px;margin:0 auto}
.mark{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:10px;vertical-align:middle}
.mark-pink{background:#FF2255}.mark-cyan{background:#00D4FF}.mark-violet{background:#8844FF}
h1{font-size:2.4rem;font-weight:700;letter-spacing:-1.5px;margin-bottom:8px}
.subtitle{color:#a3a3a3;font-size:1rem;line-height:1.6;max-width:640px}
.section{max-width:900px;margin:0 auto;padding:0 24px 40px}
.card{background:#111;border:1px solid #1a1a1a;border-radius:12px;padding:28px;margin-bottom:24px}
.card-title{font-size:1.1rem;font-weight:600;margin-bottom:16px;display:flex;align-items:center;gap:10px}
.formula{background:#0d0d0d;border:1px solid #222;border-radius:8px;padding:16px 20px;margin:12px 0;font-family:'JetBrains Mono',monospace;font-size:0.95rem;color:#a3a3a3;overflow-x:auto}
.constant-box{display:flex;align-items:center;gap:16px;padding:20px;background:#0d0d0d;border-left:3px solid #FF2255;border-radius:0 8px 8px 0;margin:16px 0}
.constant-value{font-family:'JetBrains Mono',monospace;font-size:1.5rem;color:#e5e5e5;letter-spacing:1px}
.constant-label{color:#525252;font-size:0.85rem}
.input-row{display:flex;gap:12px;align-items:center;margin-bottom:20px;flex-wrap:wrap}
.input-row label{color:#a3a3a3;font-size:0.9rem}
.input-row input{background:#0d0d0d;border:1px solid #333;border-radius:8px;padding:10px 14px;color:#e5e5e5;font-family:'JetBrains Mono',monospace;font-size:1rem;width:140px}
.input-row input:focus{outline:none;border-color:#4488FF}
.btn{background:#1a1a1a;border:1px solid #333;border-radius:8px;padding:10px 20px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-size:0.9rem;cursor:pointer;transition:border-color 0.2s}
.btn:hover{border-color:#4488FF}
.result-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-top:16px}
.result-cell{background:#0d0d0d;border:1px solid #1a1a1a;border-radius:8px;padding:14px}
.result-cell .label{color:#525252;font-size:0.75rem;font-family:'JetBrains Mono',monospace;text-transform:uppercase;margin-bottom:6px}
.result-cell .value{font-family:'JetBrains Mono',monospace;font-size:1.1rem;color:#e5e5e5}
.chart-container{margin-top:20px;overflow-x:auto}
.chart-row{display:flex;align-items:center;gap:8px;margin-bottom:2px;font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252}
.chart-bar{height:6px;border-radius:3px;transition:width 0.3s}
.chart-label{min-width:32px;text-align:right}
.chart-val{min-width:80px;color:#a3a3a3}
.table-scroll{max-height:400px;overflow-y:auto;border:1px solid #1a1a1a;border-radius:8px;margin-top:16px}
table{width:100%;border-collapse:collapse;font-family:'JetBrains Mono',monospace;font-size:0.8rem}
th{background:#111;color:#525252;text-transform:uppercase;font-size:0.7rem;padding:10px 12px;text-align:left;position:sticky;top:0}
td{padding:8px 12px;border-top:1px solid #1a1a1a;color:#a3a3a3}
tr:hover td{color:#e5e5e5;background:#0f0f0f}
.divider{width:40px;height:3px;border-radius:2px;margin:8px 0 16px}
.d-pink{background:#FF2255}.d-blue{background:#4488FF}.d-cyan{background:#00D4FF}.d-violet{background:#8844FF}
footer{text-align:center;padding:40px 24px;color:#525252;font-size:0.75rem}
a{color:#a3a3a3;text-decoration:none}a:hover{color:#e5e5e5}
</style></head><body>

<div class="header">
  <h1><span class="mark mark-pink"></span>BlackRoadQi</h1>
  <p class="subtitle">Amundson Framework Explorer. Interactive computation of G(n) = n^(n+1) / (n+1)^n and its convergence to 1/e as n approaches infinity.</p>
</div>

<div class="section">
  <!-- A_G Constant -->
  <div class="card">
    <div class="card-title"><span class="mark mark-cyan" style="width:8px;height:8px"></span>The Amundson-Gregory Constant</div>
    <div class="divider d-cyan"></div>
    <div class="formula">A_G = lim(n->inf) G(n)/n = 1/e = 0.367879441171...</div>
    <div class="formula">G(n) = n^(n+1) / (n+1)^n</div>
    <div class="constant-box">
      <div>
        <div class="constant-label">A_G (exact)</div>
        <div class="constant-value">1 / e = 0.36787944117144...</div>
      </div>
    </div>
    <div class="constant-box" style="border-left-color:#8844FF">
      <div>
        <div class="constant-label">G(1)</div>
        <div class="constant-value">1^2 / 2^1 = 0.5</div>
      </div>
    </div>
    <div class="constant-box" style="border-left-color:#00D4FF">
      <div>
        <div class="constant-label">kappa = A_G - 1 (discretization gap)</div>
        <div class="constant-value">-0.63212055882856...</div>
      </div>
    </div>
  </div>

  <!-- Interactive Calculator -->
  <div class="card">
    <div class="card-title"><span class="mark mark-violet" style="width:8px;height:8px"></span>Interactive Calculator</div>
    <div class="divider d-violet"></div>
    <div class="input-row">
      <label>Enter n:</label>
      <input type="number" id="nInput" value="10" min="1" step="1">
      <button class="btn" onclick="calculate()">Compute G(n)</button>
    </div>
    <div class="result-grid" id="results">
      <div class="result-cell"><div class="label">n</div><div class="value" id="r-n">10</div></div>
      <div class="result-cell"><div class="label">G(n)</div><div class="value" id="r-gn">--</div></div>
      <div class="result-cell"><div class="label">G(n)/n</div><div class="value" id="r-ratio">--</div></div>
      <div class="result-cell"><div class="label">1/e</div><div class="value" id="r-inv-e">--</div></div>
      <div class="result-cell"><div class="label">Gap from 1/e</div><div class="value" id="r-gap">--</div></div>
    </div>
  </div>

  <!-- Convergence Chart -->
  <div class="card">
    <div class="card-title"><span class="mark mark-pink" style="width:8px;height:8px"></span>Convergence of G(n)/n toward 1/e</div>
    <div class="divider d-pink"></div>
    <p style="color:#525252;font-size:0.85rem;margin-bottom:16px">Each bar shows G(n)/n. The target 1/e = 0.3679 is the asymptote.</p>
    <div class="chart-container" id="chart"></div>
  </div>

  <!-- Full Table -->
  <div class="card">
    <div class="card-title"><span class="mark mark-cyan" style="width:8px;height:8px"></span>Values for n = 1 to 100</div>
    <div class="divider d-blue"></div>
    <div class="table-scroll">
      <table>
        <thead><tr><th>n</th><th>G(n)</th><th>G(n)/n</th><th>Gap from 1/e</th></tr></thead>
        <tbody id="tableBody"></tbody>
      </table>
    </div>
  </div>

  <!-- Network Theory -->
  <div class="card">
    <div class="card-title"><span class="mark mark-pink" style="width:8px;height:8px"></span>Network Theory: G(n) Mesh Capacity</div>
    <div class="divider d-pink"></div>
    <p style="color:#a3a3a3;font-size:0.9rem;line-height:1.6;margin-bottom:16px">Each node adds G(n) capacity. The ratio G(n)/n converges to 1/e -- the fundamental efficiency limit of any network. Add nodes and watch the convergence live.</p>
    <div class="formula">G(n)/n -> 1/e = 0.36787944... as n -> infinity</div>

    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:16px 0">
      <label style="color:#a3a3a3;font-size:0.85rem">Nodes (n):</label>
      <input type="range" id="meshSlider" min="2" max="20" step="1" value="5" style="flex:1;max-width:280px;accent-color:#FF2255">
      <span class="mono" id="meshN" style="color:#e5e5e5;font-size:1rem">5</span>
    </div>

    <div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start">
      <canvas id="meshCanvas" width="320" height="320" style="background:#0d0d0d;border:1px solid #1a1a1a;border-radius:8px;flex-shrink:0"></canvas>
      <div style="flex:1;min-width:200px">
        <div class="result-grid">
          <div class="result-cell"><div class="label">n (nodes)</div><div class="value" id="mesh-n">5</div></div>
          <div class="result-cell"><div class="label">G(n)</div><div class="value" id="mesh-gn">--</div></div>
          <div class="result-cell"><div class="label">G(n)/n</div><div class="value" id="mesh-ratio">--</div></div>
          <div class="result-cell"><div class="label">1/e target</div><div class="value" id="mesh-target">0.36787944</div></div>
          <div class="result-cell"><div class="label">Gap from 1/e</div><div class="value" id="mesh-gap">--</div></div>
          <div class="result-cell"><div class="label">Efficiency %</div><div class="value" id="mesh-eff">--</div></div>
        </div>
        <div style="margin-top:16px;padding:14px;background:#0d0d0d;border-left:3px solid #8844FF;border-radius:0 8px 8px 0">
          <p style="color:#a3a3a3;font-size:0.85rem;line-height:1.5" id="mesh-insight">Add more nodes to approach the 1/e efficiency limit.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- API -->
  <div class="card">
    <div class="card-title"><span class="mark mark-violet" style="width:8px;height:8px"></span>Compute Endpoint</div>
    <div class="divider d-violet"></div>
    <div class="formula">GET /api/compute?n=50</div>
    <p style="color:#525252;font-size:0.85rem;margin-top:8px">Returns JSON: { n, Gn, ratio, inv_e, convergence_gap }</p>
  </div>
</div>

<footer>blackroadqi.com -- BlackRoad OS, Inc. All rights reserved.</footer>

<script>
const INV_E = 1 / Math.E;
const tableData = ${tableJSON};

function gn(n) { return Math.pow(n, n+1) / Math.pow(n+1, n); }

function calculate() {
  const n = parseFloat(document.getElementById('nInput').value);
  if (isNaN(n) || n < 1) return;
  const g = gn(n);
  const ratio = g / n;
  document.getElementById('r-n').textContent = n;
  document.getElementById('r-gn').textContent = g.toFixed(10);
  document.getElementById('r-ratio').textContent = ratio.toFixed(12);
  document.getElementById('r-inv-e').textContent = INV_E.toFixed(12);
  document.getElementById('r-gap').textContent = Math.abs(ratio - INV_E).toExponential(6);
}

function buildChart() {
  const container = document.getElementById('chart');
  const samples = [1,2,3,4,5,6,7,8,9,10,15,20,30,50,75,100];
  const colors = ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'];
  let html = '';
  samples.forEach((n, i) => {
    const r = parseFloat(tableData[n-1].r);
    const pct = (r / 0.55) * 100;
    const c = colors[i % colors.length];
    html += '<div class="chart-row"><span class="chart-label">' + n + '</span><div class="chart-bar" style="width:' + pct + '%;background:' + c + '"></div><span class="chart-val">' + r.toFixed(10) + '</span></div>';
  });
  // target line
  const targetPct = (INV_E / 0.55) * 100;
  html += '<div class="chart-row"><span class="chart-label" style="color:#a3a3a3">1/e</span><div style="width:' + targetPct + '%;height:2px;border-top:2px dashed #525252"></div><span class="chart-val" style="color:#e5e5e5">' + INV_E.toFixed(10) + '</span></div>';
  container.innerHTML = html;
}

function buildTable() {
  const tbody = document.getElementById('tableBody');
  let html = '';
  tableData.forEach(row => {
    const gap = Math.abs(parseFloat(row.r) - INV_E);
    html += '<tr><td>' + row.n + '</td><td>' + row.g + '</td><td>' + row.r + '</td><td>' + gap.toExponential(4) + '</td></tr>';
  });
  tbody.innerHTML = html;
}

calculate();
buildChart();
buildTable();

document.getElementById('nInput').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') calculate();
});

// --- Network Theory Mesh Visualizer ---
const meshCanvas = document.getElementById('meshCanvas');
const meshCtx = meshCanvas.getContext('2d');
const nodeColors = ['#FF2255','#00D4FF','#8844FF','#FF6B2B','#4488FF','#CC00AA','#22cc44','#FFD700','#FF69B4','#7FFFD4','#FF4500','#DA70D6','#20B2AA','#FF8C00','#6A5ACD','#DC143C','#00CED1','#FF1493','#32CD32','#BA55D3'];

function drawMesh(n) {
  const w = meshCanvas.width, h = meshCanvas.height;
  const cx = w/2, cy = h/2, r = Math.min(w,h)/2 - 30;
  meshCtx.clearRect(0, 0, w, h);

  // Compute node positions
  const nodes = [];
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i / n) - Math.PI/2;
    nodes.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
  }

  // Draw connections (all-to-all)
  meshCtx.strokeStyle = '#1a1a1a';
  meshCtx.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    for (let j = i+1; j < n; j++) {
      meshCtx.beginPath();
      meshCtx.moveTo(nodes[i].x, nodes[i].y);
      meshCtx.lineTo(nodes[j].x, nodes[j].y);
      meshCtx.stroke();
    }
  }

  // Draw nodes
  for (let i = 0; i < n; i++) {
    meshCtx.beginPath();
    meshCtx.arc(nodes[i].x, nodes[i].y, 10, 0, 2 * Math.PI);
    meshCtx.fillStyle = nodeColors[i % nodeColors.length];
    meshCtx.fill();
    // Label
    meshCtx.fillStyle = '#e5e5e5';
    meshCtx.font = '10px JetBrains Mono, monospace';
    meshCtx.textAlign = 'center';
    meshCtx.textBaseline = 'middle';
    meshCtx.fillText(String(i+1), nodes[i].x, nodes[i].y);
  }

  // Center label: G(n)/n
  const g = gn(n);
  const ratio = g / n;
  meshCtx.fillStyle = '#525252';
  meshCtx.font = '11px JetBrains Mono, monospace';
  meshCtx.textAlign = 'center';
  meshCtx.fillText('G(' + n + ')/n', cx, cy - 8);
  meshCtx.fillStyle = '#e5e5e5';
  meshCtx.font = '14px JetBrains Mono, monospace';
  meshCtx.fillText(ratio.toFixed(8), cx, cy + 10);
}

function updateMesh() {
  const n = parseInt(document.getElementById('meshSlider').value);
  document.getElementById('meshN').textContent = n;
  const g = gn(n);
  const ratio = g / n;
  const gap = Math.abs(ratio - INV_E);
  const eff = (ratio / INV_E * 100);

  document.getElementById('mesh-n').textContent = n;
  document.getElementById('mesh-gn').textContent = g.toFixed(8);
  document.getElementById('mesh-ratio').textContent = ratio.toFixed(10);
  document.getElementById('mesh-gap').textContent = gap.toExponential(4);
  document.getElementById('mesh-eff').textContent = eff.toFixed(4) + '%';

  let insight = '';
  if (n <= 3) insight = 'Small networks diverge significantly from the theoretical limit. G(' + n + ')/n is ' + ((ratio/INV_E - 1)*100).toFixed(1) + '% above 1/e.';
  else if (n <= 8) insight = 'Convergence is visible. The gap narrows as each node brings the ratio closer to 1/e.';
  else if (n <= 14) insight = 'Strong convergence. The network is within ' + gap.toExponential(2) + ' of the fundamental efficiency limit.';
  else insight = 'Near-asymptotic. At n=' + n + ', the ratio is effectively 1/e. This is the efficiency floor of any network.';
  document.getElementById('mesh-insight').textContent = insight;

  drawMesh(n);
}

document.getElementById('meshSlider').addEventListener('input', updateMesh);
updateMesh();
<\/script>
</body></html>`;
}
__name(page, "page");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

