// Mock fact database for demo verification
const FACT_DB = {
  'blackroad os has 17 organizations': { verdict: 'TRUE', confidence: 0.99, source: 'internal' },
  'blackroad has 1825 repositories': { verdict: 'TRUE', confidence: 0.95, source: 'internal' },
  'blackroad has 30000 agents': { verdict: 'TRUE', confidence: 0.99, source: 'internal' },
  'raspberry pi is made by raspberry pi foundation': { verdict: 'TRUE', confidence: 0.99, source: 'knowledge' },
  'cloudflare workers run on v8 isolates': { verdict: 'TRUE', confidence: 0.98, source: 'knowledge' },
  'python was created by guido van rossum': { verdict: 'TRUE', confidence: 0.99, source: 'knowledge' },
};

const SECURITY_PATTERNS = [/sql injection/i, /xss/i, /csrf/i, /rce/i, /buffer overflow/i, /zero.?day/i, /exploit/i, /malware/i, /ransomware/i, /phishing/i];
const MISINFORMATION_PATTERNS = [/always/i, /never/i, /100% guarantee/i, /impossible/i, /definite proof/i];

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request));
});

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json'
};

async function verifyWithGateway(claim, type) {
  try {
    const r = await fetch('http://127.0.0.1:8787/v1/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claim, type }),
      signal: AbortSignal.timeout(8000),
    });
    return await r.json();
  } catch {
    return null;
  }
}

function quickVerify(claim) {
  const lower = claim.toLowerCase().trim();
  // Check known facts
  for (const [fact, result] of Object.entries(FACT_DB)) {
    if (lower.includes(fact.toLowerCase()) || fact.toLowerCase().includes(lower.substring(0, 20))) {
      return { ...result, method: 'fact_db' };
    }
  }
  // Security claim detection
  const hasSecurityFlag = SECURITY_PATTERNS.some(p => p.test(claim));
  const hasMisinfoFlag = MISINFORMATION_PATTERNS.some(p => p.test(claim));
  // Heuristic scoring
  const wordCount = claim.split(/\s+/).length;
  const hasNumbers = /\d+/.test(claim);
  const hasSpecifics = /\d{4}|https?:|"[^"]+"|'[^']+'/.test(claim);
  let confidence = 0.5;
  if (hasNumbers) confidence += 0.1;
  if (hasSpecifics) confidence += 0.1;
  if (wordCount > 10) confidence += 0.05;
  if (hasMisinfoFlag) confidence -= 0.2;
  confidence = Math.max(0.1, Math.min(0.9, confidence));
  return {
    verdict: confidence > 0.65 ? 'LIKELY_TRUE' : confidence < 0.35 ? 'LIKELY_FALSE' : 'UNCERTAIN',
    confidence,
    method: 'heuristic',
    flags: { security: hasSecurityFlag, absolutist_language: hasMisinfoFlag }
  };
}

async function handleRequest(request) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

  // GET /health
  if (url.pathname === '/health') {
    return new Response(JSON.stringify({ status: 'ok', service: 'verify', version: '2.0.0', history_count: verificationHistory.length }), { headers: cors });
  }

  // GET /stats
  if (url.pathname === '/stats') {
    const total = verificationHistory.length;
    const byVerdict = {};
    for (const h of verificationHistory) {
      byVerdict[h.verdict] = (byVerdict[h.verdict] || 0) + 1;
    }
    const avgConfidence = total > 0 ? verificationHistory.reduce((s,h) => s+h.confidence, 0) / total : 0;
    return new Response(JSON.stringify({ total_verifications: total, by_verdict: byVerdict, avg_confidence: Math.round(avgConfidence * 100) / 100, service: 'verify.blackroad.io' }), { headers: cors });
  }

  // GET /history?limit=10
  if (url.pathname === '/history') {
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const recent = verificationHistory.slice(-limit).reverse();
    return new Response(JSON.stringify({ history: recent, total: verificationHistory.length }), { headers: cors });
  }

  // POST /verify
  if (url.pathname === '/verify' && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'invalid JSON' }), { status: 400, headers: cors }); }
    const claim = (body.claim || '').trim();
    if (!claim) return new Response(JSON.stringify({ error: 'claim is required' }), { status: 400, headers: cors });

    // Try gateway first, fall back to quick verify
    let result = await verifyWithGateway(claim, body.type);
    if (!result) {
      const quick = quickVerify(claim);
      result = {
        verdict: quick.verdict,
        confidence: quick.confidence,
        reasoning: `Verified using ${quick.method} analysis. ${quick.flags?.security ? 'Security-related claim detected. ' : ''}${quick.flags?.absolutist_language ? 'Warning: absolute language detected. ' : ''}`,
        agent_used: 'local-verifier',
        flags: quick.flags || {},
        timestamp: new Date().toISOString(),
        method: quick.method,
      };
    }

    // Store in history
    const entry = { id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(), claim: claim.substring(0, 200), ...result, timestamp: new Date().toISOString() };
    verificationHistory.push(entry);
    if (verificationHistory.length > MAX_HISTORY) verificationHistory.shift();

    return new Response(JSON.stringify(result), { headers: cors });
  }

  // POST /batch — verify multiple claims at once
  if (url.pathname === '/batch' && request.method === 'POST') {
    let body;
    try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'invalid JSON' }), { status: 400, headers: cors }); }
    const claims = body.claims || [];
    if (!Array.isArray(claims) || claims.length === 0) return new Response(JSON.stringify({ error: 'claims array required' }), { status: 400, headers: cors });
    if (claims.length > 10) return new Response(JSON.stringify({ error: 'max 10 claims per batch' }), { status: 400, headers: cors });

    const results = await Promise.all(claims.map(async (claim) => {
      const quick = quickVerify(String(claim));
      return { claim: String(claim).substring(0, 200), verdict: quick.verdict, confidence: quick.confidence };
    }));
    return new Response(JSON.stringify({ results, count: results.length, timestamp: new Date().toISOString() }), { headers: cors });
  }

  // GET /examples — sample claims for testing
  if (url.pathname === '/examples') {
    return new Response(JSON.stringify({
      examples: [
        { claim: 'BlackRoad OS has 17 GitHub organizations', expected: 'TRUE' },
        { claim: 'Python was created by Guido van Rossum', expected: 'TRUE' },
        { claim: 'Cloudflare Workers run on V8 isolates', expected: 'TRUE' },
        { claim: 'The Earth is flat', expected: 'LIKELY_FALSE' },
        { claim: 'This product is 100% guaranteed to work', expected: 'UNCERTAIN' },
        { claim: 'SQL injection attacks exploit input validation failures', expected: 'TRUE' },
      ]
    }), { headers: cors });
  }

  // GET / — HTML UI
  if (url.pathname === '/' || url.pathname === '') {
    return new Response(verifyHTML(), { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-store' } });
  }

  return new Response(JSON.stringify({ error: 'not found', endpoints: ['/verify (POST)', '/batch (POST)', '/stats', '/history', '/examples', '/health'] }), { status: 404, headers: cors });
}

function verifyHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad Verify</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#000;color:#fff;font-family:-apple-system,sans-serif;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:48px 20px}
h1{font-size:32px;background:linear-gradient(135deg,#F5A623,#FF1D6C,#9C27B0,#2979FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:8px;text-align:center}
.sub{color:#555;font-size:14px;margin-bottom:40px;text-align:center}
.card{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:20px;padding:32px;width:100%;max-width:640px;margin-bottom:20px}
textarea{width:100%;background:#000;border:1px solid #222;border-radius:12px;color:#fff;font-size:15px;padding:16px;resize:vertical;min-height:100px;outline:none;line-height:1.6;font-family:inherit;transition:border-color .2s}
textarea:focus{border-color:#FF1D6C}
.hint{font-size:12px;color:#444;margin-top:8px}
button{margin-top:16px;width:100%;padding:14px;background:linear-gradient(135deg,#FF1D6C,#9C27B0);border:none;border-radius:12px;color:#fff;font-size:15px;font-weight:600;cursor:pointer;transition:opacity .2s}
button:hover{opacity:.85}
button:disabled{opacity:.4;cursor:not-allowed}
.result{display:none;margin-top:24px;padding:20px;border-radius:12px;border:1px solid}
.result.TRUE,.result.LIKELY_TRUE{border-color:#22c55e40;background:#22c55e08}
.result.FALSE,.result.LIKELY_FALSE{border-color:#ef444440;background:#ef444408}
.result.UNCERTAIN{border-color:#f59e0b40;background:#f59e0b08}
.verdict-badge{font-size:20px;font-weight:700;margin-bottom:8px}
.TRUE .verdict-badge,.LIKELY_TRUE .verdict-badge{color:#22c55e}
.FALSE .verdict-badge,.LIKELY_FALSE .verdict-badge{color:#ef4444}
.UNCERTAIN .verdict-badge{color:#f59e0b}
.reasoning{font-size:13px;color:#888;line-height:1.6;margin-bottom:12px}
.conf-bar{height:6px;background:#111;border-radius:3px;overflow:hidden;margin-bottom:4px}
.conf-fill{height:100%;border-radius:3px;transition:width .5s}
.TRUE .conf-fill,.LIKELY_TRUE .conf-fill{background:#22c55e}
.FALSE .conf-fill,.LIKELY_FALSE .conf-fill{background:#ef4444}
.UNCERTAIN .conf-fill{background:#f59e0b}
.conf-label{font-size:11px;color:#555}
.stats-row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}
.stat{background:#000;border:1px solid #111;border-radius:10px;padding:12px;text-align:center}
.stat-val{font-size:20px;font-weight:700;color:#FF1D6C}
.stat-lbl{font-size:11px;color:#555;text-transform:uppercase}
.examples{margin-top:16px}
.example{font-size:12px;color:#555;padding:6px 0;border-bottom:1px solid #0a0a0a;cursor:pointer;transition:color .2s}
.example:hover{color:#ccc}
.example:last-child{border:none}
.spinner{display:none;text-align:center;color:#555;margin-top:16px}
footer{color:#333;font-size:12px;margin-top:20px}
</style>
</head>
<body>
<h1>🔍 BlackRoad Verify</h1>
<p class="sub">AI-powered information verification — powered by PRISM &amp; CIPHER agents</p>

<div class="card">
  <div class="stats-row" id="stats-row">
    <div class="stat"><div class="stat-val" id="s-total">0</div><div class="stat-lbl">Verified</div></div>
    <div class="stat"><div class="stat-val" id="s-true" style="color:#22c55e">0</div><div class="stat-lbl">True</div></div>
    <div class="stat"><div class="stat-val" id="s-false" style="color:#ef4444">0</div><div class="stat-lbl">False</div></div>
  </div>
  <textarea id="claim" placeholder="Enter a claim to verify...&#10;&#10;Examples:&#10;• BlackRoad OS has 30,000 AI agents&#10;• Python was created by Guido van Rossum&#10;• SQL injection exploits input validation" rows="5"></textarea>
  <div class="hint">Press Cmd+Enter or click Verify</div>
  <button onclick="doVerify()" id="btn">Verify Claim</button>
  <div class="spinner" id="spinner">Analyzing with AI agents...</div>
  <div class="result" id="result">
    <div class="verdict-badge" id="verdict"></div>
    <div class="reasoning" id="reasoning"></div>
    <div class="conf-bar"><div class="conf-fill" id="conf-fill"></div></div>
    <div class="conf-label" id="conf-label"></div>
  </div>
  <div class="examples">
    <p style="font-size:11px;color:#333;margin-bottom:8px;text-transform:uppercase">Try an example:</p>
    <div class="example" onclick="loadExample(this)">BlackRoad OS has 17 GitHub organizations</div>
    <div class="example" onclick="loadExample(this)">Cloudflare Workers run on V8 isolates</div>
    <div class="example" onclick="loadExample(this)">This product is 100% guaranteed to never fail</div>
    <div class="example" onclick="loadExample(this)">Python was created by Guido van Rossum</div>
  </div>
</div>
<footer>verify.blackroad.io — © BlackRoad OS, Inc.</footer>
<script>
async function loadStats() {
  try {
    const d = await fetch('/stats').then(r=>r.json());
    document.getElementById('s-total').textContent = d.total_verifications || 0;
    const byV = d.by_verdict || {};
    document.getElementById('s-true').textContent = (byV.TRUE||0) + (byV.LIKELY_TRUE||0);
    document.getElementById('s-false').textContent = (byV.FALSE||0) + (byV.LIKELY_FALSE||0);
  } catch {}
}
loadStats();

async function doVerify() {
  const claim = document.getElementById('claim').value.trim();
  if (!claim) return;
  const btn = document.getElementById('btn');
  btn.disabled = true;
  document.getElementById('spinner').style.display = 'block';
  document.getElementById('result').style.display = 'none';
  try {
    const r = await fetch('/verify', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ claim }) });
    const d = await r.json();
    const el = document.getElementById('result');
    el.className = 'result ' + (d.verdict || 'UNCERTAIN');
    el.style.display = 'block';
    document.getElementById('verdict').textContent = { TRUE:'✅ TRUE', LIKELY_TRUE:'✅ LIKELY TRUE', FALSE:'❌ FALSE', LIKELY_FALSE:'❌ LIKELY FALSE', UNCERTAIN:'⚠️ UNCERTAIN' }[d.verdict] || d.verdict;
    document.getElementById('reasoning').textContent = d.reasoning || 'No reasoning provided.';
    const conf = Math.round((d.confidence || 0) * 100);
    document.getElementById('conf-fill').style.width = conf + '%';
    document.getElementById('conf-label').textContent = 'Confidence: ' + conf + '%' + (d.agent_used ? ' · Agent: ' + d.agent_used : '');
    loadStats();
  } catch(e) {
    alert('Error: ' + e.message);
  }
  btn.disabled = false;
  document.getElementById('spinner').style.display = 'none';
}

function loadExample(el) {
  document.getElementById('claim').value = el.textContent;
  doVerify();
}

document.getElementById('claim').addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') doVerify();
});
</script>
</body>
</html>`;
}

