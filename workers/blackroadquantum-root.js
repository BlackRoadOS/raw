var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "blackroadquantum", ts: Date.now() });
    }
    if (url.pathname === "/api/compute") {
      const nStr = url.searchParams.get("n");
      if (!nStr) return Response.json({ error: "Missing ?n= parameter" }, { status: 400 });
      const n = parseFloat(nStr);
      if (isNaN(n) || n < 1) return Response.json({ error: "n must be >= 1" }, { status: 400 });
      return Response.json(computeAll(n), { headers: { "Access-Control-Allow-Origin": "*" } });
    }
    return new Response(page(), {
      headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public,max-age=60" }
    });
  }
};
function computeAll(n) {
  const Gn = Math.pow(n, n + 1) / Math.pow(n + 1, n);
  const Hn = n / Math.pow(n + 1, n);
  const ratio = Gn / n;
  const product = Gn * Hn;
  const inv_e = 1 / Math.E;
  const kappa = inv_e - 1;
  return { n, Gn, Hn, ratio_Gn_over_n: ratio, product_Gn_Hn: product, inv_e, kappa };
}
__name(computeAll, "computeAll");
function page() {
  const rows = [];
  for (let i = 1; i <= 50; i++) {
    const g = Math.pow(i, i + 1) / Math.pow(i + 1, i);
    const h = i / Math.pow(i + 1, i);
    rows.push({ n: i, g: g.toFixed(8), h: h.toExponential(6), p: (g * h).toExponential(6), r: (g / i).toFixed(10) });
  }
  const tableJSON = JSON.stringify(rows);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad Quantum \u2014 G(n) and H(n) Explorer</title>
<meta name="description" content="Interactive explorer for G(n), H(n), kappa, and the Amundson Framework functions.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}
.header{padding:40px 24px 32px;max-width:960px;margin:0 auto}
.mark{display:inline-block;border-radius:50%;vertical-align:middle;margin-right:10px}
.m12{width:12px;height:12px}.m8{width:8px;height:8px}
.mp{background:#FF2255}.mc{background:#00D4FF}.mv{background:#8844FF}.mo{background:#FF6B2B}.mb{background:#4488FF}.mm{background:#CC00AA}
h1{font-size:2.4rem;font-weight:700;letter-spacing:-1.5px;margin-bottom:8px}
.sub{color:#a3a3a3;font-size:1rem;line-height:1.6;max-width:640px}
.section{max-width:960px;margin:0 auto;padding:0 24px 40px}
.card{background:#111;border:1px solid #1a1a1a;border-radius:12px;padding:28px;margin-bottom:24px}
.card-title{font-size:1.1rem;font-weight:600;margin-bottom:16px;display:flex;align-items:center;gap:10px}
.formula{background:#0d0d0d;border:1px solid #222;border-radius:8px;padding:14px 18px;margin:10px 0;font-family:'JetBrains Mono',monospace;font-size:0.9rem;color:#a3a3a3;overflow-x:auto}
.const-row{display:flex;gap:16px;flex-wrap:wrap;margin:16px 0}
.const-box{flex:1;min-width:200px;padding:16px;background:#0d0d0d;border-radius:8px;border-left:3px solid #FF2255}
.const-box .lbl{color:#525252;font-size:0.75rem;font-family:'JetBrains Mono',monospace;text-transform:uppercase;margin-bottom:6px}
.const-box .val{font-family:'JetBrains Mono',monospace;font-size:1.2rem;color:#e5e5e5}
.input-row{display:flex;gap:12px;align-items:center;margin-bottom:20px;flex-wrap:wrap}
.input-row label{color:#a3a3a3;font-size:0.9rem}
input[type=number]{background:#0d0d0d;border:1px solid #333;border-radius:8px;padding:10px 14px;color:#e5e5e5;font-family:'JetBrains Mono',monospace;font-size:1rem;width:140px}
input:focus{outline:none;border-color:#4488FF}
.btn{background:#1a1a1a;border:1px solid #333;border-radius:8px;padding:10px 20px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-size:0.9rem;cursor:pointer;transition:border-color 0.2s}
.btn:hover{border-color:#4488FF}
.result-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-top:16px}
.rcell{background:#0d0d0d;border:1px solid #1a1a1a;border-radius:8px;padding:14px}
.rcell .lbl{color:#525252;font-size:0.7rem;font-family:'JetBrains Mono',monospace;text-transform:uppercase;margin-bottom:6px}
.rcell .val{font-family:'JetBrains Mono',monospace;font-size:1rem;color:#e5e5e5;word-break:break-all}
.divider{width:40px;height:3px;border-radius:2px;margin:8px 0 16px}
.dp{background:#FF2255}.db{background:#4488FF}.dc{background:#00D4FF}.dv{background:#8844FF}.do{background:#FF6B2B}
.tscroll{max-height:500px;overflow-y:auto;border:1px solid #1a1a1a;border-radius:8px;margin-top:16px}
table{width:100%;border-collapse:collapse;font-family:'JetBrains Mono',monospace;font-size:0.78rem}
th{background:#111;color:#525252;text-transform:uppercase;font-size:0.68rem;padding:10px 10px;text-align:left;position:sticky;top:0}
td{padding:7px 10px;border-top:1px solid #1a1a1a;color:#a3a3a3}
tr:hover td{color:#e5e5e5;background:#0f0f0f}
footer{text-align:center;padding:40px 24px;color:#525252;font-size:0.75rem}
a{color:#a3a3a3;text-decoration:none}a:hover{color:#e5e5e5}
</style></head><body>

<div class="header">
  <h1><span class="mark m12 mc"></span>BlackRoad Quantum</h1>
  <p class="sub">Dual-function explorer for the Amundson Framework. G(n), H(n), their product, kappa, and convergence behavior computed interactively.</p>
</div>

<div class="section">
  <!-- Constants -->
  <div class="card">
    <div class="card-title"><span class="mark m8 mp"></span>Framework Constants</div>
    <div class="divider dp"></div>
    <div class="formula">G(n) = n^(n+1) / (n+1)^n &nbsp;&nbsp;&nbsp; H(n) = n / (n+1)^n</div>
    <div class="formula">A_G = lim G(n)/n = 1/e &nbsp;&nbsp;&nbsp; kappa = A_G - 1 = 1/e - 1</div>
    <div class="const-row">
      <div class="const-box"><div class="lbl">1/e (A_G limit)</div><div class="val">0.36787944117...</div></div>
      <div class="const-box" style="border-left-color:#8844FF"><div class="lbl">kappa (A_G - 1)</div><div class="val">-0.63212055883...</div></div>
      <div class="const-box" style="border-left-color:#00D4FF"><div class="lbl">G(1)</div><div class="val">0.5</div></div>
      <div class="const-box" style="border-left-color:#FF6B2B"><div class="lbl">H(1)</div><div class="val">0.5</div></div>
    </div>
  </div>

  <!-- Interactive Calculator -->
  <div class="card">
    <div class="card-title"><span class="mark m8 mv"></span>Interactive Calculator</div>
    <div class="divider dv"></div>
    <p style="color:#525252;font-size:0.85rem;margin-bottom:16px">Enter any n and all values update live.</p>
    <div class="input-row">
      <label>n =</label>
      <input type="number" id="nInput" value="10" min="1" step="1">
      <button class="btn" onclick="calc()">Compute</button>
    </div>
    <div class="result-grid" id="results">
      <div class="rcell"><div class="lbl">n</div><div class="val" id="r-n">10</div></div>
      <div class="rcell"><div class="lbl">G(n)</div><div class="val" id="r-gn">--</div></div>
      <div class="rcell"><div class="lbl">H(n)</div><div class="val" id="r-hn">--</div></div>
      <div class="rcell"><div class="lbl">G(n) * H(n)</div><div class="val" id="r-prod">--</div></div>
      <div class="rcell"><div class="lbl">G(n)/n</div><div class="val" id="r-ratio">--</div></div>
      <div class="rcell"><div class="lbl">1/e</div><div class="val" id="r-inv-e">--</div></div>
      <div class="rcell"><div class="lbl">kappa</div><div class="val" id="r-kappa">--</div></div>
      <div class="rcell"><div class="lbl">Gap to 1/e</div><div class="val" id="r-gap">--</div></div>
    </div>
  </div>

  <!-- Comparison Table n=1..50 -->
  <div class="card">
    <div class="card-title"><span class="mark m8 mc"></span>Comparison Table: n = 1 to 50</div>
    <div class="divider dc"></div>
    <div class="tscroll">
      <table>
        <thead><tr><th>n</th><th>G(n)</th><th>H(n)</th><th>G(n)*H(n)</th><th>G(n)/n</th></tr></thead>
        <tbody id="tBody"></tbody>
      </table>
    </div>
  </div>

  <!-- Trinary Logic -->
  <div class="card">
    <div class="card-title"><span class="mark m8 mp"></span>Trinary Logic</div>
    <div class="divider dp"></div>
    <p style="color:#a3a3a3;font-size:0.9rem;line-height:1.6;margin-bottom:16px">In BlackRoad, contradiction is fuel. When two ideas clash (-1), creative energy increases exponentially. This is the Creative Energy Formula:</p>
    <div class="formula">K(t) = C(t) * e^(lambda * |delta_t|)</div>
    <div class="formula">+1 = affirmative &nbsp;&nbsp; 0 = neutral &nbsp;&nbsp; -1 = contradiction (FUEL, not error)</div>

    <p style="color:#525252;font-size:0.85rem;margin:16px 0 10px">Build a trinary sequence. Each step computes live creative energy.</p>
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
      <button class="btn" onclick="pushTrinary(1)" style="border-color:#22cc44;min-width:60px">+1</button>
      <button class="btn" onclick="pushTrinary(0)" style="border-color:#666;min-width:60px">0</button>
      <button class="btn" onclick="pushTrinary(-1)" style="border-color:#FF2255;min-width:60px">-1</button>
      <button class="btn" onclick="resetTrinary()" style="font-size:0.8rem">Reset</button>
    </div>

    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px">
      <label style="color:#a3a3a3;font-size:0.85rem">Lambda:</label>
      <input type="range" id="lambdaSlider" min="0.1" max="2.0" step="0.05" value="0.5" style="flex:1;max-width:240px;accent-color:#FF2255">
      <span class="mono" id="lambdaVal" style="color:#e5e5e5;font-size:0.9rem">0.50</span>
    </div>

    <div style="display:flex;gap:12px;align-items:center;margin-bottom:8px">
      <span style="color:#525252;font-size:0.8rem;font-family:'JetBrains Mono',monospace">SEQUENCE:</span>
      <span id="trinarySeq" class="mono" style="color:#a3a3a3;font-size:0.9rem;word-break:break-all">--</span>
    </div>
    <div class="result-grid" style="margin-bottom:16px">
      <div class="rcell"><div class="lbl">Steps</div><div class="val" id="tri-steps">0</div></div>
      <div class="rcell"><div class="lbl">C(t) base</div><div class="val" id="tri-ct">1.00</div></div>
      <div class="rcell"><div class="lbl">|delta_t|</div><div class="val" id="tri-delta">0</div></div>
      <div class="rcell"><div class="lbl">K(t) Energy</div><div class="val" id="tri-kt" style="color:#FF2255">1.00</div></div>
    </div>

    <p style="color:#525252;font-size:0.75rem;margin-bottom:8px;font-family:'JetBrains Mono',monospace">ENERGY PER STEP</p>
    <div id="trinaryBars" style="max-height:300px;overflow-y:auto"></div>
  </div>

  <!-- API -->
  <div class="card">
    <div class="card-title"><span class="mark m8 mo"></span>Compute Endpoint</div>
    <div class="divider do"></div>
    <div class="formula">GET /api/compute?n=50</div>
    <p style="color:#525252;font-size:0.85rem;margin-top:8px">Returns JSON: { n, Gn, Hn, ratio_Gn_over_n, product_Gn_Hn, inv_e, kappa }</p>
  </div>
</div>

<footer>blackroadquantum.com -- BlackRoad OS, Inc. All rights reserved.</footer>

<script>
const INV_E = 1 / Math.E;
const KAPPA = INV_E - 1;
const tbl = ${tableJSON};

function gn(n){ return Math.pow(n,n+1)/Math.pow(n+1,n); }
function hn(n){ return n/Math.pow(n+1,n); }

function calc(){
  const n = parseFloat(document.getElementById('nInput').value);
  if(isNaN(n)||n<1) return;
  const g=gn(n), h=hn(n), r=g/n;
  document.getElementById('r-n').textContent=n;
  document.getElementById('r-gn').textContent=g.toFixed(10);
  document.getElementById('r-hn').textContent=h.toExponential(8);
  document.getElementById('r-prod').textContent=(g*h).toExponential(8);
  document.getElementById('r-ratio').textContent=r.toFixed(12);
  document.getElementById('r-inv-e').textContent=INV_E.toFixed(12);
  document.getElementById('r-kappa').textContent=KAPPA.toFixed(12);
  document.getElementById('r-gap').textContent=Math.abs(r-INV_E).toExponential(6);
}

function buildTable(){
  const b=document.getElementById('tBody');
  let h='';
  tbl.forEach(row=>{
    h+='<tr><td>'+row.n+'</td><td>'+row.g+'</td><td>'+row.h+'</td><td>'+row.p+'</td><td>'+row.r+'</td></tr>';
  });
  b.innerHTML=h;
}

calc();
buildTable();
document.getElementById('nInput').addEventListener('input', calc);

// --- Trinary Logic ---
let trinarySeq = [];
let trinaryEnergies = [];

function getLambda() { return parseFloat(document.getElementById('lambdaSlider').value); }

document.getElementById('lambdaSlider').addEventListener('input', function() {
  document.getElementById('lambdaVal').textContent = parseFloat(this.value).toFixed(2);
  recalcTrinary();
});

function pushTrinary(val) {
  trinarySeq.push(val);
  recalcTrinary();
}

function resetTrinary() {
  trinarySeq = [];
  trinaryEnergies = [];
  document.getElementById('trinarySeq').textContent = '--';
  document.getElementById('tri-steps').textContent = '0';
  document.getElementById('tri-ct').textContent = '1.00';
  document.getElementById('tri-delta').textContent = '0';
  document.getElementById('tri-kt').textContent = '1.00';
  document.getElementById('trinaryBars').innerHTML = '';
}

function recalcTrinary() {
  const lam = getLambda();
  const seq = trinarySeq;
  trinaryEnergies = [];
  let ct = 1.0; // base creative capacity
  for (let i = 0; i < seq.length; i++) {
    // delta_t = absolute change from previous state (or from 0 if first)
    const prev = i > 0 ? seq[i-1] : 0;
    const delta = Math.abs(seq[i] - prev);
    // C(t) accumulates: each contradiction boosts base by 0.5, affirmative by 0.1, neutral stays
    if (seq[i] === -1) ct += 0.5;
    else if (seq[i] === 1) ct += 0.1;
    const kt = ct * Math.exp(lam * delta);
    trinaryEnergies.push({ step: i+1, val: seq[i], delta, ct: ct, kt });
  }
  // Update display
  const seqStr = seq.map(v => v === 1 ? '+1' : v === 0 ? ' 0' : '-1').join(', ');
  document.getElementById('trinarySeq').textContent = seqStr || '--';
  document.getElementById('tri-steps').textContent = seq.length;
  if (trinaryEnergies.length > 0) {
    const last = trinaryEnergies[trinaryEnergies.length - 1];
    document.getElementById('tri-ct').textContent = last.ct.toFixed(2);
    document.getElementById('tri-delta').textContent = last.delta;
    document.getElementById('tri-kt').textContent = last.kt.toFixed(4);
  }
  // Draw bars
  const maxKt = Math.max(1, ...trinaryEnergies.map(e => e.kt));
  let barsHtml = '';
  trinaryEnergies.forEach(e => {
    const pct = (e.kt / maxKt) * 100;
    const color = e.val === 1 ? '#22cc44' : e.val === 0 ? '#666' : '#FF2255';
    const label = e.val === 1 ? '+1' : e.val === 0 ? ' 0' : '-1';
    barsHtml += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;font-family:JetBrains Mono,monospace;font-size:0.72rem">';
    barsHtml += '<span style="min-width:24px;text-align:right;color:#525252">' + e.step + '</span>';
    barsHtml += '<span style="min-width:24px;color:' + color + '">' + label + '</span>';
    barsHtml += '<div style="height:8px;border-radius:4px;background:' + color + ';width:' + pct + '%;min-width:4px;transition:width 0.2s"></div>';
    barsHtml += '<span style="color:#a3a3a3;min-width:60px">' + e.kt.toFixed(3) + '</span>';
    barsHtml += '</div>';
  });
  document.getElementById('trinaryBars').innerHTML = barsHtml;
}
<\/script>
</body></html>`;
}
__name(page, "page");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

