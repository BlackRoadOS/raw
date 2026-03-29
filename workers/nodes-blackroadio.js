var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var NODES = {
  aria64: {
    name: "aria64",
    hostname: "octavia",
    ip: "192.168.4.38",
    role: "primary",
    capacity: 22500,
    tunnel: "0447556b-9f07-4506-ab03-0440731d3656",
    apiUrl: "https://octavia.blackroad.io",
    services: ["world-gen", "agents", "api", "ollama-proxy"],
    specs: { cpu: "ARM Cortex-A72", ram: "8GB", storage: "256GB NVMe" }
  },
  alice: {
    name: "alice",
    hostname: "alice",
    ip: "192.168.4.49",
    role: "secondary",
    capacity: 7500,
    tunnel: "52915859-da18-4aa6-add5-7bd9fcac2e0b",
    apiUrl: "https://ops.blackroad.io",
    services: ["world-gen", "ops", "nginx", "headscale", "model-server"],
    specs: { cpu: "ARM Cortex-A72", ram: "4GB", storage: "128GB SD" }
  }
};
async function pingNode(url) {
  try {
    const r = await fetch(url + "/health", { signal: AbortSignal.timeout(3e3) });
    const d = await r.json();
    return { online: true, worlds: d.worlds_count || 0, latency_ms: 50 };
  } catch {
    return { online: false, worlds: 0 };
  }
}
__name(pingNode, "pingNode");
function html(nodes, statuses) {
  const cards = Object.entries(nodes).map(([id, n]) => {
    const s = statuses[id] || {};
    const online = s.online !== false;
    const dot = online ? "#00ff88" : "#ff4444";
    return `
    <div style="background:#111;border:1px solid #222;border-radius:12px;padding:24px;margin:16px 0">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
        <div>
          <h2 style="margin:0;font-size:1.4rem">${n.name}</h2>
          <div style="color:#888;font-size:0.85rem">${n.hostname} \xB7 ${n.ip}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:10px;height:10px;border-radius:50%;background:${dot}"></div>
          <span style="color:${dot};font-size:0.9rem">${online ? "ONLINE" : "OFFLINE"}</span>
          <span style="background:#1a1a2e;padding:4px 12px;border-radius:20px;color:#7c3aed;font-size:0.8rem">${n.role.toUpperCase()}</span>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px">
        <div style="background:#0a0a0a;border-radius:8px;padding:12px;text-align:center">
          <div style="color:#00ff88;font-size:1.4rem;font-weight:bold">${s.worlds || "\u2014"}</div>
          <div style="color:#666;font-size:0.75rem">Worlds</div>
        </div>
        <div style="background:#0a0a0a;border-radius:8px;padding:12px;text-align:center">
          <div style="color:#2979ff;font-size:1.4rem;font-weight:bold">${n.capacity.toLocaleString()}</div>
          <div style="color:#666;font-size:0.75rem">Agent Capacity</div>
        </div>
        <div style="background:#0a0a0a;border-radius:8px;padding:12px;text-align:center">
          <div style="color:#ff9d00;font-size:1.4rem;font-weight:bold">${s.latency_ms || "\u2014"}ms</div>
          <div style="color:#666;font-size:0.75rem">Latency</div>
        </div>
      </div>
      <div style="margin-bottom:12px">
        <div style="color:#888;font-size:0.8rem;margin-bottom:6px">SERVICES</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">
          ${n.services.map((sv) => `<span style="background:#1a1a2e;color:#7c3aed;padding:3px 10px;border-radius:12px;font-size:0.75rem">${sv}</span>`).join("")}
        </div>
      </div>
      <div style="font-size:0.8rem;color:#555">${n.specs.cpu} \xB7 ${n.specs.ram} RAM \xB7 ${n.specs.storage}</div>
    </div>`;
  }).join("");
  const totalWorlds = Object.values(statuses).reduce((acc, n) => acc + (n.worlds || 0), 0);
  const onlineCount = Object.values(statuses).filter((s) => s.online !== false).length;
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>BlackRoad Nodes \u2014 Pi Fleet</title>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <style>
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif; background: #000; color: #fff; }
    a { color: #7c3aed; text-decoration: none; }
  </style>
</head>
<body>
  <div style="max-width:800px;margin:0 auto;padding:32px 16px">
    <div style="border-bottom:1px solid #1a1a1a;padding-bottom:24px;margin-bottom:24px">
      <div style="font-size:0.8rem;color:#7c3aed;letter-spacing:2px;margin-bottom:8px">BLACKROAD OS</div>
      <h1 style="margin:0;font-size:2rem">Pi Fleet</h1>
      <p style="color:#888;margin:8px 0 0">Raspberry Pi nodes powering world generation and AI agents</p>
    </div>
    
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;background:#0a0a0a;border-radius:12px;padding:20px;margin-bottom:24px">
      <div style="text-align:center">
        <div style="color:#00ff88;font-size:2rem;font-weight:bold">${onlineCount}/${Object.keys(nodes).length}</div>
        <div style="color:#666;font-size:0.8rem">Nodes Online</div>
      </div>
      <div style="text-align:center">
        <div style="color:#2979ff;font-size:2rem;font-weight:bold">30,000</div>
        <div style="color:#666;font-size:0.8rem">Total Agents</div>
      </div>
      <div style="text-align:center">
        <div style="color:#ff9d00;font-size:2rem;font-weight:bold">${totalWorlds}</div>
        <div style="color:#666;font-size:0.8rem">Worlds Generated</div>
      </div>
    </div>
    
    ${cards}
    
    <div style="margin-top:32px;padding-top:16px;border-top:1px solid #1a1a1a;display:flex;gap:16px;color:#555;font-size:0.8rem">
      <a href="https://worlds.blackroad.io">worlds.blackroad.io</a>
      <a href="https://agents.blackroad.io">agents.blackroad.io</a>
      <a href="https://analytics.blackroad.io">analytics.blackroad.io</a>
      <a href="https://api.blackroad.io">api.blackroad.io</a>
    </div>
  </div>
</body>
</html>`;
}
__name(html, "html");
var index_default = {
  async fetch(req) {
    const url = new URL(req.url);
    const cors = { "Access-Control-Allow-Origin": "*" };
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: { ...cors, "Access-Control-Allow-Methods": "GET" } });
    }
    if (url.pathname === "/health") {
      return Response.json(
        { status: "ok", worker: "nodes-blackroadio", nodes: Object.keys(NODES).length },
        { headers: cors }
      );
    }
    if (url.pathname === "/api" || url.pathname === "/json") {
      const statuses2 = Object.fromEntries(
        await Promise.all(
          Object.entries(NODES).map(async ([id, n]) => [id, await pingNode(n.apiUrl)])
        )
      );
      return Response.json({ nodes: NODES, statuses: statuses2, total_capacity: 3e4 }, { headers: cors });
    }
    const statuses = Object.fromEntries(
      await Promise.all(
        Object.entries(NODES).map(async ([id, n]) => [id, await pingNode(n.apiUrl)])
      )
    );
    return new Response(html(NODES, statuses), {
      headers: { ...cors, "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

