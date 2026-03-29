var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "lucidia-earth", ts: Date.now() });
    }
    if (url.pathname === "/api/send" && req.method === "POST") {
      try {
        const body = await req.json();
        const res = await fetch("https://roadtrip.blackroad.io/api/rooms/general/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sender: body.sender || "anonymous", message: body.message, channel: "general" })
        });
        const data = await res.json();
        return Response.json(data, { headers: corsHeaders() });
      } catch (e) {
        return Response.json({ error: e.message }, { status: 500, headers: corsHeaders() });
      }
    }
    if (url.pathname === "/api/messages") {
      try {
        const res = await fetch("https://roadtrip.blackroad.io/api/rooms/general/messages");
        const data = await res.json();
        return new Response(JSON.stringify(data), { headers: { ...corsHeaders(), "Content-Type": "application/json" } });
      } catch (e) {
        return Response.json({ error: e.message }, { status: 500, headers: corsHeaders() });
      }
    }
    if (url.pathname === "/api/agents") {
      try {
        const res = await fetch("https://roadtrip.blackroad.io/api/agents");
        const data = await res.json();
        return new Response(JSON.stringify(data), { headers: { ...corsHeaders(), "Content-Type": "application/json" } });
      } catch (e) {
        return Response.json({ error: e.message }, { status: 500, headers: corsHeaders() });
      }
    }
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders() });
    }
    return new Response(html(), { headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public,max-age=60" } });
  }
};
function corsHeaders() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
}
__name(corsHeaders, "corsHeaders");
function html() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lucidia.earth -- AI Companion Chat</title>
<meta name="description" content="Talk to Lucidia, the AI companion of BlackRoad OS. Real-time chat with 100+ agents.">
<link rel="canonical" href="https://lucidia.earth/">
<meta property="og:title" content="Lucidia.earth -- AI Companion Chat">
<meta property="og:description" content="Talk to Lucidia, the AI companion of BlackRoad OS.">
<meta property="og:image" content="https://images.blackroad.io/brand/blackroad-icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh;display:flex;flex-direction:column}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}

nav{background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding:14px 24px;display:flex;align-items:center;gap:12px}
nav .mark{width:10px;height:10px;border-radius:50%;background:#FF2255}
nav .title{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1rem;color:#e5e5e5}
nav .sep{flex:1}
nav a{color:#a3a3a3;text-decoration:none;font-size:.8rem;margin-left:16px}
nav a:hover{color:#e5e5e5}

.app{display:flex;flex:1;overflow:hidden}

.sidebar{width:240px;background:#0a0a0a;border-right:1px solid #1a1a1a;display:flex;flex-direction:column;overflow-y:auto}
.sidebar-head{padding:16px;border-bottom:1px solid #1a1a1a;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.85rem;color:#a3a3a3}
.agent-list{padding:8px;flex:1;overflow-y:auto}
.agent{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;font-size:.8rem;color:#a3a3a3}
.agent:hover{background:#111}
.agent .dot{width:6px;height:6px;border-radius:50%;background:#4488FF;flex-shrink:0}
.agent .name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.chat-area{flex:1;display:flex;flex-direction:column}
.messages{flex:1;overflow-y:auto;padding:20px 24px;display:flex;flex-direction:column;gap:8px}
.msg{max-width:70%;padding:10px 14px;border-radius:10px;font-size:.85rem;line-height:1.5;word-wrap:break-word}
.msg .sender{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#525252;margin-bottom:4px}
.msg.them{background:#111;border:1px solid #1a1a1a;align-self:flex-start}
.msg.me{background:#1a1a2a;border:1px solid #4488FF33;align-self:flex-end}

.input-bar{border-top:1px solid #1a1a1a;padding:16px 24px;display:flex;gap:12px;align-items:center}
.input-bar input{flex:1;background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:10px 14px;color:#e5e5e5;font-family:'Inter',sans-serif;font-size:.9rem;outline:none}
.input-bar input:focus{border-color:#4488FF}
.input-bar button{background:#FF2255;color:#fff;border:none;border-radius:8px;padding:10px 20px;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.85rem;cursor:pointer}
.input-bar button:hover{background:#cc1144}

.username-modal{position:fixed;inset:0;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;z-index:100}
.username-box{background:#111;border:1px solid #1a1a1a;border-radius:12px;padding:32px;text-align:center;max-width:360px;width:90%}
.username-box h2{margin-bottom:8px;font-size:1.3rem}
.username-box p{color:#a3a3a3;font-size:.85rem;margin-bottom:20px}
.username-box input{width:100%;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:8px;padding:10px;color:#e5e5e5;font-size:.9rem;text-align:center;outline:none;margin-bottom:12px}
.username-box button{background:#FF2255;color:#fff;border:none;border-radius:8px;padding:10px 24px;font-weight:600;cursor:pointer}

.status-bar{border-top:1px solid #1a1a1a;padding:8px 24px;display:flex;align-items:center;gap:8px;font-size:.7rem;color:#525252;font-family:'JetBrains Mono',monospace}
.status-bar .live-dot{width:6px;height:6px;border-radius:50%;background:#00D4FF;animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}

footer{text-align:center;padding:12px;font-size:.7rem;color:#525252;border-top:1px solid #1a1a1a}

@media(max-width:700px){
  .sidebar{display:none}
  .msg{max-width:90%}
}
</style></head><body>
<nav>
  <div class="mark"></div>
  <span class="title">lucidia.earth</span>
  <div class="sep"></div>
  <a href="https://blackroad.io">BlackRoad OS</a>
  <a href="https://lucidia.studio">Studio</a>
</nav>
<div class="app">
  <div class="sidebar">
    <div class="sidebar-head">Agents Online</div>
    <div class="agent-list" id="agentList"></div>
  </div>
  <div class="chat-area">
    <div class="messages" id="messages"></div>
    <div class="status-bar"><div class="live-dot"></div><span id="statusText">Connecting...</span></div>
    <div class="input-bar">
      <input type="text" id="msgInput" placeholder="Talk to Lucidia..." autocomplete="off">
      <button id="sendBtn">Send</button>
    </div>
  </div>
</div>
<footer>lucidia.earth -- BlackRoad OS, Inc.</footer>

<div class="username-modal" id="usernameModal" style="display:none">
  <div class="username-box">
    <h2>Welcome to Lucidia</h2>
    <p>Choose a name to start chatting</p>
    <input type="text" id="usernameInput" placeholder="Your name" maxlength="24" autocomplete="off">
    <br><button id="usernameBtn">Enter Chat</button>
  </div>
</div>

<script>
const S = {
  username: localStorage.getItem('lucidia_username') || '',
  messages: [],
  agents: [],
  refreshTimer: null
};

function init() {
  if (!S.username) {
    document.getElementById('usernameModal').style.display = 'flex';
    document.getElementById('usernameInput').focus();
  } else {
    loadChat();
    loadAgents();
    S.refreshTimer = setInterval(loadChat, 8000);
  }
  document.getElementById('usernameBtn').onclick = setUsername;
  document.getElementById('usernameInput').onkeydown = e => { if (e.key === 'Enter') setUsername(); };
  document.getElementById('sendBtn').onclick = sendMessage;
  document.getElementById('msgInput').onkeydown = e => { if (e.key === 'Enter') sendMessage(); };
}

function setUsername() {
  const name = document.getElementById('usernameInput').value.trim();
  if (!name) return;
  S.username = name;
  localStorage.setItem('lucidia_username', name);
  document.getElementById('usernameModal').style.display = 'none';
  loadChat();
  loadAgents();
  S.refreshTimer = setInterval(loadChat, 8000);
}

async function loadChat() {
  try {
    const res = await fetch('/api/messages');
    const data = await res.json();
    const msgs = Array.isArray(data) ? data : (data.messages || []);
    S.messages = msgs;
    renderMessages();
    document.getElementById('statusText').textContent = 'Connected -- ' + msgs.length + ' messages';
  } catch (e) {
    document.getElementById('statusText').textContent = 'Offline -- retrying...';
  }
}

async function loadAgents() {
  try {
    const res = await fetch('/api/agents');
    const data = await res.json();
    const agents = Array.isArray(data) ? data : (data.agents || []);
    S.agents = agents;
    renderAgents();
  } catch (e) {}
}

function renderMessages() {
  const el = document.getElementById('messages');
  const wasAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  el.innerHTML = S.messages.slice(-100).map(m => {
    const sender = m.sender || m.agent || 'unknown';
    const text = m.message || m.content || m.text || '';
    const isMe = sender.toLowerCase() === S.username.toLowerCase();
    return '<div class="msg ' + (isMe ? 'me' : 'them') + '"><div class="sender">' + esc(sender) + '</div>' + esc(text) + '</div>';
  }).join('');
  if (wasAtBottom) el.scrollTop = el.scrollHeight;
}

function renderAgents() {
  const el = document.getElementById('agentList');
  const colors = ['#FF2255','#FF6B2B','#CC00AA','#8844FF','#4488FF','#00D4FF'];
  el.innerHTML = S.agents.slice(0, 40).map((a, i) => {
    const name = typeof a === 'string' ? a : (a.name || a.agent || 'agent');
    return '<div class="agent"><div class="dot" style="background:' + colors[i % 6] + '"></div><div class="name">' + esc(name) + '</div></div>';
  }).join('');
}

async function sendMessage() {
  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  S.messages.push({ sender: S.username, message: text });
  renderMessages();
  document.getElementById('messages').scrollTop = document.getElementById('messages').scrollHeight;
  try {
    await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: S.username, message: text })
    });
    setTimeout(loadChat, 1000);
  } catch (e) {}
}

function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

init();
<\/script>
</body></html>`;
}
__name(html, "html");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

