var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (url.pathname === "/health") return Response.json({ status: "ok", service: "roadcoin", ts: Date.now() });
    if (url.pathname === "/api/balance") {
      const wallet = url.searchParams.get("wallet") || "default";
      return Response.json({ wallet, balance: 1e3, currency: "RDC", note: "Balance is stored client-side in localStorage" }, { headers: CORS });
    }
    if (url.pathname === "/api/send" && req.method === "POST") {
      try {
        const body = await req.json();
        if (!body.to || !body.amount) return Response.json({ error: "Missing to or amount" }, { status: 400, headers: CORS });
        return Response.json({ ok: true, from: body.from || "anonymous", to: body.to, amount: body.amount, txId: crypto.randomUUID(), ts: Date.now() }, { headers: CORS });
      } catch {
        return Response.json({ error: "Invalid JSON" }, { status: 400, headers: CORS });
      }
    }
    return new Response(renderPage(), { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
function renderPage() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RoadCoin - Utility Compute Credits</title>
<meta name="description" content="RoadCoin (RDC): Earn, spend, stake, and mine utility compute credits on the BlackRoad network. Browser mining, node hosting rewards, staking returns.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}

.container{max-width:760px;margin:0 auto;padding:40px 24px 80px}

header{margin-bottom:32px}
header h1{font-size:2.2rem;font-weight:700;letter-spacing:-1px;margin-bottom:4px}
header p{color:#a3a3a3;font-size:0.9rem}
.marks{margin-bottom:12px}
.mark{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}

.decorative-bar{height:3px;border-radius:2px;background:linear-gradient(90deg,#FF2255,#FF6B2B,#CC00AA,#8844FF,#4488FF,#00D4FF);margin-bottom:32px}

.wallet-card{background:#111;border:1px solid #1a1a1a;border-radius:14px;padding:32px;margin-bottom:24px;text-align:center}
.wallet-id{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252;margin-bottom:20px;word-break:break-all}
.balance-label{font-size:0.75rem;color:#525252;text-transform:uppercase;letter-spacing:1.5px;font-family:'JetBrains Mono',monospace;margin-bottom:8px}
.balance{font-family:'Space Grotesk',sans-serif;font-size:3.5rem;font-weight:800;letter-spacing:-2px}
.balance-sub{color:#a3a3a3;font-size:0.85rem;margin-top:4px}

.progress-bar{height:6px;border-radius:3px;background:#1a1a1a;margin:20px 0 0;overflow:hidden;position:relative}
.progress-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,#FF2255,#FF6B2B,#CC00AA,#8844FF,#4488FF,#00D4FF);transition:width 0.5s ease}

/* Mining section */
.mining-card{background:#111;border:1px solid #1a1a1a;border-radius:14px;padding:24px;margin-bottom:24px;text-align:center}
.mining-card h2{font-size:1.1rem;font-weight:600;margin-bottom:12px}
.mining-status{font-family:'JetBrains Mono',monospace;font-size:0.8rem;color:#525252;margin-bottom:16px}
.mining-spinner{display:inline-block;width:20px;height:20px;border:2px solid #252525;border-top-color:#00D4FF;border-radius:50%;margin-right:8px;vertical-align:middle}
.mining-spinner.active{animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.mining-toggle{background:#141414;border:1px solid #00D4FF40;border-radius:8px;padding:12px 32px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.95rem;cursor:pointer;transition:border-color 0.2s}
.mining-toggle:hover{border-color:#00D4FF}
.mining-toggle.mining{border-color:#00D4FF;box-shadow:0 0 12px #00D4FF20}
.mining-rate{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#525252;margin-top:10px}

/* Earn methods */
.earn-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px}
.earn-card{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:16px;cursor:pointer;transition:border-color 0.2s;text-align:center}
.earn-card:hover{border-color:#4488FF}
.earn-card .earn-icon{width:10px;height:10px;border-radius:50%;margin:0 auto 8px;display:block}
.earn-card .earn-title{font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.9rem;margin-bottom:4px}
.earn-card .earn-amt{font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#00D4FF}
.earn-card .earn-desc{font-size:0.7rem;color:#525252;margin-top:4px}

/* Spending */
.spend-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:24px}
.spend-card{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:16px;cursor:pointer;transition:border-color 0.2s;text-align:center}
.spend-card:hover{border-color:#FF2255}
.spend-card .spend-title{font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.8rem;margin-bottom:4px}
.spend-card .spend-cost{font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#FF2255}

/* Staking */
.stake-card{background:#111;border:1px solid #1a1a1a;border-radius:14px;padding:24px;margin-bottom:24px}
.stake-card h2{font-size:1rem;font-weight:600;margin-bottom:16px;color:#a3a3a3}
.stake-row{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap}
.stake-row label{display:block;font-size:0.7rem;color:#525252;font-family:'JetBrains Mono',monospace;text-transform:uppercase;margin-bottom:4px}
.stake-row input,.stake-row select{background:#0a0a0a;border:1px solid #252525;border-radius:8px;padding:10px 12px;color:#e5e5e5;font-family:'Inter',sans-serif;font-size:0.9rem;outline:none;width:140px}
.stake-row input:focus,.stake-row select:focus{border-color:#8844FF}
.stake-btn{background:#141414;border:1px solid #8844FF40;border-radius:8px;padding:10px 20px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.9rem;cursor:pointer;transition:border-color 0.2s}
.stake-btn:hover{border-color:#8844FF}
.stake-info{margin-top:12px;font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#525252}
.stake-active{margin-top:16px}
.stake-item{background:#0a0a0a;border-radius:8px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}
.stake-item .s-info{font-size:0.8rem}
.stake-item .s-return{font-family:'JetBrains Mono',monospace;font-size:0.8rem;color:#8844FF}

/* Send + Tip */
.section{background:#111;border:1px solid #1a1a1a;border-radius:14px;padding:24px;margin-bottom:24px}
.section h2{font-size:1rem;font-weight:600;margin-bottom:16px;color:#a3a3a3}
.section label{display:block;font-size:0.75rem;color:#525252;font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;margin-top:12px}
.section label:first-of-type{margin-top:0}
.section input{width:100%;background:#0a0a0a;border:1px solid #252525;border-radius:8px;padding:10px 12px;color:#e5e5e5;font-family:'Inter',sans-serif;font-size:0.9rem;outline:none}
.section input:focus{border-color:#4488FF}
.send-btn{width:100%;margin-top:16px;background:#141414;border:1px solid #252525;border-radius:8px;padding:12px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.9rem;cursor:pointer;transition:border-color 0.2s}
.send-btn:hover{border-color:#FF2255}

/* Tx filter tabs */
.tx-tabs{display:flex;gap:8px;margin-bottom:16px}
.tx-tab{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:6px;padding:6px 14px;font-family:'JetBrains Mono',monospace;font-size:0.7rem;cursor:pointer;color:#525252;transition:all 0.15s}
.tx-tab.active{border-color:#4488FF;color:#e5e5e5}
.tx-tab:hover{border-color:#4488FF40}

.tx{padding:12px 0;border-bottom:1px solid #1a1a1a;display:flex;justify-content:space-between;align-items:center}
.tx:last-child{border-bottom:none}
.tx-info{flex:1}
.tx-type{font-size:0.8rem;font-weight:600}
.tx-detail{font-size:0.75rem;color:#525252;font-family:'JetBrains Mono',monospace;margin-top:2px}
.tx-amount{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:0.95rem}
.tx-amount.positive{color:#e5e5e5}
.tx-amount.negative{color:#a3a3a3}
.tx-dot{width:8px;height:8px;border-radius:2px;margin-right:12px;flex-shrink:0}
.tx-cat{display:inline-block;padding:1px 6px;border-radius:3px;font-family:'JetBrains Mono',monospace;font-size:0.6rem;background:#1a1a1a;color:#525252;margin-top:3px}

#no-tx{color:#525252;font-size:0.85rem;text-align:center;padding:20px 0}

footer{text-align:center;padding:20px;color:#525252;font-size:0.7rem;font-family:'JetBrains Mono',monospace}
</style></head><body>

<div class="container">
  <header>
    <div class="marks">
      <span class="mark" style="background:#FF2255"></span>
      <span class="mark" style="background:#FF6B2B"></span>
      <span class="mark" style="background:#CC00AA"></span>
      <span class="mark" style="background:#8844FF"></span>
      <span class="mark" style="background:#4488FF"></span>
      <span class="mark" style="background:#00D4FF"></span>
    </div>
    <h1>RoadCoin Wallet</h1>
    <p>Utility compute credits for the BlackRoad network</p>
  </header>
  <div class="decorative-bar"></div>

  <div class="wallet-card">
    <div class="wallet-id" id="wallet-id"></div>
    <div class="balance-label">Balance</div>
    <div class="balance" id="balance">0</div>
    <div class="balance-sub"><span id="tx-count">0</span> transactions</div>
    <div class="progress-bar"><div class="progress-fill" id="progress" style="width:0%"></div></div>
  </div>

  <!-- Browser Mining -->
  <div class="mining-card">
    <h2>Browser Mining</h2>
    <div class="mining-status" id="mining-status">
      <span class="mining-spinner" id="mining-spinner"></span>
      <span id="mining-text">Mining paused</span>
    </div>
    <button class="mining-toggle" id="mining-btn" onclick="toggleMining()">Start Mining</button>
    <div class="mining-rate">+1 RDC / 60 seconds while page is open</div>
  </div>

  <!-- Earn Methods -->
  <div class="section" style="padding:20px">
    <h2>Earn RoadCoin</h2>
    <div class="earn-grid">
      <div class="earn-card" onclick="earnAction('node')">
        <span class="earn-icon" style="background:#00D4FF"></span>
        <div class="earn-title">Host a Node</div>
        <div class="earn-amt">+100 RDC/day</div>
        <div class="earn-desc">Run a BlackRoad fleet node</div>
      </div>
      <div class="earn-card" onclick="earnAction('content')">
        <span class="earn-icon" style="background:#8844FF"></span>
        <div class="earn-title">Create Content</div>
        <div class="earn-amt">+50 RDC/post</div>
        <div class="earn-desc">Publish to the network</div>
      </div>
      <div class="earn-card" onclick="earnAction('refer')">
        <span class="earn-icon" style="background:#FF6B2B"></span>
        <div class="earn-title">Refer a Friend</div>
        <div class="earn-amt">+200 RDC</div>
        <div class="earn-desc">Share your referral link</div>
      </div>
      <div class="earn-card" onclick="earnAction('mine')">
        <span class="earn-icon" style="background:#4488FF"></span>
        <div class="earn-title">Quick Mine</div>
        <div class="earn-amt">+10 RDC</div>
        <div class="earn-desc">One-click mining reward</div>
      </div>
    </div>
  </div>

  <!-- Spend -->
  <div class="section" style="padding:20px">
    <h2>Spend RoadCoin</h2>
    <div class="spend-grid">
      <div class="spend-card" onclick="spendAction('inference',100)">
        <div class="spend-title">Premium Inference</div>
        <div class="spend-cost">100 RDC</div>
      </div>
      <div class="spend-card" onclick="spendAction('priority',50)">
        <div class="spend-title">Priority Queue</div>
        <div class="spend-cost">50 RDC</div>
      </div>
      <div class="spend-card" onclick="spendAction('tip',0)">
        <div class="spend-title">Tip Creator</div>
        <div class="spend-cost">Custom</div>
      </div>
    </div>
  </div>

  <!-- Staking -->
  <div class="stake-card">
    <h2>Stake RDC (5% Return)</h2>
    <div class="stake-row">
      <div>
        <label>Amount</label>
        <input type="number" id="stake-amount" placeholder="0" min="1">
      </div>
      <div>
        <label>Lock Period</label>
        <select id="stake-days">
          <option value="7">7 days</option>
          <option value="30">30 days</option>
          <option value="90">90 days</option>
        </select>
      </div>
      <button class="stake-btn" onclick="stakeRDC()">Stake</button>
    </div>
    <div class="stake-info" id="stake-preview">Select amount and lock period to see projected return</div>
    <div class="stake-active" id="stake-active"></div>
  </div>

  <!-- Send / Tip -->
  <div class="section" id="send-section">
    <h2>Send RoadCoin</h2>
    <label>Recipient Address</label>
    <input type="text" id="send-to" placeholder="e.g. road_alice_0x3f...">
    <label>Amount (RDC)</label>
    <input type="number" id="send-amount" placeholder="0" min="1">
    <button class="send-btn" onclick="send()">Send</button>
  </div>

  <!-- Transaction History -->
  <div class="section">
    <h2>Transaction History</h2>
    <div class="tx-tabs">
      <div class="tx-tab active" data-filter="all" onclick="setFilter('all',this)">All</div>
      <div class="tx-tab" data-filter="earn" onclick="setFilter('earn',this)">Earn</div>
      <div class="tx-tab" data-filter="spend" onclick="setFilter('spend',this)">Spend</div>
      <div class="tx-tab" data-filter="tip" onclick="setFilter('tip',this)">Tip</div>
      <div class="tx-tab" data-filter="send" onclick="setFilter('send',this)">Send</div>
      <div class="tx-tab" data-filter="stake" onclick="setFilter('stake',this)">Stake</div>
    </div>
    <div id="tx-list"><div id="no-tx">No transactions yet. Earn or send some RDC.</div></div>
  </div>
</div>

<footer>roadcoin.io -- BlackRoad OS, Inc. -- Utility compute credits stored in your browser</footer>

<script>
let wallet = localStorage.getItem('rdc_wallet');
if (!wallet) { wallet = 'road_' + crypto.randomUUID().replace(/-/g,'').slice(0,16); localStorage.setItem('rdc_wallet', wallet); }
document.getElementById('wallet-id').textContent = wallet;

let balance = parseInt(localStorage.getItem('rdc_balance') || '1000', 10);
let txs = JSON.parse(localStorage.getItem('rdc_txs') || '[]');
let stakes = JSON.parse(localStorage.getItem('rdc_stakes') || '[]');
let mining = false;
let miningInterval = null;
let miningCount = parseInt(localStorage.getItem('rdc_mined') || '0', 10);
let txFilter = 'all';

if (txs.length === 0) {
  txs.push({ type: 'earn', category: 'earn', from: 'network', to: wallet, amount: 1000, ts: Date.now(), id: crypto.randomUUID().slice(0,8), note: 'Welcome bonus' });
  saveTxs();
}

function saveBalance() { localStorage.setItem('rdc_balance', balance.toString()); }
function saveTxs() { localStorage.setItem('rdc_txs', JSON.stringify(txs)); }
function saveStakes() { localStorage.setItem('rdc_stakes', JSON.stringify(stakes)); }

function addTx(type, category, amount, note) {
  txs.push({ type, category: category || type, from: type === 'send' || type === 'spend' || type === 'stake' ? wallet : 'network', to: wallet, amount, ts: Date.now(), id: crypto.randomUUID().slice(0,8), note: note || '' });
  saveTxs();
}

function updateUI() {
  // Check matured stakes
  checkStakes();
  document.getElementById('balance').textContent = balance.toLocaleString() + ' RDC';
  document.getElementById('tx-count').textContent = txs.length;
  const pct = Math.min((balance / 10000) * 100, 100);
  document.getElementById('progress').style.width = pct + '%';
  renderTxs();
  renderStakes();
}

const TX_COLORS = { earn: '#00D4FF', send: '#FF2255', spend: '#FF6B2B', tip: '#CC00AA', stake: '#8844FF', receive: '#4488FF', 'stake-return': '#8844FF' };

function setFilter(f, el) {
  txFilter = f;
  document.querySelectorAll('.tx-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderTxs();
}

function renderTxs() {
  const el = document.getElementById('tx-list');
  const filtered = txFilter === 'all' ? txs : txs.filter(t => t.category === txFilter || t.type === txFilter);
  if (filtered.length === 0) { el.innerHTML = '<div id="no-tx">No transactions in this category.</div>'; return; }
  let html = '';
  const sorted = [...filtered].reverse();
  for (const tx of sorted) {
    const c = TX_COLORS[tx.category || tx.type] || '#8844FF';
    const isDebit = tx.type === 'send' || tx.type === 'spend' || tx.type === 'stake';
    const sign = isDebit ? '-' : '+';
    const cls = isDebit ? 'negative' : 'positive';
    const detail = tx.note || (tx.type === 'send' ? 'To: ' + tx.to : tx.type === 'earn' ? 'Mining reward' : 'From: ' + tx.from);
    html += '<div class="tx">' +
      '<div class="tx-dot" style="background:' + c + '"></div>' +
      '<div class="tx-info">' +
        '<div class="tx-type">' + tx.type.charAt(0).toUpperCase() + tx.type.slice(1) + '</div>' +
        '<div class="tx-detail">' + escHtml(detail) + ' -- ' + new Date(tx.ts).toLocaleTimeString() + '</div>' +
        '<span class="tx-cat">' + (tx.category || tx.type) + '</span>' +
      '</div>' +
      '<div class="tx-amount ' + cls + '">' + sign + tx.amount + ' RDC</div>' +
    '</div>';
  }
  el.innerHTML = html;
}

// Earn actions
function earnAction(type) {
  const amounts = { node: 100, content: 50, refer: 200, mine: 10 };
  const notes = { node: 'Node hosting daily reward', content: 'Content creation reward', refer: 'Referral bonus', mine: 'Quick mine reward' };
  const amt = amounts[type] || 10;
  balance += amt;
  addTx('earn', 'earn', amt, notes[type]);
  saveBalance();
  updateUI();
}

// Spend actions
function spendAction(type, cost) {
  if (type === 'tip') {
    const amt = parseInt(prompt('Enter tip amount (RDC):'), 10);
    if (!amt || amt <= 0) return;
    if (amt > balance) { alert('Insufficient balance'); return; }
    balance -= amt;
    addTx('spend', 'tip', amt, 'Tip to creator');
    saveBalance();
    updateUI();
    return;
  }
  if (cost > balance) { alert('Insufficient balance. Need ' + cost + ' RDC.'); return; }
  balance -= cost;
  const notes = { inference: 'Premium inference access', priority: 'Priority queue access' };
  addTx('spend', 'spend', cost, notes[type]);
  saveBalance();
  updateUI();
}

// Mining
function toggleMining() {
  mining = !mining;
  const btn = document.getElementById('mining-btn');
  const spinner = document.getElementById('mining-spinner');
  const text = document.getElementById('mining-text');
  if (mining) {
    btn.textContent = 'Stop Mining';
    btn.classList.add('mining');
    spinner.classList.add('active');
    text.textContent = 'Mining... ' + miningCount + ' RDC mined this session';
    miningInterval = setInterval(() => {
      miningCount++;
      balance += 1;
      addTx('earn', 'earn', 1, 'Browser mining');
      saveBalance();
      localStorage.setItem('rdc_mined', miningCount.toString());
      text.textContent = 'Mining... ' + miningCount + ' RDC mined this session';
      updateUI();
    }, 60000);
  } else {
    btn.textContent = 'Start Mining';
    btn.classList.remove('mining');
    spinner.classList.remove('active');
    text.textContent = 'Mining paused. Mined ' + miningCount + ' RDC this session.';
    if (miningInterval) { clearInterval(miningInterval); miningInterval = null; }
  }
}

// Staking
function stakeRDC() {
  const amt = parseInt(document.getElementById('stake-amount').value, 10);
  const days = parseInt(document.getElementById('stake-days').value, 10);
  if (!amt || amt <= 0) { alert('Enter a stake amount'); return; }
  if (amt > balance) { alert('Insufficient balance'); return; }
  const returnAmt = Math.floor(amt * 0.05 * (days / 30));
  balance -= amt;
  const stake = { amount: amt, days, returnAmt, staked: Date.now(), matures: Date.now() + days * 86400000, id: crypto.randomUUID().slice(0,8) };
  stakes.push(stake);
  addTx('stake', 'stake', amt, 'Staked for ' + days + ' days (5% return = +' + returnAmt + ' RDC)');
  saveBalance(); saveStakes();
  document.getElementById('stake-amount').value = '';
  updateUI();
}

function checkStakes() {
  const now = Date.now();
  const matured = stakes.filter(s => !s.claimed && now >= s.matures);
  for (const s of matured) {
    s.claimed = true;
    const total = s.amount + s.returnAmt;
    balance += total;
    addTx('earn', 'stake', total, 'Stake matured: ' + s.amount + ' + ' + s.returnAmt + ' return');
    saveBalance();
  }
  if (matured.length > 0) { saveStakes(); saveTxs(); }
}

function renderStakes() {
  const el = document.getElementById('stake-active');
  const active = stakes.filter(s => !s.claimed);
  if (active.length === 0) { el.innerHTML = ''; return; }
  let html = '<div style="font-size:0.8rem;color:#a3a3a3;margin-bottom:8px">Active Stakes</div>';
  for (const s of active) {
    const remaining = Math.max(0, Math.ceil((s.matures - Date.now()) / 86400000));
    html += '<div class="stake-item"><div class="s-info">' + s.amount + ' RDC locked -- ' + remaining + ' days remaining</div><div class="s-return">+' + s.returnAmt + ' RDC return</div></div>';
  }
  el.innerHTML = html;
}

// Stake preview
document.getElementById('stake-amount').addEventListener('input', function() {
  const amt = parseInt(this.value, 10) || 0;
  const days = parseInt(document.getElementById('stake-days').value, 10);
  const ret = Math.floor(amt * 0.05 * (days / 30));
  document.getElementById('stake-preview').textContent = amt > 0 ? 'Projected return: +' + ret + ' RDC after ' + days + ' days (5% rate)' : 'Select amount and lock period to see projected return';
});
document.getElementById('stake-days').addEventListener('change', function() {
  const amt = parseInt(document.getElementById('stake-amount').value, 10) || 0;
  const days = parseInt(this.value, 10);
  const ret = Math.floor(amt * 0.05 * (days / 30));
  document.getElementById('stake-preview').textContent = amt > 0 ? 'Projected return: +' + ret + ' RDC after ' + days + ' days (5% rate)' : 'Select amount and lock period to see projected return';
});

function send() {
  const to = document.getElementById('send-to').value.trim();
  const amount = parseInt(document.getElementById('send-amount').value, 10);
  if (!to) { alert('Enter a recipient address'); return; }
  if (!amount || amount <= 0) { alert('Enter a valid amount'); return; }
  if (amount > balance) { alert('Insufficient balance'); return; }
  balance -= amount;
  addTx('send', 'send', amount, 'To: ' + to);
  saveBalance();
  updateUI();
  document.getElementById('send-to').value = '';
  document.getElementById('send-amount').value = '';
}

function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

updateUI();
<\/script>
</body></html>`;
}
__name(renderPage, "renderPage");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

