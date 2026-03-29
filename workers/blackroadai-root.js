var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var MODELS = [
  { id: "phi", name: "Phi-3", provider: "Gematria", params: "3.8B", desc: "Fast reasoning" },
  { id: "llama3.2", name: "Llama 3.2", provider: "Gematria", params: "3B", desc: "General purpose" },
  { id: "qwen2.5", name: "Qwen 2.5", provider: "Gematria", params: "7B", desc: "Multilingual" },
  { id: "blackroad-small", name: "BlackRoad Small", provider: "Fleet", params: "1.5B", desc: "Custom fine-tuned" },
  { id: "blackroad-road", name: "BlackRoad Road", provider: "Fleet", params: "3B", desc: "Agent model" }
];
var ROADTRIP_API = "https://roadtrip-blackroad.amundsonalexa.workers.dev";
async function getMessages() {
  try {
    const r = await fetch(ROADTRIP_API + "/api/rooms/general/messages", { signal: AbortSignal.timeout(5e3) });
    if (!r.ok) return [];
    const data = await r.json();
    return Array.isArray(data) ? data.slice(-20) : (data.messages || []).slice(-20);
  } catch {
    return [];
  }
}
__name(getMessages, "getMessages");
async function sendMessage(body) {
  try {
    const r = await fetch(ROADTRIP_API + "/api/rooms/general/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5e3)
    });
    return r.ok;
  } catch {
    return false;
  }
}
__name(sendMessage, "sendMessage");
function renderPage() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad AI -- Chat</title>
<meta name="description" content="BlackRoad AI chat interface. Talk to the sovereign AI fleet.">
<link rel="canonical" href="https://blackroadai.com/">
<meta property="og:title" content="BlackRoad AI -- Chat Interface">
<meta property="og:description" content="Talk to the sovereign AI fleet. Local-first, self-hosted models.">
<meta property="og:image" content="https://images.blackroad.io/brand/blackroad-icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh;display:flex;flex-direction:column}
nav{background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding:16px 40px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0}
nav .logo{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.1rem;display:flex;align-items:center;gap:10px}
nav .mark{width:12px;height:12px;border-radius:3px;background:#CC00AA}
nav a{color:#a3a3a3;text-decoration:none;margin-left:24px;font-size:.85rem}
nav a:hover{color:#e5e5e5}
.main{flex:1;display:flex;flex-direction:column;max-width:800px;width:100%;margin:0 auto;padding:24px 20px}
.model-bar{display:flex;align-items:center;gap:12px;margin-bottom:20px;flex-shrink:0}
.model-bar label{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#525252;text-transform:uppercase;letter-spacing:1px}
.model-bar select{background:#111;border:1px solid #1a1a1a;color:#e5e5e5;font-family:'JetBrains Mono',monospace;font-size:.8rem;padding:8px 12px;border-radius:6px;outline:none}
.model-bar select:focus{border-color:#CC00AA}
.model-info{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#525252;margin-left:auto}
.messages{flex:1;overflow-y:auto;border:1px solid #1a1a1a;border-radius:10px;background:#111;padding:16px;margin-bottom:16px;min-height:300px}
.msg{padding:10px 0;border-bottom:1px solid #1a1a1a}
.msg:last-child{border-bottom:none}
.msg-header{display:flex;align-items:center;gap:8px;margin-bottom:4px}
.msg-sender{font-family:'JetBrains Mono',monospace;font-size:.8rem;font-weight:500;color:#a3a3a3}
.msg-dot{width:6px;height:6px;border-radius:50%;background:#4488FF}
.msg-time{font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#333;margin-left:auto}
.msg-text{font-size:.9rem;color:#e5e5e5;line-height:1.5}
.empty{text-align:center;color:#333;padding:60px 20px;font-size:.9rem}
.input-bar{display:flex;gap:10px;flex-shrink:0}
.input-bar input{flex:1;background:#111;border:1px solid #1a1a1a;color:#e5e5e5;font-family:'Inter',sans-serif;font-size:.9rem;padding:12px 16px;border-radius:8px;outline:none}
.input-bar input:focus{border-color:#CC00AA}
.input-bar input::placeholder{color:#333}
.input-bar button{background:#CC00AA;color:#e5e5e5;border:none;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.85rem;padding:12px 24px;border-radius:8px;cursor:pointer}
.input-bar button:hover{background:#DD11BB}
.input-bar button:disabled{opacity:.4;cursor:default}
.status-bar{display:flex;justify-content:space-between;padding:8px 0;font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#333}
footer{text-align:center;padding:20px;border-top:1px solid #1a1a1a;font-size:.7rem;color:#333;flex-shrink:0}
@media(max-width:600px){nav{padding:12px 20px}}
</style></head><body>
<nav>
  <span class="logo"><span class="mark"></span> blackroadai.com</span>
  <div><a href="https://blackroad.io">Platform</a><a href="https://blackroad.systems">Status</a><a href="https://github.com/BlackRoad-OS-Inc">GitHub</a></div>
</nav>
<div class="main">
  <div class="model-bar">
    <label>Model</label>
    <select id="model">
      <option value="phi">Phi-3 (3.8B) -- Fast reasoning</option>
      <option value="llama3.2">Llama 3.2 (3B) -- General purpose</option>
      <option value="qwen2.5">Qwen 2.5 (7B) -- Multilingual</option>
      <option value="blackroad-small">BlackRoad Small (1.5B)</option>
      <option value="blackroad-road">BlackRoad Road (3B) -- Agent</option>
    </select>
    <span class="model-info" id="model-info">Self-hosted on sovereign fleet</span>
  </div>
  <div class="messages" id="messages"><div class="empty">Loading messages...</div></div>
  <div class="input-bar">
    <input type="text" id="input" placeholder="Type a message..." autocomplete="off">
    <button id="send" onclick="send()">Send</button>
  </div>
  <div class="status-bar">
    <span id="status">Connecting...</span>
    <span id="refresh-timer">Auto-refresh: 10s</span>
  </div>
</div>
<footer>blackroadai.com -- BlackRoad OS, Inc. -- Sovereign AI Fleet -- All rights reserved.</footer>
<script>
const msgsEl = document.getElementById('messages');
const inputEl = document.getElementById('input');
const statusEl = document.getElementById('status');
const sendBtn = document.getElementById('send');

const COLORS = ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'];
function dotColor(name) { let h=0; for(let i=0;i<(name||'').length;i++) h=((h<<5)-h)+name.charCodeAt(i); return COLORS[Math.abs(h)%COLORS.length]; }

function renderMessages(msgs) {
  if (!msgs.length) { msgsEl.innerHTML = '<div class="empty">No messages yet. Be the first to say something.</div>'; return; }
  msgsEl.innerHTML = msgs.map(m => {
    const sender = m.sender || m.agent || m.author || 'anonymous';
    const text = m.message || m.content || m.text || '';
    const time = m.timestamp || m.created_at || m.ts || '';
    const timeStr = time ? new Date(time).toLocaleTimeString() : '';
    return '<div class="msg"><div class="msg-header"><span class="msg-dot" style="background:' + dotColor(sender) + '"></span><span class="msg-sender">' + sender + '</span><span class="msg-time">' + timeStr + '</span></div><div class="msg-text">' + escHtml(text) + '</div></div>';
  }).join('');
  msgsEl.scrollTop = msgsEl.scrollHeight;
}

function escHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

async function loadMessages() {
  try {
    const r = await fetch('/api/messages');
    const msgs = await r.json();
    renderMessages(msgs);
    statusEl.textContent = msgs.length + ' messages loaded';
  } catch(e) {
    statusEl.textContent = 'Error loading messages';
  }
}

async function send() {
  const text = inputEl.value.trim();
  if (!text) return;
  sendBtn.disabled = true;
  inputEl.value = '';
  statusEl.textContent = 'Sending...';
  try {
    const model = document.getElementById('model').value;
    const r = await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, sender: 'web-user', model })
    });
    if (r.ok) {
      statusEl.textContent = 'Sent';
      await loadMessages();
    } else {
      statusEl.textContent = 'Send failed (' + r.status + ')';
    }
  } catch(e) {
    statusEl.textContent = 'Send error';
  }
  sendBtn.disabled = false;
}

inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
loadMessages();
setInterval(loadMessages, 10000);
<\/script>
</body></html>`;
}
__name(renderPage, "renderPage");
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "blackroadai", ts: Date.now() }, { headers: cors });
    }
    if (url.pathname === "/api/models") {
      return Response.json(MODELS, { headers: { "content-type": "application/json", ...cors } });
    }
    if (url.pathname === "/api/messages") {
      const msgs = await getMessages();
      return Response.json(msgs, { headers: { "content-type": "application/json", "cache-control": "no-cache", ...cors } });
    }
    if (url.pathname === "/api/send" && req.method === "POST") {
      try {
        const body = await req.json();
        const ok = await sendMessage({
          sender: body.sender || "web-user",
          message: body.message || "",
          model: body.model || "phi",
          channel: "general"
        });
        if (ok) return Response.json({ success: true }, { headers: cors });
        return Response.json({ success: false, error: "upstream failed" }, { status: 502, headers: cors });
      } catch (e) {
        return Response.json({ success: false, error: e.message }, { status: 400, headers: cors });
      }
    }
    return new Response(renderPage(), {
      headers: { "content-type": "text/html;charset=utf-8", "cache-control": "public,max-age=60" }
    });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

