var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=120", ...CORS, ...extra }
  });
}
__name(json, "json");
var index_default = {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    const url = new URL(request.url);
    const path = url.pathname;
    const cf = request.cf || {};
    if (path === "/push" && request.method === "POST") return handlePush(request, env);
    if (path === "/" || path === "/stats") return handleStats(env);
    if (path === "/fleet") return handleFleet(env);
    if (path === "/edge") return handleEdge(cf);
    if (path === "/health") return handleHealth(env, cf);
    if (path === "/space") return handleSpace(env, cf);
    return json({ error: "not found", routes: ["/", "/stats", "/fleet", "/edge", "/health", "/space", "/push"] }, 404);
  }
};
async function handlePush(request, env) {
  const auth = request.headers.get("Authorization");
  if (!auth || auth !== `Bearer ${env.PUSH_SECRET}`) {
    return json({ error: "unauthorized" }, 401);
  }
  const body = await request.json();
  const node = body._served_by || "unknown";
  const ts = (/* @__PURE__ */ new Date()).toISOString();
  let existing = {};
  try {
    const raw = await env.STATS_CACHE.get("fleet_telemetry");
    if (raw) existing = JSON.parse(raw);
  } catch {
  }
  const merged = { ...body };
  if ((existing.cloudflare?.total_projects || 0) > (body.cloudflare?.total_projects || 0)) {
    merged.cloudflare = existing.cloudflare;
  }
  if ((existing.github?.total_repos || 0) > (body.github?.total_repos || 0)) {
    merged.github = existing.github;
  }
  if (existing.summary && body.summary) {
    for (const key of Object.keys(existing.summary)) {
      if ((existing.summary[key] || 0) > (merged.summary[key] || 0)) {
        merged.summary[key] = existing.summary[key];
      }
    }
  }
  if ((existing.gitea?.repos?.length || 0) > (body.gitea?.repos?.length || 0)) {
    merged.gitea = existing.gitea;
  }
  await env.STATS_CACHE.put("fleet_telemetry", JSON.stringify(merged), { expirationTtl: 7200 });
  await env.STATS_CACHE.put("last_push_time", ts);
  await env.STATS_CACHE.put("last_push_node", node);
  await env.STATS_CACHE.put(`node_${node}_last_seen`, ts, { expirationTtl: 7200 });
  await env.STATS_CACHE.put(`node_${node}_data`, JSON.stringify(body.fleet?.collector_node || {}), { expirationTtl: 7200 });
  const nodeOllama = body.ai?.ollama?.nodes?.[node];
  if (nodeOllama && nodeOllama.online) {
    await env.STATS_CACHE.put(`node_${node}_ollama`, JSON.stringify(nodeOllama), { expirationTtl: 7200 });
  }
  let history = [];
  try {
    const h = await env.STATS_CACHE.get("push_history");
    if (h) history = JSON.parse(h);
  } catch {
  }
  history.unshift({ node, time: ts, repos: body.summary?.repos, loc: body.summary?.estimated_loc });
  if (history.length > 20) history = history.slice(0, 20);
  await env.STATS_CACHE.put("push_history", JSON.stringify(history), { expirationTtl: 86400 });
  return json({ ok: true, node, time: ts });
}
__name(handlePush, "handlePush");
async function handleStats(env) {
  const raw = await env.STATS_CACHE.get("fleet_telemetry");
  if (raw) {
    const data = JSON.parse(raw);
    const lastPush = await env.STATS_CACHE.get("last_push_time");
    const lastNode = await env.STATS_CACHE.get("last_push_node");
    return json({
      _generated: data._generated,
      _source: "pi-fleet-mesh",
      _push_node: lastNode,
      _last_push: lastPush,
      _version: data._version,
      github: data.github,
      cloudflare: {
        total_projects: data.cloudflare?.total_projects || 0,
        total_domains: data.cloudflare?.total_domains || 0,
        projects: data.cloudflare?.projects || []
      },
      summary: data.summary
    });
  }
  return json(await directFallback(env));
}
__name(handleStats, "handleStats");
async function handleFleet(env) {
  const raw = await env.STATS_CACHE.get("fleet_telemetry");
  if (!raw) return json({ error: "no fleet data yet \u2014 waiting for Pi push" }, 503);
  const data = JSON.parse(raw);
  const lastPush = await env.STATS_CACHE.get("last_push_time");
  const lastNode = await env.STATS_CACHE.get("last_push_node");
  const history = JSON.parse(await env.STATS_CACHE.get("push_history") || "[]");
  const nodeStatus = {};
  let totalOllamaModels = 0, totalOllamaSize = 0;
  const allOllamaNodes = {};
  for (const name of ["alice", "cecilia", "octavia", "aria"]) {
    const lastSeen = await env.STATS_CACHE.get(`node_${name}_last_seen`);
    const nodeData = await env.STATS_CACHE.get(`node_${name}_data`);
    const ollamaData = await env.STATS_CACHE.get(`node_${name}_ollama`);
    nodeStatus[name] = {
      last_seen: lastSeen,
      online: lastSeen ? Date.now() - new Date(lastSeen).getTime() < 18e5 : false,
      system: nodeData ? JSON.parse(nodeData) : null
    };
    if (ollamaData) {
      const od = JSON.parse(ollamaData);
      allOllamaNodes[name] = od;
      totalOllamaModels += od.model_count || 0;
      totalOllamaSize += od.total_size_gb || 0;
    }
  }
  const ai = data.ai || {};
  ai.ollama = {
    total_models: totalOllamaModels || ai.ollama?.total_models || 0,
    total_size_gb: Math.round(totalOllamaSize * 100) / 100 || ai.ollama?.total_size_gb || 0,
    nodes: Object.keys(allOllamaNodes).length ? allOllamaNodes : ai.ollama?.nodes || {}
  };
  return json({
    _source: "pi-fleet-mesh",
    _last_push: lastPush,
    _push_node: lastNode,
    _push_history: history,
    infrastructure: {
      pi_nodes: nodeStatus,
      mesh_latency: data.fleet?.mesh_latency || {},
      wireguard: data.fleet?.wireguard || {}
    },
    ai,
    gitea: data.gitea || {},
    cloudflare_full: {
      pages: data.cloudflare?.total_projects || 0,
      custom_domains: data.cloudflare?.custom_domains || 0,
      kv: data.cloudflare?.kv_namespaces || 0,
      d1: data.cloudflare?.d1_databases || 0,
      r2: data.cloudflare?.r2_buckets || 0,
      workers: data.cloudflare?.workers || 0,
      dns_zones: data.cloudflare?.dns_zones || 0,
      worker_list: data.cloudflare?.worker_list || [],
      zone_list: data.cloudflare?.zone_list || []
    },
    github: data.github,
    summary: data.summary
  });
}
__name(handleFleet, "handleFleet");
async function handleEdge(cf) {
  return json({
    edge: {
      colo: cf.colo || "unknown",
      country: cf.country || "unknown",
      city: cf.city || "unknown",
      region: cf.region || "unknown",
      timezone: cf.timezone || "unknown",
      latitude: cf.latitude || null,
      longitude: cf.longitude || null,
      asn: cf.asn || null,
      asOrganization: cf.asOrganization || null,
      httpProtocol: cf.httpProtocol || null,
      tlsVersion: cf.tlsVersion || null,
      clientTcpRtt: cf.clientTcpRtt || null
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    message: "You are connected to BlackRoad OS edge infrastructure"
  });
}
__name(handleEdge, "handleEdge");
async function handleHealth(env, cf) {
  const lastPush = await env.STATS_CACHE.get("last_push_time");
  const lastNode = await env.STATS_CACHE.get("last_push_node");
  const raw = await env.STATS_CACHE.get("fleet_telemetry");
  let piStatus = "unknown";
  if (lastPush) {
    const age = Date.now() - new Date(lastPush).getTime();
    piStatus = age < 12e5 ? "healthy" : age < 36e5 ? "stale" : "offline";
  }
  const data = raw ? JSON.parse(raw) : null;
  return json({
    status: "operational",
    worker: {
      version: "2.0-constellation",
      edge: cf.colo || "unknown",
      region: cf.country || "unknown"
    },
    pi_mesh: {
      status: piStatus,
      last_push: lastPush,
      last_node: lastNode,
      nodes_online: data?.fleet?.nodes_online || 0
    },
    kv: {
      bound: !!env.STATS_CACHE,
      has_data: !!raw
    },
    services: {
      github: data ? "connected" : "pending",
      cloudflare: data?.cloudflare?.total_projects > 0 ? "connected" : "pending",
      ollama: data?.ai?.ollama?.total_models > 0 ? "connected" : "pending",
      gitea: data?.gitea?.online ? "connected" : "pending"
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
}
__name(handleHealth, "handleHealth");
async function handleSpace(env, cf) {
  const raw = await env.STATS_CACHE.get("fleet_telemetry");
  const data = raw ? JSON.parse(raw) : null;
  const lastPush = await env.STATS_CACHE.get("last_push_time");
  const lastNode = await env.STATS_CACHE.get("last_push_node");
  const history = JSON.parse(await env.STATS_CACHE.get("push_history") || "[]");
  let totalOllamaModels = 0, totalOllamaSize = 0;
  const allOllamaNodes = {};
  for (const name of ["alice", "cecilia", "octavia", "aria"]) {
    const ollamaData = await env.STATS_CACHE.get(`node_${name}_ollama`);
    if (ollamaData) {
      const od = JSON.parse(ollamaData);
      allOllamaNodes[name] = od;
      totalOllamaModels += od.model_count || 0;
      totalOllamaSize += od.total_size_gb || 0;
    }
  }
  const s = data?.summary || {};
  return json({
    _name: "BlackRoad OS \u2014 Space View",
    _version: "2.0-constellation",
    _edge: { colo: cf.colo, country: cf.country, city: cf.city, lat: cf.latitude, lon: cf.longitude },
    _source: { node: lastNode, time: lastPush },
    totals: {
      github_repos: s.repos || 0,
      github_orgs: s.orgs || 0,
      estimated_loc: s.estimated_loc || 0,
      cloudflare_projects: s.cloudflare_projects || 0,
      cloudflare_domains: s.cloudflare_domains || 0,
      cloudflare_workers: s.workers || 0,
      cloudflare_kv: s.kv_namespaces || 0,
      cloudflare_d1: s.d1_databases || 0,
      cloudflare_r2: s.r2_buckets || 0,
      dns_zones: s.dns_zones || 0,
      pi_nodes: s.pi_nodes_online || 0,
      ollama_models: totalOllamaModels || s.ollama_models || 0,
      ollama_size_gb: Math.round((totalOllamaSize || s.ollama_size_gb || 0) * 100) / 100,
      hailo_tops: s.hailo_tops || 0,
      gitea_repos: s.gitea_repos || 0
    },
    github: data?.github || {},
    cloudflare: data?.cloudflare || {},
    ai: {
      ...data?.ai || {},
      ollama: {
        total_models: totalOllamaModels || data?.ai?.ollama?.total_models || 0,
        total_size_gb: Math.round((totalOllamaSize || data?.ai?.ollama?.total_size_gb || 0) * 100) / 100,
        nodes: Object.keys(allOllamaNodes).length ? allOllamaNodes : data?.ai?.ollama?.nodes || {}
      }
    },
    fleet: data?.fleet || {},
    gitea: data?.gitea || {},
    push_history: history
  });
}
__name(handleSpace, "handleSpace");
async function directFallback(env) {
  const orgs = env.GITHUB_ORGS.split(",");
  const gh = { "User-Agent": "BlackRoad", Accept: "application/vnd.github.v3+json" };
  if (env.GITHUB_TOKEN) gh["Authorization"] = `token ${env.GITHUB_TOKEN}`;
  const results = await Promise.all(orgs.map((o) => fetch(`https://api.github.com/orgs/${o}`, { headers: gh }).then((r) => r.ok ? r.json() : null).catch(() => null)));
  const userData = await fetch(`https://api.github.com/users/${env.GITHUB_USER}`, { headers: gh }).then((r) => r.ok ? r.json() : null).catch(() => null);
  let pub = 0, priv = 0, orgCount = 0;
  const orgDetails = [];
  for (let i = 0; i < orgs.length; i++) {
    const d = results[i];
    if (d) {
      orgCount++;
      const p = d.public_repos || 0, pr = d.total_private_repos || 0;
      pub += p;
      priv += pr;
      orgDetails.push({ name: orgs[i], public_repos: p, private_repos: pr, total: p + pr });
    }
  }
  const personal = userData?.public_repos || 0;
  pub += personal;
  return {
    _generated: (/* @__PURE__ */ new Date()).toISOString(),
    _source: "direct-api-fallback",
    github: { total_repos: pub + priv, public_repos: pub, private_repos: priv, personal_repos: personal, org_count: orgCount, orgs: orgDetails.sort((a, b) => b.total - a.total), languages: [], total_size_kb: 0, estimated_loc: 0 },
    cloudflare: { total_projects: 0, total_domains: 0, projects: [] },
    summary: { repos: pub + priv, orgs: orgCount, public_repos: pub, cloudflare_projects: 0, cloudflare_domains: 0, estimated_loc: 0 }
  };
}
__name(directFallback, "directFallback");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

