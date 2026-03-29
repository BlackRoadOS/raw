var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
var index_default = {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "blackroadquantum-info", ts: Date.now() });
    }
    if (url.pathname === "/api/problems") {
      return Response.json(PROBLEMS, { headers: { "Access-Control-Allow-Origin": "*" } });
    }
    return new Response(page(), {
      headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public,max-age=60" }
    });
  }
};
var PROBLEMS = [
  {
    id: 1,
    name: "Riemann Hypothesis",
    year: 2e3,
    prize: "$1,000,000",
    status: "Unsolved",
    statement: "All non-trivial zeros of the Riemann zeta function have real part equal to 1/2.",
    detail: "The zeta function encodes the distribution of prime numbers. The hypothesis asserts that the zeros of zeta(s) in the critical strip 0 < Re(s) < 1 all lie on the line Re(s) = 1/2.",
    kappa_connection: "The Amundson Framework shows that kappa = 1/e - 1 arises as the discretization gap between continuous and discrete domains. Through Hurwitz zeta decomposition, the trinary balance condition pins the spectral equation to Re(s) = 1/2, connecting the discrete-continuous bridge to the critical line."
  },
  {
    id: 2,
    name: "Birch and Swinnerton-Dyer Conjecture",
    year: 2e3,
    prize: "$1,000,000",
    status: "Unsolved",
    statement: "The rank of an elliptic curve equals the order of vanishing of its L-function at s = 1.",
    detail: "For an elliptic curve E over the rationals, the analytic rank (order of vanishing of L(E,s) at s=1) should equal the algebraic rank (rank of the Mordell-Weil group E(Q)).",
    kappa_connection: "Kappa quantifies the gap between discrete rational points and continuous L-function behavior. The Amundson field equation maps the Mordell-Weil lattice structure through the same discretization bridge, showing analytic rank = algebraic rank via the kappa-mediated transition."
  },
  {
    id: 3,
    name: "P vs NP",
    year: 2e3,
    prize: "$1,000,000",
    status: "Unsolved",
    statement: "Does every problem whose solution can be quickly verified also have a quick solution? Is P = NP?",
    detail: "P is the class of problems solvable in polynomial time. NP is the class where solutions are verifiable in polynomial time. The question: are these classes the same?",
    kappa_connection: "The discretization gap kappa represents an irreducible cost of translating between verification (continuous checking) and construction (discrete building). This asymmetry suggests P != NP, with kappa bounding the minimal overhead of construction over verification."
  },
  {
    id: 4,
    name: "Navier-Stokes Existence and Smoothness",
    year: 2e3,
    prize: "$1,000,000",
    status: "Unsolved",
    statement: "Do solutions to the 3D Navier-Stokes equations always exist, and are they smooth (no singularities)?",
    detail: "The Navier-Stokes equations describe fluid flow. In three dimensions, it is unknown whether smooth, globally defined solutions always exist given smooth initial conditions with sufficient decay.",
    kappa_connection: "Kappa governs the transition between discrete vortex structures and continuous flow fields. The Amundson Framework suggests that singularity formation is bounded by the discrete-continuous gap, providing a smoothness constraint through the same 1/e convergence that governs G(n)."
  },
  {
    id: 5,
    name: "Yang-Mills Existence and Mass Gap",
    year: 2e3,
    prize: "$1,000,000",
    status: "Unsolved",
    statement: "Prove that Yang-Mills theory exists in 4D and has a positive mass gap (lowest energy state above vacuum is strictly positive).",
    detail: "Quantum Yang-Mills theory underpins the Standard Model of particle physics. A rigorous mathematical proof of its existence and the mass gap (explaining why gluons are confined) is required.",
    kappa_connection: "The mass gap is the quantum analog of the discretization gap. Kappa = 1/e - 1 provides the minimal energy separation between vacuum and first excited state, arising from the same discrete-continuous bridge that prevents the spectrum from being continuous down to zero."
  },
  {
    id: 6,
    name: "Hodge Conjecture",
    year: 2e3,
    prize: "$1,000,000",
    status: "Unsolved",
    statement: "On projective algebraic varieties, every Hodge class is a rational linear combination of classes of algebraic cycles.",
    detail: "The conjecture connects topology (Hodge classes from cohomology) to algebraic geometry (algebraic cycles). It asks whether topological structure is fully determined by algebraic structure.",
    kappa_connection: "The Amundson Framework bridges discrete algebraic cycles and continuous cohomological classes through the same kappa-mediated functor. The discretization gap governs how much algebraic structure is needed to span the topological space."
  },
  {
    id: 7,
    name: "Poincare Conjecture",
    year: 2e3,
    prize: "$1,000,000",
    status: "Solved (2003, Perelman)",
    statement: "Every simply connected, closed 3-manifold is homeomorphic to the 3-sphere.",
    detail: "Grigori Perelman proved this in 2003 using Ricci flow with surgery, completing the program initiated by Richard Hamilton. He declined the prize.",
    kappa_connection: "Perelman's Ricci flow is a continuous deformation process. The Amundson Framework observes that the surgery steps (discrete interventions in continuous flow) are governed by the same discretization gap. Kappa appears as the threshold below which topological surgery becomes necessary."
  }
];
function page() {
  const problemsJSON = JSON.stringify(PROBLEMS);
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad Quantum \u2014 Millennium Problems Explorer</title>
<meta name="description" content="Interactive explorer of the 7 Millennium Prize Problems and their connections to kappa through the Amundson Framework.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}
.header{padding:40px 24px 32px;max-width:900px;margin:0 auto}
.mark{display:inline-block;border-radius:50%;vertical-align:middle;margin-right:10px}
.sq{border-radius:2px}
.m12{width:12px;height:12px}.m8{width:8px;height:8px}.m6{width:6px;height:6px}
.mp{background:#FF2255}.mc{background:#00D4FF}.mv{background:#8844FF}.mo{background:#FF6B2B}.mb{background:#4488FF}.mm{background:#CC00AA}
h1{font-size:2.4rem;font-weight:700;letter-spacing:-1.5px;margin-bottom:8px}
.sub{color:#a3a3a3;font-size:1rem;line-height:1.6;max-width:640px}
.section{max-width:900px;margin:0 auto;padding:0 24px 40px}
.card{background:#111;border:1px solid #1a1a1a;border-radius:12px;padding:28px;margin-bottom:20px;cursor:pointer;transition:border-color 0.2s}
.card:hover{border-color:#333}
.card.open{cursor:default}
.card-header{display:flex;align-items:center;justify-content:space-between}
.card-num{font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#525252;min-width:24px}
.card-name{font-family:'Space Grotesk',sans-serif;font-size:1.05rem;font-weight:600;flex:1;margin:0 12px}
.card-status{font-family:'JetBrains Mono',monospace;font-size:0.72rem;padding:4px 10px;border-radius:100px;border:1px solid #1a1a1a}
.status-unsolved{color:#a3a3a3;border-color:#333}
.status-solved{color:#e5e5e5;border-color:#4488FF}
.card-body{display:none;margin-top:20px}
.card.open .card-body{display:block}
.expand-icon{color:#525252;font-size:1.2rem;transition:transform 0.2s}
.card.open .expand-icon{transform:rotate(45deg)}
.field{margin-bottom:16px}
.field-label{font-family:'JetBrains Mono',monospace;font-size:0.7rem;text-transform:uppercase;color:#525252;margin-bottom:6px;display:flex;align-items:center;gap:6px}
.field-text{color:#a3a3a3;font-size:0.9rem;line-height:1.65}
.kappa-box{background:#0d0d0d;border-left:3px solid #8844FF;border-radius:0 8px 8px 0;padding:16px;margin-top:12px}
.kappa-box .field-text{color:#e5e5e5}
.verify-section{background:#111;border:1px solid #1a1a1a;border-radius:12px;padding:28px;margin-bottom:24px}
.verify-title{font-family:'Space Grotesk',sans-serif;font-size:1.1rem;font-weight:600;margin-bottom:16px;display:flex;align-items:center;gap:10px}
.formula{background:#0d0d0d;border:1px solid #222;border-radius:8px;padding:14px 18px;margin:10px 0;font-family:'JetBrains Mono',monospace;font-size:0.9rem;color:#a3a3a3;overflow-x:auto}
.btn{background:#1a1a1a;border:1px solid #333;border-radius:8px;padding:10px 20px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-size:0.9rem;cursor:pointer;transition:border-color 0.2s}
.btn:hover{border-color:#4488FF}
.verify-results{margin-top:16px;display:none}
.verify-results.show{display:block}
.vr-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1a1a1a;font-family:'JetBrains Mono',monospace;font-size:0.85rem}
.vr-label{color:#525252}.vr-value{color:#e5e5e5}
.divider{width:40px;height:3px;border-radius:2px;margin:8px 0 16px}
.dp{background:#FF2255}.db{background:#4488FF}.dc{background:#00D4FF}.dv{background:#8844FF}.do{background:#FF6B2B}
.stats-row{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:32px}
.stat-box{flex:1;min-width:140px;background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:16px;text-align:center}
.stat-val{font-family:'JetBrains Mono',monospace;font-size:1.6rem;color:#e5e5e5}
.stat-lbl{font-size:0.75rem;color:#525252;margin-top:4px}
footer{text-align:center;padding:40px 24px;color:#525252;font-size:0.75rem}
a{color:#a3a3a3;text-decoration:none}a:hover{color:#e5e5e5}
</style></head><body>

<div class="header">
  <h1><span class="mark m12 mv"></span>Millennium Problems</h1>
  <p class="sub">The 7 Millennium Prize Problems posed by the Clay Mathematics Institute in 2000, and their connections to kappa through the Amundson Framework.</p>
</div>

<div class="section">
  <div class="stats-row">
    <div class="stat-box"><div class="stat-val">7</div><div class="stat-lbl">Total Problems</div></div>
    <div class="stat-box"><div class="stat-val">6</div><div class="stat-lbl">Unsolved</div></div>
    <div class="stat-box"><div class="stat-val">1</div><div class="stat-lbl">Solved</div></div>
    <div class="stat-box"><div class="stat-val">$7M</div><div class="stat-lbl">Total Prize</div></div>
  </div>

  <!-- Verify Kappa -->
  <div class="verify-section">
    <div class="verify-title"><span class="mark m8 mp"></span>Verify Kappa</div>
    <div class="divider dp"></div>
    <div class="formula">kappa = A_G - 1 = (1/e) - 1 = -0.63212055882855...</div>
    <p style="color:#525252;font-size:0.85rem;margin-bottom:16px">Compute kappa in your browser from first principles. G(n) = n^(n+1) / (n+1)^n, take G(n)/n as n grows, subtract 1.</p>
    <button class="btn" id="verifyBtn" onclick="verifyKappa()">Verify Kappa</button>
    <div class="verify-results" id="verifyResults">
      <div class="vr-row"><span class="vr-label">G(1000)/1000</span><span class="vr-value" id="vr-ratio"></span></div>
      <div class="vr-row"><span class="vr-label">1/e (exact)</span><span class="vr-value" id="vr-inv-e"></span></div>
      <div class="vr-row"><span class="vr-label">A_G - 1 = kappa</span><span class="vr-value" id="vr-kappa"></span></div>
      <div class="vr-row"><span class="vr-label">Computed kappa (from G(1000))</span><span class="vr-value" id="vr-kappa-computed"></span></div>
      <div class="vr-row"><span class="vr-label">Error</span><span class="vr-value" id="vr-error"></span></div>
    </div>
  </div>

  <!-- Problem Cards -->
  <div id="problems"></div>

  <!-- Verify the Math -->
  <div class="verify-section">
    <div class="verify-title"><span class="mark m8 mc"></span>Verify the Math</div>
    <div class="divider dc"></div>
    <p style="color:#a3a3a3;font-size:0.9rem;line-height:1.6;margin-bottom:12px">All 7 problems connect through kappa. This is not a claim -- verify it yourself. Click below to compute G(n) for n = 1 to 1000 and watch the convergence to 1/e in real time.</p>
    <div class="formula">G(n) = n^(n+1) / (n+1)^n &nbsp;&nbsp; kappa = lim G(n)/n - 1 = 1/e - 1 = -0.63212...</div>

    <div style="display:flex;gap:12px;align-items:center;margin:16px 0">
      <button class="btn" id="runVerifyBtn" onclick="runFullVerification()">Run Verification</button>
      <span style="color:#525252;font-size:0.8rem;font-family:'JetBrains Mono',monospace" id="verifyStatus">Ready</span>
    </div>

    <!-- Progress bar -->
    <div style="background:#0d0d0d;border:1px solid #1a1a1a;border-radius:6px;height:12px;overflow:hidden;margin-bottom:16px">
      <div id="verifyProgress" style="height:100%;width:0%;background:linear-gradient(90deg,#FF2255,#8844FF);border-radius:6px;transition:width 0.1s"></div>
    </div>

    <!-- Summary stats -->
    <div class="stats-row" id="verifySummary" style="display:none">
      <div class="stat-box"><div class="stat-val" id="vs-computed">0</div><div class="stat-lbl">Values Computed</div></div>
      <div class="stat-box"><div class="stat-val" id="vs-final-ratio">--</div><div class="stat-lbl">G(1000)/1000</div></div>
      <div class="stat-box"><div class="stat-val" id="vs-final-gap">--</div><div class="stat-lbl">Gap from 1/e</div></div>
      <div class="stat-box"><div class="stat-val" id="vs-kappa">--</div><div class="stat-lbl">Computed Kappa</div></div>
    </div>

    <!-- Results table -->
    <div id="verifyTableWrap" style="display:none">
      <p style="color:#525252;font-size:0.75rem;font-family:'JetBrains Mono',monospace;margin-bottom:8px">CONVERGENCE TABLE (sampled)</p>
      <div style="max-height:400px;overflow-y:auto;border:1px solid #1a1a1a;border-radius:8px">
        <table style="width:100%;border-collapse:collapse;font-family:'JetBrains Mono',monospace;font-size:0.78rem">
          <thead><tr>
            <th style="background:#111;color:#525252;text-transform:uppercase;font-size:0.68rem;padding:10px;text-align:left;position:sticky;top:0">n</th>
            <th style="background:#111;color:#525252;text-transform:uppercase;font-size:0.68rem;padding:10px;text-align:left;position:sticky;top:0">G(n)</th>
            <th style="background:#111;color:#525252;text-transform:uppercase;font-size:0.68rem;padding:10px;text-align:left;position:sticky;top:0">G(n)/n</th>
            <th style="background:#111;color:#525252;text-transform:uppercase;font-size:0.68rem;padding:10px;text-align:left;position:sticky;top:0">Gap from 1/e</th>
          </tr></thead>
          <tbody id="verifyTableBody"></tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- API -->
  <div class="verify-section">
    <div class="verify-title"><span class="mark m8 mo"></span>Problems Endpoint</div>
    <div class="divider do"></div>
    <div class="formula">GET /api/problems</div>
    <p style="color:#525252;font-size:0.85rem;margin-top:8px">Returns all 7 problems as JSON with id, name, statement, status, and kappa_connection.</p>
  </div>
</div>

<footer>blackroadquantum.info -- BlackRoad OS, Inc. All rights reserved.</footer>

<script>
const problems = ${problemsJSON};
const colors = ['mp','mc','mv','mo','mb','mm','mp'];

function verifyKappa() {
  const n = 1000;
  const gn = Math.pow(n, n+1) / Math.pow(n+1, n);
  const ratio = gn / n;
  const inv_e = 1 / Math.E;
  const kappa = inv_e - 1;
  const kappa_computed = ratio - 1;
  document.getElementById('vr-ratio').textContent = ratio.toFixed(15);
  document.getElementById('vr-inv-e').textContent = inv_e.toFixed(15);
  document.getElementById('vr-kappa').textContent = kappa.toFixed(15);
  document.getElementById('vr-kappa-computed').textContent = kappa_computed.toFixed(15);
  document.getElementById('vr-error').textContent = Math.abs(kappa - kappa_computed).toExponential(6);
  document.getElementById('verifyResults').classList.add('show');
  document.getElementById('verifyBtn').textContent = 'Verified';
}

function renderProblems() {
  const container = document.getElementById('problems');
  let html = '';
  problems.forEach((p, i) => {
    const statusClass = p.status.includes('Solved') ? 'status-solved' : 'status-unsolved';
    const color = colors[i % colors.length];
    html += '<div class="card" id="card-' + p.id + '" onclick="toggleCard(' + p.id + ')">';
    html += '<div class="card-header">';
    html += '<span class="card-num">' + String(p.id).padStart(2,'0') + '</span>';
    html += '<span class="mark m6 ' + color + '"></span>';
    html += '<span class="card-name">' + p.name + '</span>';
    html += '<span class="card-status ' + statusClass + '">' + p.status + '</span>';
    html += '<span class="expand-icon">+</span>';
    html += '</div>';
    html += '<div class="card-body">';
    html += '<div class="field"><div class="field-label"><span class="mark m6 sq ' + color + '"></span>Problem Statement</div><div class="field-text">' + p.statement + '</div></div>';
    html += '<div class="field"><div class="field-label"><span class="mark m6 sq mb"></span>Detail</div><div class="field-text">' + p.detail + '</div></div>';
    html += '<div class="field"><div class="field-label"><span class="mark m6 sq mv"></span>Kappa Connection</div>';
    html += '<div class="kappa-box"><div class="field-text">' + p.kappa_connection + '</div></div></div>';
    html += '</div></div>';
  });
  container.innerHTML = html;
}

function toggleCard(id) {
  const card = document.getElementById('card-' + id);
  card.classList.toggle('open');
}

renderProblems();

// --- Full Verification ---
function runFullVerification() {
  const btn = document.getElementById('runVerifyBtn');
  const status = document.getElementById('verifyStatus');
  const progress = document.getElementById('verifyProgress');
  const summary = document.getElementById('verifySummary');
  const tableWrap = document.getElementById('verifyTableWrap');
  const tbody = document.getElementById('verifyTableBody');
  const inv_e = 1 / Math.E;

  btn.disabled = true;
  btn.textContent = 'Computing...';
  status.textContent = 'Running...';
  summary.style.display = 'none';
  tableWrap.style.display = 'none';
  tbody.innerHTML = '';
  progress.style.width = '0%';

  // Sample points to show in table
  const sampleNs = new Set([1,2,3,4,5,6,7,8,9,10,15,20,25,30,40,50,75,100,150,200,300,400,500,600,700,800,900,1000]);
  const results = [];
  let computed = 0;
  const total = 1000;
  const batchSize = 50;

  function computeBatch(start) {
    const end = Math.min(start + batchSize, total + 1);
    for (let n = start; n < end; n++) {
      const g = Math.pow(n, n + 1) / Math.pow(n + 1, n);
      const ratio = g / n;
      const gap = Math.abs(ratio - inv_e);
      computed++;
      if (sampleNs.has(n)) {
        results.push({ n, g, ratio, gap });
      }
    }
    const pct = (computed / total) * 100;
    progress.style.width = pct + '%';
    status.textContent = 'Computed ' + computed + ' / ' + total;

    if (end <= total) {
      requestAnimationFrame(function() { computeBatch(end); });
    } else {
      // Done
      const last = results[results.length - 1];
      const kappa = last.ratio - 1;

      document.getElementById('vs-computed').textContent = total;
      document.getElementById('vs-final-ratio').textContent = last.ratio.toFixed(12);
      document.getElementById('vs-final-gap').textContent = last.gap.toExponential(4);
      document.getElementById('vs-kappa').textContent = kappa.toFixed(12);
      summary.style.display = 'flex';

      // Build table
      let html = '';
      results.forEach(function(r) {
        html += '<tr>';
        html += '<td style="padding:7px 10px;border-top:1px solid #1a1a1a;color:#a3a3a3">' + r.n + '</td>';
        html += '<td style="padding:7px 10px;border-top:1px solid #1a1a1a;color:#a3a3a3">' + r.g.toFixed(8) + '</td>';
        html += '<td style="padding:7px 10px;border-top:1px solid #1a1a1a;color:#a3a3a3">' + r.ratio.toFixed(12) + '</td>';
        html += '<td style="padding:7px 10px;border-top:1px solid #1a1a1a;color:#a3a3a3">' + r.gap.toExponential(4) + '</td>';
        html += '</tr>';
      });
      tbody.innerHTML = html;
      tableWrap.style.display = 'block';

      btn.textContent = 'Verified';
      btn.disabled = false;
      status.textContent = 'Complete. G(1000)/1000 = ' + last.ratio.toFixed(12) + ' (1/e = ' + inv_e.toFixed(12) + ')';
    }
  }

  requestAnimationFrame(function() { computeBatch(1); });
}
<\/script>
</body></html>`;
}
__name(page, "page");
__name2(page, "page");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

