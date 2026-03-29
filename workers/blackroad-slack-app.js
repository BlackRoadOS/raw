var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
async function getFleetData(env) {
  const raw = await env.STATS_CACHE.get("fleet_telemetry");
  const data = raw ? JSON.parse(raw) : null;
  const s = data?.summary || {};
  let totalModels = 0, totalSize = 0;
  const nodeStatus = {};
  for (const name of ["alice", "cecilia", "octavia", "aria"]) {
    const lastSeen = await env.STATS_CACHE.get(`node_${name}_last_seen`);
    const ollama = await env.STATS_CACHE.get(`node_${name}_ollama`);
    const od = ollama ? JSON.parse(ollama) : null;
    nodeStatus[name] = {
      online: lastSeen ? Date.now() - new Date(lastSeen).getTime() < 18e5 : false,
      last_seen: lastSeen,
      models: od?.model_count || 0
    };
    totalModels += od?.model_count || 0;
    totalSize += od?.total_size_gb || 0;
  }
  return {
    repos: s.repos || 0,
    orgs: s.orgs || 0,
    loc: s.estimated_loc || 0,
    workers: s.workers || 0,
    cf_projects: s.cloudflare_projects || 0,
    domains: s.cloudflare_domains || 0,
    ollama_models: totalModels,
    ollama_size: Math.round(totalSize * 100) / 100,
    nodes: nodeStatus,
    nodes_online: Object.values(nodeStatus).filter((n) => n.online).length
  };
}
__name(getFleetData, "getFleetData");
function statusBlocks(d) {
  const nodeLines = Object.entries(d.nodes).map(
    ([name, n]) => `${n.online ? "\u{1F7E2}" : "\u{1F534}"} *${name}* \u2014 ${n.online ? `online, ${n.models} models` : "offline"}`
  ).join("\n");
  return [
    { type: "header", text: { type: "plain_text", text: "\u25C6 BlackRoad OS \u2014 Fleet Status" } },
    { type: "section", text: { type: "mrkdwn", text: `*Pi Fleet*
${nodeLines}` } },
    { type: "divider" },
    { type: "section", fields: [
      { type: "mrkdwn", text: `*GitHub*
${d.repos.toLocaleString()} repos across ${d.orgs} orgs` },
      { type: "mrkdwn", text: `*Lines of Code*
${(d.loc / 1e6).toFixed(1)}M estimated` }
    ] },
    { type: "section", fields: [
      { type: "mrkdwn", text: `*Cloudflare*
${d.workers} workers, ${d.cf_projects} pages, ${d.domains} domains` },
      { type: "mrkdwn", text: `*Ollama*
${d.ollama_models} models (${d.ollama_size}GB)` }
    ] },
    { type: "section", fields: [
      { type: "mrkdwn", text: `*Nodes Online*
${d.nodes_online}/4` },
      { type: "mrkdwn", text: `*Hailo AI*
52 TOPS (2x Hailo-8)` }
    ] },
    { type: "context", elements: [{ type: "mrkdwn", text: "Live data from Pi fleet mesh \u2192 Cloudflare KV" }] }
  ];
}
__name(statusBlocks, "statusBlocks");
function agentBlocks(d) {
  const lines = Object.entries(d.nodes).map(([name, n]) => {
    const status = n.online ? "\u{1F7E2} Online" : "\u{1F534} Offline";
    const seen = n.last_seen ? new Date(n.last_seen).toISOString().replace("T", " ").slice(0, 19) : "never";
    return `*${name}* \u2014 ${status} | ${n.models} models | Last: ${seen}`;
  }).join("\n");
  return [
    { type: "header", text: { type: "plain_text", text: "\u25C6 BlackRoad OS \u2014 Agent Fleet" } },
    { type: "section", text: { type: "mrkdwn", text: lines } }
  ];
}
__name(agentBlocks, "agentBlocks");
var index_default = {
  async fetch(request, env) {
    const cors = { "Access-Control-Allow-Origin": "*" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok" }), { headers: { "Content-Type": "application/json", ...cors } });
    }
    if (request.method === "POST") {
      const body = await request.text();
      const params = new URLSearchParams(body);
      const command = (params.get("text") || "status").trim().toLowerCase();
      const d2 = await getFleetData(env);
      let blocks;
      if (command === "agents" || command === "fleet") {
        blocks = agentBlocks(d2);
      } else {
        blocks = statusBlocks(d2);
      }
      return new Response(JSON.stringify({
        response_type: "in_channel",
        blocks
      }), { headers: { "Content-Type": "application/json" } });
    }
    const d = await getFleetData(env);
    return new Response(JSON.stringify(d, null, 2), { headers: { "Content-Type": "application/json", ...cors } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

