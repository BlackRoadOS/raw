// index.js
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Cache-Control": "public, max-age=60"
};
var PI_NODES = {
  alice: { ip: "192.168.4.49", role: "gateway", hw: "Pi 400 (4GB)" },
  cecilia: { ip: "192.168.4.96", role: "ai-primary", hw: "Pi 5 (8GB, NVMe, Hailo-8)" },
  octavia: { ip: "192.168.4.97", role: "storage", hw: "Pi 5 (8GB, 1TB NVMe, Hailo-8)" },
  aria: { ip: "192.168.4.98", role: "edge", hw: "Pi 5 (8GB)" }
};
var index_default = {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const raw = await env.STATS_CACHE.get("fleet_telemetry");
    const data = raw ? JSON.parse(raw) : null;
    const ollamaNodes = {};
    let totalModels = 0, totalSize = 0;
    for (const name of Object.keys(PI_NODES)) {
      const od = await env.STATS_CACHE.get(`node_${name}_ollama`);
      if (od) {
        const parsed = JSON.parse(od);
        ollamaNodes[name] = parsed;
        totalModels += parsed.model_count || 0;
        totalSize += parsed.total_size_gb || 0;
      }
    }
    if (path === "/" || path === "/health") {
      const lastPush = await env.STATS_CACHE.get("last_push_time");
      return Response.json({
        name: "BlackRoad Fleet Gateway",
        version: 6,
        status: data ? "operational" : "no-data",
        last_push: lastPush,
        ollama: { models: totalModels, size_gb: Math.round(totalSize * 100) / 100 },
        hailo_tops: data?.ai?.hailo?.present ? 52 : 0,
        endpoints: ["/", "/models", "/nodes", "/fleet", "/space"]
      }, { headers: CORS });
    }
    if (path === "/models" || path === "/ollama") {
      return Response.json({
        total_models: totalModels,
        total_size_gb: Math.round(totalSize * 100) / 100,
        hailo_tops: 52,
        nodes: ollamaNodes
      }, { headers: CORS });
    }
    if (path === "/nodes") {
      const nodeStatus = {};
      for (const [name, info] of Object.entries(PI_NODES)) {
        const lastSeen = await env.STATS_CACHE.get(`node_${name}_last_seen`);
        nodeStatus[name] = {
          ...info,
          last_seen: lastSeen,
          online: lastSeen ? Date.now() - new Date(lastSeen).getTime() < 18e5 : false,
          ollama: ollamaNodes[name] ? { models: ollamaNodes[name].model_count, size_gb: ollamaNodes[name].total_size_gb } : null
        };
      }
      return Response.json({ nodes: nodeStatus, timestamp: (/* @__PURE__ */ new Date()).toISOString() }, { headers: CORS });
    }
    if (path === "/fleet" || path === "/space") {
      if (!data) return Response.json({ error: "no data" }, { status: 503, headers: CORS });
      return Response.json({
        ...data,
        ai: {
          ...data.ai || {},
          ollama: { total_models: totalModels, total_size_gb: Math.round(totalSize * 100) / 100, nodes: ollamaNodes }
        }
      }, { headers: CORS });
    }
    return Response.json({ error: "not found" }, { status: 404, headers: CORS });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

