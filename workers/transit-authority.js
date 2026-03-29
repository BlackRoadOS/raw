var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var tmp_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (path === "/health" || path === "/_health") {
      return json({ status: "ok", worker: "transit-authority", version: "1.0.0", uptime: Date.now() });
    }
    if (path === "/api/status") return json(await getSystemStatus(env));
    if (path === "/api/routes") return json(getRouteMap());
    if (path === "/api/nodes") return json(getNodeHealth(env));
    if (path === "/api/dispatch") return handleDispatch(request, env);
    if (path === "/api/circuit") return json(getCircuitState(env));
    if (path === "/api/train") return handleTrain(request, env);
    if (path === "/api/metro") return handleMetro(request, env);
    if (path === "/api/emergency") return handleEmergency(request, env);
    if (path === "/api/walkability") return json(getWalkabilityMap());
    return new Response(renderTransitUI(), {
      headers: { "Content-Type": "text/html", ...corsHeaders() }
    });
  }
};
var NODES = {
  // ── Pis (Local Streets) ───────────────────────────────────
  alice: { ip: "192.168.4.49", wg: "10.0.0.1", role: "gateway", zone: "residential", services: ["nginx", "pihole", "postgres", "qdrant", "redis"], emergency: "fire-dept", capacity: 10, transit: ["metro", "bus", "pedestrian"] },
  cecilia: { ip: "192.168.4.96", wg: "10.0.0.2", role: "compute", zone: "industrial", services: ["ollama", "minio", "postgres", "influxdb"], emergency: "hospital", capacity: 8, transit: ["metro", "train-cargo", "bus"] },
  octavia: { ip: "192.168.4.101", wg: "10.0.0.3", role: "platform", zone: "commercial", services: ["gitea", "nats", "docker", "workers"], emergency: "cemetery", capacity: 12, transit: ["metro", "train-cargo", "train-passenger", "bus"] },
  aria: { ip: "192.168.4.98", wg: "10.0.0.4", role: "monitoring", zone: "utilities", services: ["headscale", "cloudflared", "nginx", "influxdb"], emergency: "garbage", capacity: 6, transit: ["metro", "bus", "bike"] },
  lucidia: { ip: "192.168.4.38", wg: "10.0.0.5", role: "security", zone: "government", services: ["powerdns", "nginx", "ollama", "gh-runners"], emergency: "police", capacity: 8, transit: ["metro", "bus", "cable-car"] },
  // ── Droplets (Ports / Harbors) ────────────────────────────
  gematria: { ip: "157.245.x.x", wg: "10.0.0.10", role: "edge", zone: "harbor", services: ["caddy", "ollama", "powerdns"], emergency: "disaster-hq", capacity: 20, transit: ["ferry", "highway", "train-cargo"] },
  anastasia: { ip: "159.203.x.x", wg: "10.0.0.11", role: "compute", zone: "harbor", services: ["caddy", "ollama"], emergency: "coast-guard", capacity: 15, transit: ["ferry", "highway"] },
  // ── Cloud (Highways) ──────────────────────────────────────
  cloudflare: { ip: "edge", wg: null, role: "highway", zone: "highway", services: ["workers", "d1", "kv", "r2", "pages"], emergency: "highway-patrol", capacity: 1e4, transit: ["highway", "helicopter"] },
  salesforce: { ip: "external", wg: null, role: "cargo-hub", zone: "cargo-hub", services: ["crm", "memory-delivery"], emergency: null, capacity: 1e3, transit: ["ferry", "train-cargo"] }
};
var TRANSPORT = {
  highway: { protocol: "cloudflare-edge", capacity: 1e4, speed: "fastest", stops: false, cost: "$$", notes: "Never stops. Entrance/exit ramps only." },
  "train-cargo": { protocol: "nats-pub-sub", capacity: 500, speed: "fast", stops: true, cost: "$", notes: "Heavy payloads on dedicated tracks. Packet loss = train never arrived." },
  "train-passenger": { protocol: "agent-messages", capacity: 200, speed: "fast", stops: true, cost: "$", notes: "Agents riding between nodes. Dedicated lines per division." },
  metro: { protocol: "wireguard", capacity: 300, speed: "fast", stops: false, cost: "free", notes: "Underground. Immune to surface traffic. Direct routes." },
  bus: { protocol: "http", capacity: 30, speed: "slow", stops: true, cost: "free", notes: "Goes everywhere. Stuck in traffic. Low capacity." },
  tram: { protocol: "websocket", capacity: 90, speed: "medium", stops: true, cost: "$", notes: "Dedicated lanes. Medium capacity. Step up from HTTP." },
  monorail: { protocol: "grpc", capacity: 180, speed: "fast", stops: true, cost: "$$", notes: "6x bus capacity. Runs above existing roads." },
  ferry: { protocol: "cross-ocean-tcp", capacity: 50, speed: "slow", stops: true, cost: "$$", notes: "Crosses water (internet). Slow to dock." },
  "cable-car": { protocol: "ssh-tunnel", capacity: 20, speed: "medium", stops: true, cost: "$", notes: "Gets up steep terrain (NAT, firewalls)." },
  blimp: { protocol: "broadcast", capacity: 35, speed: "slowest", stops: false, cost: "$", notes: "Everyone can see it. Announcements only." },
  helicopter: { protocol: "on-demand-worker", capacity: 5, speed: "fastest", stops: false, cost: "$$$", notes: "Point-to-point VIP. Expensive." },
  pedestrian: { protocol: "unix-socket", capacity: 999, speed: "instant", stops: false, cost: "free", notes: "Same-node IPC. No vehicles needed." },
  bike: { protocol: "mdns", capacity: 100, speed: "fast", stops: false, cost: "free", notes: "Local discovery. No infrastructure needed." }
};
var circuitState = {};
function getCircuitState(env) {
  const nodes = Object.keys(NODES);
  const circuits = {};
  for (const node of nodes) {
    circuits[node] = circuitState[node] || { state: "green", failures: 0, lastCheck: null, lastSuccess: null };
  }
  return { circuits, legend: { green: "flowing", orange: "testing recovery", red: "blocked \u2014 rerouting" } };
}
__name(getCircuitState, "getCircuitState");
function tripCircuit(node) {
  if (!circuitState[node]) circuitState[node] = { state: "green", failures: 0, lastCheck: null, lastSuccess: null };
  circuitState[node].failures++;
  circuitState[node].lastCheck = (/* @__PURE__ */ new Date()).toISOString();
  if (circuitState[node].failures >= 5) {
    circuitState[node].state = "red";
  } else if (circuitState[node].failures >= 2) {
    circuitState[node].state = "orange";
  }
}
__name(tripCircuit, "tripCircuit");
function createPackets(data, maxSize = 1024) {
  const str = typeof data === "string" ? data : JSON.stringify(data);
  const packets = [];
  const totalPackets = Math.ceil(str.length / maxSize);
  const sessionId = crypto.randomUUID();
  for (let i = 0; i < totalPackets; i++) {
    packets.push({
      sessionId,
      seq: i,
      total: totalPackets,
      ttl: 7,
      // max 7 hops before packet dies (prevents infinite loops)
      payload: str.slice(i * maxSize, (i + 1) * maxSize),
      timestamp: Date.now(),
      route: []
      // hop history
    });
  }
  return packets;
}
__name(createPackets, "createPackets");
function hopPacket(packet, currentNode) {
  packet.ttl--;
  packet.route.push({ node: currentNode, time: Date.now() });
  if (packet.ttl <= 0) {
    return { dropped: true, reason: "TTL expired \u2014 train never arrived", packet };
  }
  return { dropped: false, packet };
}
__name(hopPacket, "hopPacket");
var ADJACENCY = {
  cloudflare: ["gematria", "anastasia"],
  gematria: ["cloudflare", "alice", "cecilia", "octavia", "aria", "lucidia", "anastasia"],
  anastasia: ["cloudflare", "gematria"],
  alice: ["gematria", "cecilia", "octavia", "aria", "lucidia"],
  cecilia: ["gematria", "alice", "octavia", "aria"],
  octavia: ["gematria", "alice", "cecilia", "lucidia"],
  aria: ["gematria", "alice", "cecilia"],
  lucidia: ["gematria", "alice", "octavia"],
  salesforce: ["cloudflare"]
};
function findRoute(from, to) {
  const visited = /* @__PURE__ */ new Set([from]);
  const queue = [[from]];
  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];
    if (current === to) return { path, hops: path.length - 1, transport: recommendTransport(from, to, path.length - 1) };
    for (const neighbor of ADJACENCY[current] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }
  return { path: null, hops: -1, error: "No route found" };
}
__name(findRoute, "findRoute");
function recommendTransport(from, to, hops) {
  if (from === to) return "pedestrian";
  const piNodes = ["alice", "cecilia", "octavia", "aria", "lucidia"];
  if (piNodes.includes(from) && piNodes.includes(to)) return hops === 1 ? "metro" : "train-passenger";
  const droplets = ["gematria", "anastasia"];
  if (piNodes.includes(from) && droplets.includes(to)) return "cable-car";
  if (droplets.includes(from) && piNodes.includes(to)) return "cable-car";
  if (from === "cloudflare" || to === "cloudflare") return "highway";
  if (to === "salesforce") return "ferry";
  return "train-cargo";
}
__name(recommendTransport, "recommendTransport");
var MEMORY_CIRCUITS = {
  "short-term": {
    route: ["cloudflare", "gematria", "alice"],
    transport: "metro",
    storage: "redis",
    ttl: 300,
    // 5 min
    notes: "Fast local cache. Walking distance."
  },
  "working": {
    route: ["cloudflare", "gematria", "octavia"],
    transport: "train-passenger",
    storage: "sqlite",
    ttl: 3600,
    // 1 hour
    notes: "Agent workspace. Gitea, NATS, Docker."
  },
  "long-term": {
    route: ["cloudflare", "gematria", "cecilia"],
    transport: "train-cargo",
    storage: "postgresql",
    ttl: null,
    // permanent
    notes: "Heavy storage. Async. Never blocks the main line."
  },
  "delivery": {
    route: ["cecilia", "gematria", "cloudflare", "salesforce"],
    transport: "ferry",
    storage: "crm",
    ttl: null,
    notes: "Memory \u2192 Salesforce. The cargo hub. Cross-ocean."
  },
  "emergency": {
    route: ["*", "gematria"],
    transport: "helicopter",
    storage: "d1",
    ttl: 60,
    notes: "VIP urgent. Skip everything. Direct to edge."
  }
};
var EMERGENCY_SERVICES = {
  "fire-dept": {
    node: "alice",
    role: "Circuit breaker / auto-restart",
    action: "Detects cascade failures, trips breakers, restarts downed services",
    coverage: ["alice", "cecilia", "octavia", "aria", "lucidia"]
  },
  hospital: {
    node: "cecilia",
    role: "Health checks / diagnostics AI",
    action: "Ollama runs diagnostics, identifies sick nodes, prescribes fixes",
    coverage: ["cecilia", "alice", "octavia"]
  },
  police: {
    node: "lucidia",
    role: "Security / intrusion detection",
    action: "PowerDNS blocks bad actors, .onion enforces anonymity, firewall rules",
    coverage: ["*"]
  },
  "disaster-hq": {
    node: "gematria",
    role: "Watchdog / edge visibility",
    action: "Caddy sees all traffic first, triggers alerts, coordinates response",
    coverage: ["gematria", "cloudflare"]
  },
  garbage: {
    node: "aria",
    role: "Memory cleanup / log rotation",
    action: "InfluxDB prunes old metrics, log rotation, dead data collection",
    coverage: ["aria", "alice", "cecilia"]
  },
  cemetery: {
    node: "octavia",
    role: "Dead letter queue",
    action: "Failed requests go here. Archived in Gitea. Post-mortem analysis.",
    coverage: ["octavia"]
  }
};
function getWalkabilityMap() {
  return {
    principle: "Citizens will walk really far if the path is direct. Same with processes \u2014 same-node = unix socket, not NATS.",
    zones: {
      alice: { walkable: ["nginx\u2194redis", "nginx\u2194postgres", "nginx\u2194qdrant", "pihole\u2194nginx"], protocol: "unix-socket", cost: "free" },
      cecilia: { walkable: ["ollama\u2194minio", "ollama\u2194postgres", "postgres\u2194influxdb"], protocol: "unix-socket", cost: "free" },
      octavia: { walkable: ["gitea\u2194nats", "gitea\u2194docker", "nats\u2194workers", "docker\u2194workers"], protocol: "unix-socket", cost: "free" },
      aria: { walkable: ["headscale\u2194cloudflared", "nginx\u2194influxdb"], protocol: "unix-socket", cost: "free" },
      lucidia: { walkable: ["powerdns\u2194nginx", "ollama\u2194nginx", "gh-runners\u2194nginx"], protocol: "unix-socket", cost: "free" }
    },
    bikeLanes: {
      description: "mDNS local discovery \u2014 services find each other without infrastructure",
      routes: ["alice\u2194cecilia (LAN)", "alice\u2194octavia (LAN)", "alice\u2194aria (LAN)", "alice\u2194lucidia (LAN)"],
      protocol: "mdns / avahi",
      cost: "free"
    }
  };
}
__name(getWalkabilityMap, "getWalkabilityMap");
function getTenCommandments() {
  return [
    { num: 1, rule: "Main line trains NEVER stop", impl: "CF edge router never blocks. Traffic merges/exits via ramps." },
    { num: 2, rule: "Never mix cargo and passenger", impl: "Data payloads (NATS) and agent messages on SEPARATE lines." },
    { num: 3, rule: "Every terminal has a bypass", impl: "Every Pi has a failover route. One-train-length buffer." },
    { num: 4, rule: "Trains take the most direct route", impl: "BFS hop counting. Lowest TTL wins." },
    { num: 5, rule: "Isolate international from local", impl: "External traffic (internet) never touches internal (WireGuard)." },
    { num: 6, rule: "Use loops at stations", impl: "Round-robin load balancing. Double the platform capacity." },
    { num: 7, rule: "One-way around cargo buildings", impl: "Unidirectional memory circuits. No head-on collisions." },
    { num: 8, rule: "Long distance only by rail", impl: "Cross-node = NATS/WG. Same-node = Unix socket." },
    { num: 9, rule: "Feed passengers into metro", impl: "HTTP requests get upgraded to WebSocket/gRPC at the hub." },
    { num: 10, rule: "Monitor the flow", impl: "Green/orange/red health on every route. Reroute at orange." }
  ];
}
__name(getTenCommandments, "getTenCommandments");
async function getSystemStatus(env) {
  return {
    city: "BlackRoad City",
    population: "30,000 workers",
    trafficFlow: "monitoring",
    nodes: Object.keys(NODES).length,
    transportTypes: Object.keys(TRANSPORT).length,
    memoryCircuits: Object.keys(MEMORY_CIRCUITS).length,
    emergencyServices: Object.keys(EMERGENCY_SERVICES).length,
    commandments: getTenCommandments(),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
}
__name(getSystemStatus, "getSystemStatus");
function getRouteMap() {
  const routes = {};
  for (const from of Object.keys(ADJACENCY)) {
    routes[from] = {};
    for (const to of Object.keys(ADJACENCY)) {
      if (from !== to) {
        routes[from][to] = findRoute(from, to);
      }
    }
  }
  return { routes, transport: TRANSPORT, memoryCircuits: MEMORY_CIRCUITS };
}
__name(getRouteMap, "getRouteMap");
function getNodeHealth(env) {
  return {
    nodes: NODES,
    zones: {
      residential: "Agent housing \u2014 where workers live",
      industrial: "Heavy compute \u2014 Ollama, training, storage",
      commercial: "Services \u2014 Gitea, NATS, Docker, Workers",
      utilities: "Monitoring \u2014 metrics, tunnels, health checks",
      government: "Security \u2014 DNS, firewalls, access control",
      harbor: "Ocean access \u2014 internet-facing droplets",
      highway: "High-speed backbone \u2014 Cloudflare edge",
      "cargo-hub": "Handoff point \u2014 memory \u2192 Salesforce delivery"
    },
    emergency: EMERGENCY_SERVICES
  };
}
__name(getNodeHealth, "getNodeHealth");
async function handleDispatch(request, env) {
  try {
    const body = await request.json();
    const { from, to, data, priority } = body;
    if (!from || !to) return json({ error: "Need 'from' and 'to' nodes" }, 400);
    const route = findRoute(from, to);
    if (!route.path) return json({ error: `No route from ${from} to ${to}` }, 404);
    const packets = createPackets(data || {});
    const delivery = [];
    for (const pkt of packets) {
      let current = pkt;
      for (const hop of route.path) {
        const result = hopPacket(current, hop);
        if (result.dropped) {
          delivery.push({ seq: pkt.seq, status: "dropped", reason: result.reason, lastHop: hop });
          break;
        }
        current = result.packet;
      }
      if (current.ttl > 0) {
        delivery.push({ seq: pkt.seq, status: "delivered", hops: current.route.length, ttlRemaining: current.ttl });
      }
    }
    const delivered = delivery.filter((d) => d.status === "delivered").length;
    const dropped = delivery.filter((d) => d.status === "dropped").length;
    return json({
      route: route.path,
      hops: route.hops,
      transport: route.transport,
      transportDetails: TRANSPORT[route.transport],
      packets: { total: packets.length, delivered, dropped, packetLoss: `${(dropped / packets.length * 100).toFixed(1)}%` },
      delivery,
      trainStatus: dropped > 0 ? "SOME TRAINS NEVER ARRIVED. Everyone is waiting at the port." : "All trains arrived on time."
    });
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
__name(handleDispatch, "handleDispatch");
async function handleTrain(request, env) {
  try {
    const body = await request.json();
    const { type, from, to, cargo } = body;
    const trainType = type === "cargo" ? "train-cargo" : "train-passenger";
    const route = findRoute(from, to);
    return json({
      train: trainType,
      protocol: TRANSPORT[trainType].protocol,
      capacity: TRANSPORT[trainType].capacity,
      route: route.path,
      hops: route.hops,
      commandment: type === "cargo" ? "Commandment 2: Never mix cargo and passenger" : "Commandment 8: Long distance only by rail",
      cargo: cargo || null
    });
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
__name(handleTrain, "handleTrain");
async function handleMetro(request, env) {
  try {
    const body = await request.json();
    const { from, to } = body;
    return json({
      transport: "metro",
      protocol: "wireguard",
      note: "Underground. Immune to surface traffic.",
      route: findRoute(from, to),
      commandment: "Commandment 5: Isolate international from local"
    });
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
__name(handleMetro, "handleMetro");
async function handleEmergency(request, env) {
  try {
    const body = await request.json();
    const { type, node } = body;
    const service = EMERGENCY_SERVICES[type];
    if (!service) return json({ error: `Unknown emergency service: ${type}`, available: Object.keys(EMERGENCY_SERVICES) }, 404);
    if (node) tripCircuit(node);
    return json({
      emergency: type,
      respondingNode: service.node,
      role: service.role,
      action: service.action,
      affectedNode: node || "all",
      circuitState: circuitState[node] || { state: "green", failures: 0 },
      cityAnalogy: type === "fire-dept" ? "Fire spreading between buildings = cascade failure between services" : type === "police" ? "Robbers everywhere = port hogs stealing resources" : type === "hospital" ? "Death wave = all agents die at once (same TTL)" : type === "garbage" ? "Sewage everywhere = memory leaks, old data pooling" : type === "cemetery" ? "RIP = dead letter queue, requests go to rest" : "Disaster response activated"
    });
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
__name(handleEmergency, "handleEmergency");
function corsHeaders() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
}
__name(corsHeaders, "corsHeaders");
function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}
__name(json, "json");
function renderTransitUI() {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Transit Authority \u2014 BlackRoad OS</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Courier New',monospace;min-height:100vh}
.header{padding:2rem;border-bottom:1px solid #1a1a1a;display:flex;align-items:center;gap:1rem}
.dot{width:12px;height:12px;border-radius:50%;display:inline-block}
.dot-pink{background:#FF2255}.dot-blue{background:#4488FF}.dot-green{background:#22cc66}
h1{font-size:1.4rem;letter-spacing:.05em}
.subtitle{color:#666;font-size:.75rem;margin-top:.25rem}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#1a1a1a;margin:1rem}
.panel{background:#0a0a0a;padding:1.5rem}
.panel h2{font-size:.85rem;color:#888;margin-bottom:1rem;text-transform:uppercase;letter-spacing:.1em}
.node{display:flex;justify-content:space-between;align-items:center;padding:.5rem 0;border-bottom:1px solid #111}
.node-name{font-weight:bold;color:#f5f5f5}.node-role{color:#666;font-size:.75rem}
.node-zone{font-size:.65rem;padding:2px 8px;border-radius:3px;border:1px solid #333}
.zone-residential{border-color:#4488FF;color:#4488FF}
.zone-industrial{border-color:#FF6B2B;color:#FF6B2B}
.zone-commercial{border-color:#22cc66;color:#22cc66}
.zone-utilities{border-color:#FFD700;color:#FFD700}
.zone-government{border-color:#FF2255;color:#FF2255}
.zone-harbor{border-color:#00D4FF;color:#00D4FF}
.zone-highway{border-color:#CC00AA;color:#CC00AA}
.zone-cargo-hub{border-color:#FF6B2B;color:#FF6B2B}
.transport{display:flex;justify-content:space-between;padding:.4rem 0;border-bottom:1px solid #111;font-size:.8rem}
.t-name{color:#f5f5f5}.t-proto{color:#666}.t-cap{color:#888}
.circuit{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:.5rem}
.c-green{background:#22cc66}.c-orange{background:#FFD700}.c-red{background:#FF2255}
.commandment{padding:.5rem 0;border-bottom:1px solid #111;font-size:.8rem}
.cmd-num{color:#FF2255;font-weight:bold;margin-right:.5rem}
.memory-circuit{padding:.5rem 0;border-bottom:1px solid #111;font-size:.8rem}
.mc-name{color:#4488FF;font-weight:bold}
.mc-route{color:#666;font-size:.7rem;margin-top:.2rem}
.emergency{display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px solid #111;font-size:.8rem}
.e-type{font-weight:bold}.e-node{color:#666}
.try-it{background:#111;border:1px solid #333;border-radius:6px;padding:1.5rem;margin:1rem}
.try-it h3{font-size:.85rem;color:#888;margin-bottom:1rem}
.try-it pre{background:#0a0a0a;border:1px solid #222;border-radius:4px;padding:1rem;font-size:.75rem;overflow-x:auto;color:#22cc66}
.try-it code{color:#888}
.footer{text-align:center;padding:2rem;color:#333;font-size:.7rem}
@media(max-width:768px){.grid{grid-template-columns:1fr}}
</style></head><body>

<div class="header">
  <span class="dot dot-pink"></span>
  <span class="dot dot-blue"></span>
  <span class="dot dot-green"></span>
  <div>
    <h1>BLACKROAD TRANSIT AUTHORITY</h1>
    <div class="subtitle">Cities: Skylines-inspired packet routing // ${Object.keys(NODES).length} nodes // ${Object.keys(TRANSPORT).length} transport types // 30,000 workers</div>
  </div>
</div>

<div class="grid">
  <div class="panel">
    <h2>Nodes (City Districts)</h2>
    ${Object.entries(NODES).map(([name, n]) => `
      <div class="node">
        <div><span class="node-name">${name}</span><br><span class="node-role">${n.role} \u2014 ${n.emergency || "none"}</span></div>
        <span class="node-zone zone-${n.zone}">${n.zone}</span>
      </div>
    `).join("")}
  </div>

  <div class="panel">
    <h2>Transport Types (Protocols)</h2>
    ${Object.entries(TRANSPORT).map(([name, t]) => `
      <div class="transport">
        <span class="t-name">${name}</span>
        <span class="t-proto">${t.protocol}</span>
        <span class="t-cap">cap:${t.capacity} ${t.cost}</span>
      </div>
    `).join("")}
  </div>

  <div class="panel">
    <h2>10 Commandments of Train Networks</h2>
    ${getTenCommandments().map((c) => `
      <div class="commandment">
        <span class="cmd-num">${c.num}.</span> ${c.rule}
        <br><span style="color:#666;font-size:.7rem">${c.impl}</span>
      </div>
    `).join("")}
  </div>

  <div class="panel">
    <h2>Memory Circuits (Bus Routes)</h2>
    ${Object.entries(MEMORY_CIRCUITS).map(([name, mc]) => `
      <div class="memory-circuit">
        <span class="mc-name">${name}</span> \u2014 ${mc.transport} \u2192 ${mc.storage}
        <div class="mc-route">${mc.route.join(" \u2192 ")} // ${mc.notes}</div>
      </div>
    `).join("")}

    <h2 style="margin-top:1.5rem">Emergency Services</h2>
    ${Object.entries(EMERGENCY_SERVICES).map(([type, svc]) => `
      <div class="emergency">
        <span class="e-type">${type}</span>
        <span class="e-node">${svc.node} \u2014 ${svc.role}</span>
      </div>
    `).join("")}
  </div>
</div>

<div class="try-it">
  <h3>Dispatch a Packet (Try It)</h3>
  <pre>
// Route a memory delivery from Alice to Salesforce
fetch("/api/dispatch", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    from: "alice",
    to: "salesforce",
    data: { type: "memory", content: "agent learned something" },
    priority: "normal"
  })
})

// Send a cargo train
fetch("/api/train", {
  method: "POST",
  body: JSON.stringify({ type: "cargo", from: "cecilia", to: "octavia", cargo: "model weights" })
})

// Call emergency services
fetch("/api/emergency", {
  method: "POST",
  body: JSON.stringify({ type: "fire-dept", node: "octavia" })
})

// Check all routes: GET /api/routes
// Check walkability: GET /api/walkability
// Check circuits: GET /api/circuit
  </pre>
</div>

<div class="footer">
  BlackRoad Transit Authority v1.0.0 \u2014 "If 11 cars enter a road that handles 10, within 24 hours you have a standstill."
  <br>Inspired by Cities: Skylines traffic engineering, ARPANET packet switching, and timer interrupts.
</div>

</body></html>`;
}
__name(renderTransitUI, "renderTransitUI");
export {
  tmp_default as default
};
//# sourceMappingURL=index.js.map

