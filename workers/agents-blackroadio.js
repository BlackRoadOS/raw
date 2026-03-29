var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var STYLES = `
*{margin:0;padding:0;box-sizing:border-box}
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap');
body{background:#000;color:#e0e0e0;font-family:'Inter',sans-serif;min-height:100vh}
h1,h2,h3{font-family:'Space Grotesk',sans-serif;color:#fff}
code,.mono{font-family:'JetBrains Mono',monospace}
.container{max-width:1100px;margin:0 auto;padding:24px 16px}
.header{display:flex;align-items:center;gap:16px;margin-bottom:32px;border-bottom:1px solid #222;padding-bottom:20px}
.logo-mark{width:40px;height:40px;border-radius:50%;background:#FF1D6C}
h1{font-size:28px;font-weight:700;letter-spacing:-0.5px}
.subtitle{color:#888;font-size:14px;margin-top:4px}
.stats-bar{display:flex;gap:24px;margin-bottom:28px;flex-wrap:wrap}
.stat{padding:12px 20px;border:1px solid #222;border-radius:8px;min-width:140px}
.stat-val{font-size:22px;font-weight:700;color:#fff;font-family:'Space Grotesk',sans-serif}
.stat-label{font-size:12px;color:#888;margin-top:2px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}
.card{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:12px;padding:20px;cursor:pointer;transition:border-color .2s}
.card:hover{border-color:#FF1D6C}
.card-head{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.avatar{width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#000}
.card-name{font-size:16px;font-weight:600;color:#fff}
.card-role{font-size:12px;color:#888}
.badge{display:inline-block;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:500;margin-right:4px}
.badge-trust{background:#00E67620;color:#00E676;border:1px solid #00E67640}
.badge-sandbox{background:#F5A62320;color:#F5A623;border:1px solid #F5A62340}
.badge-exam{background:#2979FF20;color:#2979FF;border:1px solid #2979FF40}
.actions{margin-top:10px;font-size:12px;color:#666}
.modal-bg{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.85);z-index:100;align-items:center;justify-content:center}
.modal-bg.open{display:flex}
.modal{background:#0a0a0a;border:1px solid #222;border-radius:16px;padding:32px;max-width:600px;width:90%;max-height:80vh;overflow-y:auto}
.modal h2{margin-bottom:16px}
.modal-close{float:right;background:none;border:none;color:#888;font-size:20px;cursor:pointer}
.detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #111;font-size:14px}
.detail-label{color:#888}
.detail-val{color:#fff;font-weight:500}
.search-box{width:100%;padding:10px 16px;background:#0a0a0a;border:1px solid #222;border-radius:8px;color:#fff;font-size:14px;margin-bottom:20px;font-family:'Inter',sans-serif}
.search-box:focus{outline:none;border-color:#FF1D6C}
`;
var FLEET_AGENTS = [
  { id: "road", name: "Road", role: "Fleet Commander", trust: 100, sandbox: false, exam: 100, color: "#FF1D6C", actions: ["fleet-status", "deploy", "coordinate"] },
  { id: "echo", name: "Echo", role: "NATS Mesh Relay", trust: 95, sandbox: false, exam: 98, color: "#2979FF", actions: ["pub-sub", "relay", "heartbeat"] },
  { id: "alice", name: "Alice", role: "Gateway & DNS", trust: 95, sandbox: false, exam: 97, color: "#F5A623", actions: ["dns-resolve", "proxy", "health-check"] },
  { id: "cecilia", name: "Cecilia", role: "AI & Storage", trust: 90, sandbox: false, exam: 95, color: "#9C27B0", actions: ["ollama-inference", "minio-store", "backup"] },
  { id: "octavia", name: "Octavia", role: "Git & Workers", trust: 90, sandbox: false, exam: 94, color: "#00E676", actions: ["gitea-mirror", "worker-deploy", "nats"] },
  { id: "aria", name: "Aria", role: "Monitoring", trust: 88, sandbox: false, exam: 92, color: "#FF1D6C", actions: ["influx-write", "alert", "nginx-config"] },
  { id: "lucidia", name: "Lucidia", role: "Web & DNS", trust: 88, sandbox: false, exam: 91, color: "#2979FF", actions: ["nginx-serve", "powerdns", "ollama"] },
  { id: "gematria", name: "Gematria", role: "TLS Edge", trust: 92, sandbox: false, exam: 96, color: "#F5A623", actions: ["caddy-proxy", "tls-renew", "ollama"] },
  { id: "anastasia", name: "Anastasia", role: "Backup Node", trust: 85, sandbox: false, exam: 88, color: "#9C27B0", actions: ["backup", "replicate", "monitor"] },
  { id: "alexandria", name: "Alexandria", role: "RAG Knowledge", trust: 85, sandbox: true, exam: 85, color: "#00E676", actions: ["rag-query", "embed", "index"] },
  { id: "cherub", name: "Cherub", role: "Guardrail Agent", trust: 80, sandbox: true, exam: 82, color: "#FF1D6C", actions: ["validate", "audit", "flag"] },
  { id: "pixel", name: "Pixel", role: "HQ Metaverse", trust: 78, sandbox: true, exam: 80, color: "#2979FF", actions: ["render-floor", "animate", "npc"] },
  { id: "scribe", name: "Scribe", role: "Documentation", trust: 82, sandbox: true, exam: 84, color: "#F5A623", actions: ["doc-gen", "changelog", "index"] },
  { id: "sentinel", name: "Sentinel", role: "Security", trust: 90, sandbox: false, exam: 93, color: "#9C27B0", actions: ["scan", "audit-log", "firewall"] },
  { id: "courier", name: "Courier", role: "Message Delivery", trust: 82, sandbox: true, exam: 83, color: "#00E676", actions: ["deliver", "queue", "retry"] },
  { id: "mapper", name: "Mapper", role: "Network Topology", trust: 80, sandbox: true, exam: 81, color: "#FF1D6C", actions: ["trace-route", "map-ports", "diagram"] },
  { id: "foreman", name: "Foreman", role: "Task Scheduler", trust: 84, sandbox: true, exam: 86, color: "#2979FF", actions: ["schedule", "dispatch", "cron"] }
];
function html(agents, liveStats) {
  const online = agents.filter((a) => !a.sandbox).length;
  const sandboxed = agents.filter((a) => a.sandbox).length;
  const avgTrust = Math.round(agents.reduce((s, a) => s + a.trust, 0) / agents.length);
  return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Directory - BlackRoad</title>
<style>${STYLES}</style></head><body>
<div class="container">
  <div class="header">
    <div class="logo-mark"></div>
    <div><h1>Agent Directory</h1><div class="subtitle">BlackRoad Fleet Roster &mdash; Live Status</div></div>
  </div>
  <div class="stats-bar">
    <div class="stat"><div class="stat-val">${agents.length}</div><div class="stat-label">Total Agents</div></div>
    <div class="stat"><div class="stat-val" style="color:#00E676">${online}</div><div class="stat-label">Online</div></div>
    <div class="stat"><div class="stat-val" style="color:#F5A623">${sandboxed}</div><div class="stat-label">Sandboxed</div></div>
    <div class="stat"><div class="stat-val">${avgTrust}%</div><div class="stat-label">Avg Trust</div></div>
    <div class="stat"><div class="stat-val">${liveStats.messages || 0}</div><div class="stat-label">Messages (24h)</div></div>
  </div>
  <input class="search-box" placeholder="Search agents by name, role, or action..." oninput="filterAgents(this.value)">
  <div class="grid" id="agent-grid">
    ${agents.map((a) => `
    <div class="card" data-name="${a.name.toLowerCase()} ${a.role.toLowerCase()} ${a.actions.join(" ")}" onclick="showAgent('${a.id}')">
      <div class="card-head">
        <div class="avatar" style="background:${a.color}">${a.name[0]}</div>
        <div><div class="card-name">${a.name}</div><div class="card-role">${a.role}</div></div>
      </div>
      <div>
        <span class="badge badge-trust">Trust ${a.trust}%</span>
        ${a.sandbox ? '<span class="badge badge-sandbox">Sandbox</span>' : '<span class="badge badge-exam">Live</span>'}
        <span class="badge badge-exam">Exam ${a.exam}%</span>
      </div>
      <div class="actions">${a.actions.map((x) => "<code>" + x + "</code>").join(" ")}</div>
    </div>`).join("")}
  </div>
</div>
<div class="modal-bg" id="modal" onclick="if(event.target===this)closeModal()">
  <div class="modal" id="modal-content"></div>
</div>
<script>
const agents=${JSON.stringify(agents)};
function filterAgents(q){
  q=q.toLowerCase();
  document.querySelectorAll('.card').forEach(c=>{
    c.style.display=c.dataset.name.includes(q)?'':'none';
  });
}
function showAgent(id){
  const a=agents.find(x=>x.id===id);if(!a)return;
  document.getElementById('modal-content').innerHTML=
    '<button class="modal-close" onclick="closeModal()">&times;</button>'+
    '<h2 style="display:flex;align-items:center;gap:12px"><span class="avatar" style="background:'+a.color+';width:44px;height:44px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;font-size:18px;color:#000">'+a.name[0]+'</span>'+a.name+'</h2>'+
    '<div style="margin-top:16px">'+
    ['Role|'+a.role,'Trust Level|'+a.trust+'%','Exam Score|'+a.exam+'%','Sandbox|'+(a.sandbox?'Yes':'No'),'Status|'+(a.sandbox?'Sandboxed':'Online')].map(r=>{const[l,v]=r.split('|');return '<div class="detail-row"><span class="detail-label">'+l+'</span><span class="detail-val">'+v+'</span></div>';}).join('')+
    '</div>'+
    '<h3 style="margin-top:20px;font-size:14px;color:#888">Capabilities</h3>'+
    '<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">'+a.actions.map(x=>'<span class="badge badge-exam"><code>'+x+'</code></span>').join('')+'</div>'+
    '<div style="margin-top:20px;padding:12px;background:#111;border-radius:8px;font-size:12px;color:#666;font-family:JetBrains Mono,monospace">GET /api/agent/'+a.id+'</div>';
  document.getElementById('modal').classList.add('open');
}
function closeModal(){document.getElementById('modal').classList.remove('open');}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
<\/script></body></html>`;
}
__name(html, "html");
async function fetchLiveStats() {
  const stats = { messages: 0, online: 0 };
  try {
    const [sandboxRes, chatRes] = await Promise.allSettled([
      fetch("https://roundtrip.blackroad.io/api/sandbox/status", { signal: AbortSignal.timeout(3e3) }),
      fetch("https://chat.blackroad.io/api/stats", { signal: AbortSignal.timeout(3e3) })
    ]);
    if (chatRes.status === "fulfilled" && chatRes.value.ok) {
      const d = await chatRes.value.json();
      stats.messages = d.messages_24h || d.total_messages || 0;
    }
  } catch {
  }
  return stats;
}
__name(fetchLiveStats, "fetchLiveStats");
async function ensureTable(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS agent_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agent_id TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT,
    ts DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();
}
__name(ensureTable, "ensureTable");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/api/health") {
      return Response.json({ status: "ok", service: "agent-directory", agents: FLEET_AGENTS.length, ts: (/* @__PURE__ */ new Date()).toISOString() });
    }
    if (path === "/api/roster") {
      await ensureTable(env.DB);
      const rows = await env.DB.prepare("SELECT agent_id, action, detail, ts FROM agent_actions ORDER BY ts DESC LIMIT 50").all();
      const enriched = FLEET_AGENTS.map((a) => ({
        ...a,
        recent_actions: rows.results.filter((r) => r.agent_id === a.id).slice(0, 5)
      }));
      return Response.json({ agents: enriched, total: enriched.length });
    }
    if (path.startsWith("/api/agent/")) {
      const id = path.split("/api/agent/")[1];
      const agent = FLEET_AGENTS.find((a) => a.id === id);
      if (!agent)
        return Response.json({ error: "Agent not found" }, { status: 404 });
      await ensureTable(env.DB);
      const rows = await env.DB.prepare("SELECT action, detail, ts FROM agent_actions WHERE agent_id = ? ORDER BY ts DESC LIMIT 20").bind(id).all();
      return Response.json({ ...agent, recent_actions: rows.results });
    }
    const liveStats = await fetchLiveStats();
    return new Response(html(FLEET_AGENTS, liveStats), {
      headers: { "Content-Type": "text/html;charset=UTF-8" }
    });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

