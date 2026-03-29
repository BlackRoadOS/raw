var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var index_default = {
  async fetch(request, env) {
    const cors = { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(request.url);
    const path = url.pathname;
    const j = /* @__PURE__ */ __name((d, s = 200) => new Response(JSON.stringify(d, null, 2), { status: s, headers: cors }), "j");
    async function getFleetState() {
      const raw = await env.STATS_CACHE.get("fleet_telemetry");
      const data = raw ? JSON.parse(raw) : null;
      const lastPush = await env.STATS_CACHE.get("last_push_time");
      const lastNode = await env.STATS_CACHE.get("last_push_node");
      const history = JSON.parse(await env.STATS_CACHE.get("push_history") || "[]");
      const nodes = {};
      let totalModels = 0;
      for (const name of ["alice", "cecilia", "octavia", "aria"]) {
        const lastSeen = await env.STATS_CACHE.get(`node_${name}_last_seen`);
        const ollamaRaw = await env.STATS_CACHE.get(`node_${name}_ollama`);
        const ollama = ollamaRaw ? JSON.parse(ollamaRaw) : null;
        const online = lastSeen ? Date.now() - new Date(lastSeen).getTime() < 18e5 : false;
        nodes[name] = { online, last_seen: lastSeen, ollama_models: ollama?.model_count || 0 };
        totalModels += ollama?.model_count || 0;
      }
      return { data, lastPush, lastNode, history, nodes, totalModels, summary: data?.summary || {} };
    }
    __name(getFleetState, "getFleetState");
    if (path === "/" || path === "/status") {
      const fleet = await getFleetState();
      const onlineNodes = Object.values(fleet.nodes).filter((n) => n.online).length;
      let piStatus = "unknown";
      if (fleet.lastPush) {
        const age = Date.now() - new Date(fleet.lastPush).getTime();
        piStatus = age < 12e5 ? "healthy" : age < 36e5 ? "stale" : "offline";
      }
      return j({
        _name: "BlackRoad Command Center",
        _version: "2.0",
        status: onlineNodes > 0 ? "operational" : "degraded",
        fleet: {
          status: piStatus,
          nodes_online: onlineNodes,
          total_nodes: 4,
          last_push: fleet.lastPush,
          last_node: fleet.lastNode,
          nodes: fleet.nodes
        },
        totals: {
          repos: fleet.summary.repos || 0,
          workers: fleet.summary.workers || 0,
          ollama_models: fleet.totalModels,
          cloudflare_projects: fleet.summary.cloudflare_projects || 0,
          domains: fleet.summary.cloudflare_domains || 0
        },
        push_history: fleet.history.slice(0, 5),
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    if (path === "/health") {
      const fleet = await getFleetState();
      const online = Object.values(fleet.nodes).filter((n) => n.online).length;
      return j({
        status: online > 0 ? "healthy" : "degraded",
        nodes_online: online,
        last_push: fleet.lastPush
      });
    }
    if (path === "/nodes") {
      const fleet = await getFleetState();
      return j(fleet.nodes);
    }
    if (path === "/dispatch" && request.method === "GET") {
      return j({
        commands: [
          { name: "status", description: "Get full fleet status" },
          { name: "health", description: "Quick health check" },
          { name: "nodes", description: "Per-node detail" },
          { name: "history", description: "Push history" }
        ]
      });
    }
    if (path === "/history") {
      const fleet = await getFleetState();
      return j({ history: fleet.history });
    }
    return j({ error: "not found", routes: ["/", "/status", "/health", "/nodes", "/dispatch", "/history"] }, 404);
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

