// index.js
var index_default = {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": "*" };
    const path = new URL(req.url).pathname;
    const raw = await env.STATS_CACHE.get("fleet_telemetry");
    const data = raw ? JSON.parse(raw) : null;
    const lastPush = await env.STATS_CACHE.get("last_push_time");
    const nodes = {};
    let onlineCount = 0;
    for (const name of ["alice", "cecilia", "octavia", "aria"]) {
      const ls = await env.STATS_CACHE.get(`node_${name}_last_seen`);
      const online = ls ? Date.now() - new Date(ls).getTime() < 18e5 : false;
      nodes[name] = { online, last_seen: ls };
      if (online) onlineCount++;
    }
    if (path.startsWith("/api")) {
      return Response.json({
        status: onlineCount >= 3 ? "operational" : onlineCount > 0 ? "degraded" : "major_outage",
        nodes,
        nodes_online: onlineCount,
        last_update: lastPush,
        services: {
          "Constellation API": data ? "operational" : "degraded",
          "GitHub": (data?.github?.total_repos || 0) > 0 ? "operational" : "degraded",
          "Cloudflare Edge": (data?.cloudflare?.total_projects || 0) > 0 ? "operational" : "degraded",
          "Ollama AI": (data?.ai?.ollama?.total_models || 0) > 0 ? "operational" : "degraded"
        }
      }, { headers: { "Content-Type": "application/json", ...cors } });
    }
    const st = onlineCount >= 3 ? ["ok", "All Systems Operational"] : onlineCount > 0 ? ["degraded", "Partial Outage"] : ["down", "Major Outage"];
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BlackRoad Status</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,sans-serif;background:#0a0a0a;color:#e0e0e0;min-height:100vh}.c{max-width:700px;margin:0 auto;padding:2rem}h1{font-size:1.5rem;margin-bottom:1rem;color:#FF1D6C}.o{padding:1.5rem;border-radius:12px;margin-bottom:2rem;text-align:center;font-size:1.2rem;font-weight:600}.o.ok{background:#1a3a1a;color:#4caf50;border:1px solid #2e7d32}.o.degraded{background:#3a3a1a;color:#ff9800;border:1px solid #ef6c00}.o.down{background:#3a1a1a;color:#f44336;border:1px solid #c62828}.n{display:flex;justify-content:space-between;padding:1rem;border-radius:8px;margin-bottom:.5rem;background:#151515;border:1px solid #222}.d{width:10px;height:10px;border-radius:50%;display:inline-block;margin-right:8px}.d.on{background:#4caf50}.d.off{background:#f44336}.s{margin-top:2rem}.s h2{font-size:1rem;color:#888;margin-bottom:1rem;text-transform:uppercase;letter-spacing:1px}.r{display:flex;justify-content:space-between;padding:.7rem 1rem;border-bottom:1px solid #1a1a1a}.f{text-align:center;margin-top:3rem;color:#555;font-size:.8rem}</style></head><body><div class="c">
<h1>BlackRoad OS Status</h1>
<div class="o ${st[0]}">${st[1]}</div>
<div class="s"><h2>Pi Fleet</h2>${Object.entries(nodes).map(([n, d]) => `<div class="n"><span><span class="d ${d.online ? "on" : "off"}"></span><b>${n}</b></span><span style="color:#666">${d.online ? "Online" : "Offline"}</span></div>`).join("")}</div>
<div class="s"><h2>Stats</h2>
<div class="r"><span>GitHub Repos</span><span>${data?.github?.total_repos || 0}</span></div>
<div class="r"><span>Workers</span><span>${data?.summary?.workers || 0}</span></div>
<div class="r"><span>Ollama Models</span><span>${data?.ai?.ollama?.total_models || 0}</span></div>
<div class="r"><span>Hailo-8</span><span>52 TOPS</span></div>
<div class="r"><span>Last Push</span><span>${lastPush || "never"}</span></div></div>
<div class="f">BlackRoad OS Constellation</div></div></body></html>`;
    return new Response(html, { headers: { "Content-Type": "text/html", ...cors } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

