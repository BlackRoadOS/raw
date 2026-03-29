var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var AGENTS = [
  { id: "alice", name: "Alice", role: "The Gateway", emoji: "\u{1F6AA}", hw: "Pi 400 (4GB)", services: "Pi-hole, PostgreSQL, Qdrant, Cloudflared" },
  { id: "cecilia", name: "Cecilia", role: "The Core", emoji: "\u{1F49C}", hw: "Pi 5 (8GB, NVMe, Hailo-8)", services: "CECE API, TTS, MinIO, Ollama" },
  { id: "octavia", name: "Octavia", role: "The Architect", emoji: "\u26A1", hw: "Pi 5 (8GB, 1TB NVMe, Hailo-8)", services: "Gitea, OctoPrint, NATS, Docker Swarm" },
  { id: "aria", name: "Aria", role: "The Interface", emoji: "\u{1F3A8}", hw: "Pi 5 (8GB)", services: "Portainer, Headscale, Ollama" }
];
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cors = { "Access-Control-Allow-Origin": "*", "X-Powered-By": "BlackRoad OS" };
    const j = /* @__PURE__ */ __name((d, s2 = 200) => new Response(JSON.stringify(d, null, 2), { status: s2, headers: { "Content-Type": "application/json", ...cors } }), "j");
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const nodes = {};
    let totalModels = 0, totalSizeGb = 0;
    for (const agent of AGENTS) {
      const lastSeen = await env.STATS_CACHE.get(`node_${agent.id}_last_seen`);
      const ollamaRaw = await env.STATS_CACHE.get(`node_${agent.id}_ollama`);
      const ollama = ollamaRaw ? JSON.parse(ollamaRaw) : null;
      nodes[agent.id] = {
        ...agent,
        online: lastSeen ? Date.now() - new Date(lastSeen).getTime() < 18e5 : false,
        last_seen: lastSeen,
        ollama: ollama ? { model_count: ollama.model_count, total_size_gb: ollama.total_size_gb, models: (ollama.models || []).map((m) => m.name) } : null
      };
      if (ollama) {
        totalModels += ollama.model_count || 0;
        totalSizeGb += ollama.total_size_gb || 0;
      }
    }
    const raw = await env.STATS_CACHE.get("fleet_telemetry");
    const data = raw ? JSON.parse(raw) : null;
    const s = data?.summary || {};
    if (path === "/agents") return j(Object.values(nodes));
    if (path.startsWith("/agents/")) {
      const id = path.split("/")[2];
      return nodes[id] ? j(nodes[id]) : j({ error: "agent not found" }, 404);
    }
    if (path === "/health") return j({ status: "operational", nodes_online: Object.values(nodes).filter((n) => n.online).length, total_nodes: AGENTS.length });
    if (path === "/status") return j({ nodes, totals: s, ollama: { total_models: totalModels, total_size_gb: Math.round(totalSizeGb * 100) / 100 } });
    const onlineCount = Object.values(nodes).filter((n) => n.online).length;
    const agentCards = AGENTS.map((a) => {
      const n = nodes[a.id];
      const status = n.online ? "online" : "offline";
      const modelList = n.ollama?.models?.join(", ") || "none";
      const lastSeen = n.last_seen ? new Date(n.last_seen).toLocaleString("en-US", { timeZone: "America/Chicago", hour: "2-digit", minute: "2-digit" }) : "never";
      return `<div class="agent-card ${status}">
				<div class="agent-emoji">${a.emoji}</div>
				<div class="agent-info">
					<div class="agent-name">${a.name}</div>
					<div class="agent-role">${a.role}</div>
					<div class="agent-hw">${a.hw}</div>
					<div class="agent-models">${n.ollama ? `${n.ollama.model_count} models (${n.ollama.total_size_gb}GB)` : "No Ollama"}</div>
					<div class="agent-services">${a.services}</div>
				</div>
				<div class="agent-meta">
					<div class="agent-status ${status}">${status}</div>
					<div class="agent-seen">${lastSeen}</div>
				</div>
			</div>`;
    }).join("");
    return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>BlackRoad OS \u2014 Agent Dashboard</title>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--amber:#F5A623;--pink:#FF1D6C;--violet:#9C27B0;--blue:#2979FF;--bg:#000;--surface:#0a0a0a;--border:#1a1a1a;--text:#fff;--muted:#666;--gradient:linear-gradient(135deg,var(--amber) 0%,var(--pink) 38.2%,var(--violet) 61.8%,var(--blue) 100%);--radius:12px;--font:-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif}
body{background:var(--bg);color:var(--text);font-family:var(--font);min-height:100vh}
.gradient-bar{height:3px;background:var(--gradient)}
.header{padding:40px 40px 0;border-bottom:1px solid var(--border);padding-bottom:32px}
.logo{font-size:13px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-bottom:16px}
.title{font-size:clamp(28px,4vw,48px);font-weight:700;line-height:1.1;background:var(--gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.subtitle{color:var(--muted);margin-top:8px;font-size:15px}
.stats{display:flex;gap:32px;padding:24px 40px;border-bottom:1px solid var(--border);flex-wrap:wrap}
.stat{display:flex;flex-direction:column;gap:4px}
.stat-val{font-size:24px;font-weight:700}
.stat-label{font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.green{color:#4ade80}.amber{color:var(--amber)}.pink{color:var(--pink)}.blue{color:var(--blue)}
.section{padding:32px 40px}
.section-title{font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:var(--muted);margin-bottom:20px}
.agents{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.agent-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:16px 20px;display:flex;align-items:flex-start;gap:16px;transition:border-color .2s}
.agent-card:hover{border-color:#333}
.agent-card.online{border-left:3px solid #4ade80}
.agent-card.offline{border-left:3px solid #ef4444}
.agent-emoji{font-size:28px;flex-shrink:0;margin-top:4px}
.agent-info{flex:1;min-width:0}
.agent-name{font-weight:600;font-size:16px}
.agent-role{color:var(--muted);font-size:12px;margin-top:2px}
.agent-hw{color:#444;font-size:11px;margin-top:4px;font-family:monospace}
.agent-models{color:var(--amber);font-size:11px;margin-top:4px;font-family:monospace}
.agent-services{color:#333;font-size:10px;margin-top:4px}
.agent-meta{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0}
.agent-status{font-size:10px;text-transform:uppercase;letter-spacing:.1em;padding:3px 8px;border-radius:20px}
.agent-status.online{background:rgba(74,222,128,.1);color:#4ade80}
.agent-status.offline{background:rgba(239,68,68,.1);color:#ef4444}
.agent-seen{font-size:10px;color:var(--muted)}
.dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#4ade80;margin-right:6px;animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.api{display:flex;flex-direction:column;gap:8px}
.endpoint{display:flex;align-items:center;gap:12px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:12px 16px;font-family:monospace;font-size:13px}
.method{color:var(--amber);font-weight:700;min-width:36px}
.path{color:var(--text)}
.desc{color:var(--muted);margin-left:auto;font-size:11px;font-family:var(--font)}
.footer{padding:24px 40px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:12px;flex-wrap:wrap;gap:12px}
</style>
</head>
<body>
<div class="gradient-bar"></div>
<div class="header">
<div class="logo">\u25C6 BlackRoad OS</div>
<div class="title">Agent Dashboard</div>
<div class="subtitle">Live fleet telemetry from ${onlineCount} Pi nodes</div>
</div>
<div class="stats">
<div class="stat"><div class="stat-val green">${onlineCount}</div><div class="stat-label">Nodes Online</div></div>
<div class="stat"><div class="stat-val amber">${totalModels}</div><div class="stat-label">Ollama Models</div></div>
<div class="stat"><div class="stat-val pink">${Math.round(totalSizeGb)}GB</div><div class="stat-label">Model Storage</div></div>
<div class="stat"><div class="stat-val blue">${s.repos || 0}</div><div class="stat-label">Repos</div></div>
<div class="stat"><div class="stat-val amber">${s.workers || 0}</div><div class="stat-label">Workers</div></div>
<div class="stat"><div class="stat-val green">52</div><div class="stat-label">Hailo TOPS</div></div>
</div>
<div class="section">
<div class="section-title"><span class="dot"></span>Fleet Nodes</div>
<div class="agents">${agentCards}</div>
</div>
<div class="section">
<div class="section-title">API</div>
<div class="api">
<div class="endpoint"><span class="method">GET</span><span class="path">/</span><span class="desc">Dashboard</span></div>
<div class="endpoint"><span class="method">GET</span><span class="path">/agents</span><span class="desc">All agents JSON</span></div>
<div class="endpoint"><span class="method">GET</span><span class="path">/agents/:id</span><span class="desc">Single agent</span></div>
<div class="endpoint"><span class="method">GET</span><span class="path">/status</span><span class="desc">Full status + totals</span></div>
<div class="endpoint"><span class="method">GET</span><span class="path">/health</span><span class="desc">Health check</span></div>
</div>
</div>
<div class="footer">
<span>\xA9 BlackRoad OS, Inc.</span>
<span>Data: live from Pi fleet via KV</span>
<span>${(/* @__PURE__ */ new Date()).toISOString()}</span>
</div>
</body></html>`, { headers: { "Content-Type": "text/html;charset=UTF-8", ...cors } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

