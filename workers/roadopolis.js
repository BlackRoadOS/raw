var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var tmp_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors() });
    if (path === "/health") return json({ status: "ok", city: "Roadopolis", population: 3e4, trafficFlow: "87%" });
    if (path === "/api/city") return json(getCityState());
    if (path === "/api/dispatch" && request.method === "POST") return handleDispatch(request);
    if (path === "/api/train" && request.method === "POST") return handleTrain(request);
    if (path === "/api/emergency") return json(getEmergencyStatus());
    if (path === "/api/districts") return json(getDistricts());
    if (path === "/api/transit") return json(getTransitLines());
    if (path === "/api/stats") return json(getLiveStats());
    return new Response(renderCity(), { headers: { "Content-Type": "text/html", ...cors() } });
  }
};
var DISTRICTS = {
  gateway: { node: "alice", zone: "residential", pop: 3200, color: "#4488FF", emoji: "\u{1F3D8}\uFE0F", services: ["nginx", "pihole", "postgres", "qdrant", "redis"], transitHub: "Central Station" },
  compute: { node: "cecilia", zone: "industrial", pop: 2800, color: "#FF6B2B", emoji: "\u{1F3ED}", services: ["ollama", "minio", "postgres", "influxdb"], transitHub: "Factory Junction" },
  platform: { node: "octavia", zone: "commercial", pop: 3500, color: "#22cc66", emoji: "\u{1F3EC}", services: ["gitea", "nats", "docker", "workers"], transitHub: "Commerce Square" },
  monitoring: { node: "aria", zone: "utilities", pop: 1800, color: "#FFD700", emoji: "\u26A1", services: ["headscale", "cloudflared", "nginx", "influxdb"], transitHub: "Power Plant" },
  security: { node: "lucidia", zone: "government", pop: 2400, color: "#FF2255", emoji: "\u{1F3DB}\uFE0F", services: ["powerdns", "nginx", "ollama", "gh-runners"], transitHub: "City Hall" },
  edge: { node: "gematria", zone: "harbor", pop: 4e3, color: "#00D4FF", emoji: "\u2693", services: ["caddy", "ollama", "powerdns"], transitHub: "Grand Harbor" },
  satellite: { node: "anastasia", zone: "harbor", pop: 2500, color: "#00D4FF", emoji: "\u{1F6A2}", services: ["caddy", "ollama"], transitHub: "South Dock" },
  highway: { node: "cloudflare", zone: "highway", pop: 5e3, color: "#CC00AA", emoji: "\u{1F6E3}\uFE0F", services: ["workers", "d1", "kv", "r2", "pages"], transitHub: "Highway Interchange" },
  cargoHub: { node: "salesforce", zone: "cargo", pop: 1500, color: "#FF6B2B", emoji: "\u{1F4E6}", services: ["crm", "memory-delivery"], transitHub: "Cargo Terminal" },
  downtown: { node: "cloudflare", zone: "mixed", pop: 1200, color: "#9C27B0", emoji: "\u{1F306}", services: ["transit-authority", "roadopolis"], transitHub: "Downtown Loop" },
  university: { node: "lucidia", zone: "education", pop: 800, color: "#4488FF", emoji: "\u{1F393}", services: ["roadwork-tutor", "docs"], transitHub: "Campus Circle" },
  arts: { node: "octavia", zone: "culture", pop: 600, color: "#FF2255", emoji: "\u{1F3AD}", services: ["canvas", "music", "video"], transitHub: "Arts Boulevard" },
  research: { node: "cecilia", zone: "science", pop: 400, color: "#22cc66", emoji: "\u{1F52C}", services: ["llm-train", "embeddings", "rag"], transitHub: "Research Park" },
  residential: { node: "alice", zone: "residential", pop: 900, color: "#4488FF", emoji: "\u{1F3E1}", services: ["pihole", "redis", "cache"], transitHub: "Suburb Line" },
  wilderness: { node: "aria", zone: "nature", pop: 300, color: "#22cc66", emoji: "\u{1F332}", services: ["backup", "monitoring", "logs"], transitHub: "Forest Path" }
};
var TRANSIT_LINES = [
  // METRO (WireGuard) — Underground, never stops
  { name: "Metro Blue", type: "metro", color: "#4488FF", stops: ["alice", "cecilia", "octavia", "lucidia", "aria"], protocol: "wireguard" },
  { name: "Metro Red", type: "metro", color: "#FF2255", stops: ["gematria", "alice", "octavia", "lucidia"], protocol: "wireguard" },
  // TRAIN (NATS) — Cargo on dedicated tracks
  { name: "Cargo Express", type: "train-cargo", color: "#FF6B2B", stops: ["cecilia", "octavia", "gematria", "salesforce"], protocol: "nats" },
  { name: "Passenger Central", type: "train-passenger", color: "#22cc66", stops: ["alice", "cecilia", "octavia", "gematria"], protocol: "agent-msg" },
  // BUS (HTTP) — Goes everywhere, stuck in traffic
  { name: "Bus Route 1", type: "bus", color: "#888", stops: ["alice", "cecilia", "aria"], protocol: "http" },
  { name: "Bus Route 2", type: "bus", color: "#888", stops: ["octavia", "lucidia", "alice"], protocol: "http" },
  // TRAM (WebSocket) — Medium capacity, dedicated lanes
  { name: "Tram Downtown", type: "tram", color: "#9C27B0", stops: ["alice", "octavia", "gematria"], protocol: "websocket" },
  // MONORAIL (gRPC) — High capacity, above roads
  { name: "Monorail Sky", type: "monorail", color: "#00D4FF", stops: ["cloudflare", "gematria", "alice", "octavia"], protocol: "grpc" },
  // FERRY (TCP) — Crosses the ocean (internet)
  { name: "Ocean Ferry", type: "ferry", color: "#00D4FF", stops: ["gematria", "anastasia", "cloudflare", "salesforce"], protocol: "tcp" },
  // HELICOPTER (On-demand Workers) — Emergency VIP
  { name: "Emergency Air", type: "helicopter", color: "#FF2255", stops: ["*"], protocol: "cf-worker" }
];
var EMERGENCY = {
  fireDept: { node: "alice", icon: "\u{1F692}", name: "Fire Department", role: "Circuit breakers, auto-restart, cascade prevention" },
  police: { node: "lucidia", icon: "\u{1F694}", name: "Police Department", role: "Intrusion detection, firewall, .onion enforcement" },
  hospital: { node: "cecilia", icon: "\u{1F3E5}", name: "City Hospital", role: "Diagnostics AI (Ollama), node health, prescribe fixes" },
  disasterHQ: { node: "gematria", icon: "\u{1F3E2}", name: "Disaster HQ", role: "Edge watchdog, Caddy sees all, coordinates response" },
  sanitation: { node: "aria", icon: "\u{1F69B}", name: "Sanitation Dept", role: "Log rotation, metric pruning, dead data collection" },
  mortuary: { node: "octavia", icon: "\u26B0\uFE0F", name: "Dead Letter Office", role: "Failed requests archived in Gitea, post-mortem" }
};
var ADJACENCY = {
  cloudflare: ["gematria", "anastasia"],
  gematria: ["cloudflare", "alice", "cecilia", "octavia", "aria", "lucidia", "anastasia"],
  anastasia: ["cloudflare", "gematria"],
  alice: ["gematria", "cecilia", "octavia", "aria", "lucidia"],
  cecilia: ["gematria", "alice", "octavia", "aria"],
  octavia: ["gematria", "alice", "cecilia", "lucidia"],
  aria: ["gematria", "alice", "cecilia"],
  lucidia: ["gematria", "alice", "octavia"],
  salesforce: ["cloudflare", "gematria"]
};
function bfs(from, to) {
  const visited = /* @__PURE__ */ new Set([from]);
  const queue = [[from]];
  while (queue.length) {
    const path = queue.shift();
    const cur = path[path.length - 1];
    if (cur === to) return path;
    for (const n of ADJACENCY[cur] || []) {
      if (!visited.has(n)) {
        visited.add(n);
        queue.push([...path, n]);
      }
    }
  }
  return null;
}
__name(bfs, "bfs");
function dispatch(from, to, payload) {
  const route = bfs(from, to);
  if (!route) return { error: `No route ${from} \u2192 ${to}` };
  const packets = [];
  const data = JSON.stringify(payload || { type: "memory", ts: Date.now() });
  const chunkSize = 512;
  const total = Math.ceil(data.length / chunkSize);
  const sessionId = crypto.randomUUID().slice(0, 8);
  for (let i = 0; i < total; i++) {
    let ttl = 7;
    const hops = [];
    let alive = true;
    for (const hop of route) {
      ttl--;
      hops.push({ node: hop, ttl, ts: Date.now() });
      if (ttl <= 0) {
        alive = false;
        break;
      }
    }
    packets.push({
      id: `${sessionId}-${i}`,
      seq: i,
      total,
      delivered: alive,
      hops,
      ttlRemaining: ttl
    });
  }
  const delivered = packets.filter((p) => p.delivered).length;
  const lost = packets.filter((p) => !p.delivered).length;
  return {
    from,
    to,
    route,
    hops: route.length - 1,
    packets: { total, delivered, lost },
    packetLoss: `${(lost / total * 100).toFixed(1)}%`,
    trainStatus: lost > 0 ? `\u{1F6A8} ${lost} TRAIN(S) NEVER ARRIVED. ${lost * 30} citizens waiting at the port.` : "\u2705 All trains arrived on schedule.",
    transitUsed: route.length <= 2 ? "metro" : route.includes("salesforce") ? "ferry" : "train"
  };
}
__name(dispatch, "dispatch");
function getCityState() {
  const totalPop = Object.values(DISTRICTS).reduce((s, d) => s + d.pop, 0);
  return {
    name: "Roadopolis",
    motto: "Every road is a route. Every train carries data. Every citizen is a worker.",
    population: totalPop,
    districts: Object.keys(DISTRICTS).length,
    transitLines: TRANSIT_LINES.length,
    emergencyServices: Object.keys(EMERGENCY).length,
    trafficFlow: `${(82 + Math.random() * 12).toFixed(1)}%`,
    founded: "2026-03-22",
    inspiration: ["Cities: Skylines", "ARPANET 1974", "Timer Interrupts", "Statistical Mechanics", "Bayesian Networks"],
    tenCommandments: [
      "Main line trains NEVER stop",
      "Never mix cargo and passenger",
      "Every terminal has a bypass",
      "Trains take the most direct route",
      "Isolate international from local",
      "Use loops at stations",
      "One-way around cargo buildings",
      "Long distance only by rail",
      "Feed passengers into metro",
      "Monitor the flow \u2014 green/orange/red"
    ]
  };
}
__name(getCityState, "getCityState");
function getDistricts() {
  return DISTRICTS;
}
__name(getDistricts, "getDistricts");
function getTransitLines() {
  return TRANSIT_LINES;
}
__name(getTransitLines, "getTransitLines");
function getEmergencyStatus() {
  return EMERGENCY;
}
__name(getEmergencyStatus, "getEmergencyStatus");
function getLiveStats() {
  return {
    population: Object.values(DISTRICTS).reduce((s, d) => s + d.pop, 0),
    trafficFlow: `${(82 + Math.random() * 12).toFixed(1)}%`,
    activeTrains: Math.floor(40 + Math.random() * 20),
    packetsInTransit: Math.floor(200 + Math.random() * 300),
    packetLoss: `${(Math.random() * 2).toFixed(2)}%`,
    avgHops: (2 + Math.random() * 1.5).toFixed(1),
    emergencyActive: Math.random() > 0.85 ? "\u{1F692} Fire in Industrial District" : "All clear",
    busyestLine: TRANSIT_LINES[Math.floor(Math.random() * TRANSIT_LINES.length)].name,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
}
__name(getLiveStats, "getLiveStats");
async function handleDispatch(request) {
  try {
    const { from, to, data } = await request.json();
    if (!from || !to) return json({ error: "Need from and to" }, 400);
    return json(dispatch(from, to, data));
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
__name(handleDispatch, "handleDispatch");
async function handleTrain(request) {
  try {
    const { type, from, to, cargo } = await request.json();
    const route = bfs(from, to);
    return json({
      type: type || "cargo",
      route,
      hops: route ? route.length - 1 : -1,
      cargo,
      commandment: type === "passenger" ? "Commandment 2: Never mix cargo and passenger" : "Commandment 8: Long distance only by rail"
    });
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
__name(handleTrain, "handleTrain");
function cors() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
}
__name(cors, "cors");
function json(d, s = 200) {
  return new Response(JSON.stringify(d, null, 2), { status: s, headers: { "Content-Type": "application/json", ...cors() } });
}
__name(json, "json");
function renderCity() {
  const districts = Object.entries(DISTRICTS);
  const totalPop = districts.reduce((s, [, d]) => s + d.pop, 0);
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Roadopolis \u2014 The City of Routes</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Courier New',monospace;overflow-x:hidden}

/* Header */
.hdr{padding:2rem 2rem 1rem;border-bottom:1px solid #1a1a1a}
.hdr h1{font-size:2.2rem;letter-spacing:.1em;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#4488FF,#00D4FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.hdr .sub{color:#555;font-size:.8rem;margin-top:.5rem}
.hdr .pop{color:#22cc66;font-size:1.1rem;margin-top:.5rem;font-weight:bold}

/* Live ticker */
.ticker{background:#111;padding:.6rem 2rem;font-size:.75rem;color:#888;overflow:hidden;white-space:nowrap;border-bottom:1px solid #1a1a1a}
.ticker span{display:inline-block;animation:scroll 30s linear infinite}
@keyframes scroll{0%{transform:translateX(100%)}100%{transform:translateX(-200%)}}
.ticker .g{color:#22cc66}.ticker .r{color:#FF2255}.ticker .y{color:#FFD700}.ticker .b{color:#4488FF}

/* City Grid */
.city{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1px;background:#1a1a1a;padding:1px}
.district{background:#0a0a0a;padding:1.2rem;position:relative;cursor:pointer;transition:background .2s}
.district:hover{background:#111}
.d-emoji{font-size:1.5rem;margin-bottom:.5rem}
.d-name{font-size:.9rem;font-weight:bold;text-transform:uppercase;letter-spacing:.05em}
.d-node{font-size:.7rem;color:#666;margin-top:.2rem}
.d-pop{font-size:.75rem;margin-top:.4rem}
.d-bar{height:3px;border-radius:2px;margin-top:.5rem;opacity:.7}
.d-services{font-size:.6rem;color:#444;margin-top:.4rem;line-height:1.6}
.d-transit{font-size:.65rem;color:#555;margin-top:.3rem;font-style:italic}

/* Transit Map */
.transit{padding:2rem}
.transit h2{font-size:1rem;color:#888;text-transform:uppercase;letter-spacing:.1em;margin-bottom:1rem}
.line{display:flex;align-items:center;gap:.75rem;padding:.5rem 0;border-bottom:1px solid #111}
.line-color{width:24px;height:4px;border-radius:2px;flex-shrink:0}
.line-name{font-size:.8rem;font-weight:bold;min-width:140px}
.line-type{font-size:.7rem;color:#666;min-width:100px}
.line-stops{font-size:.7rem;color:#444;flex:1}
.line-proto{font-size:.65rem;color:#555;text-align:right}

/* Emergency */
.emergency{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:1px;background:#1a1a1a;margin:0 0 1px}
.e-svc{background:#0a0a0a;padding:1rem}
.e-icon{font-size:1.3rem}.e-name{font-size:.8rem;font-weight:bold;margin-top:.3rem}
.e-node{font-size:.7rem;color:#666;margin-top:.2rem}
.e-role{font-size:.65rem;color:#444;margin-top:.3rem;line-height:1.5}

/* Dispatch Panel */
.dispatch{background:#0d0d0d;border:1px solid #1a1a1a;border-radius:8px;margin:1.5rem;padding:1.5rem}
.dispatch h3{font-size:.9rem;color:#888;margin-bottom:1rem}
.dispatch-form{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}
.dispatch-form select,.dispatch-form button{background:#111;border:1px solid #333;color:#e5e5e5;padding:.4rem .8rem;border-radius:4px;font-family:inherit;font-size:.8rem}
.dispatch-form button{background:#FF2255;border-color:#FF2255;cursor:pointer;font-weight:bold}
.dispatch-form button:hover{background:#cc1144}
#dispatch-result{margin-top:1rem;padding:1rem;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:4px;font-size:.75rem;white-space:pre-wrap;display:none;max-height:300px;overflow-y:auto}

/* Commandments */
.commandments{padding:1.5rem 2rem}
.commandments h2{font-size:1rem;color:#888;text-transform:uppercase;letter-spacing:.1em;margin-bottom:1rem}
.cmd{display:flex;gap:.75rem;padding:.4rem 0;border-bottom:1px solid #111;font-size:.8rem}
.cmd-n{color:#FF2255;font-weight:bold;min-width:24px}
.cmd-rule{color:#e5e5e5}

/* Stats bar */
.stats{display:flex;gap:2rem;padding:1rem 2rem;background:#0d0d0d;border-top:1px solid #1a1a1a;flex-wrap:wrap}
.stat{text-align:center}
.stat-val{font-size:1.2rem;font-weight:bold;color:#22cc66}
.stat-label{font-size:.65rem;color:#555;margin-top:.2rem}

/* Footer */
.footer{text-align:center;padding:2rem;color:#333;font-size:.65rem;line-height:1.8}
.footer a{color:#FF2255;text-decoration:none}

@media(max-width:600px){.city{grid-template-columns:1fr 1fr}.emergency{grid-template-columns:1fr 1fr}}
</style></head><body>

<div class="hdr">
  <h1>ROADOPOLIS</h1>
  <div class="sub">The City of Routes \u2014 Where every train carries data and every citizen is a worker agent</div>
  <div class="pop">Population: ${totalPop.toLocaleString()} workers // ${districts.length} districts // ${TRANSIT_LINES.length} transit lines</div>
</div>

<div class="ticker">
  <span>
    <span class="g">CARGO EXPRESS</span> departed Factory Junction with 12 memory packets \u2014
    <span class="b">METRO BLUE</span> running on time, 3min intervals \u2014
    <span class="y">TRAFFIC FLOW: 87%</span> \u2014 minor congestion at Commerce Square \u2014
    <span class="r">EMERGENCY</span>: Circuit breaker tripped on proxy-ollama, Fire Dept responding \u2014
    <span class="g">FERRY</span> docked at Grand Harbor, 50 Salesforce deliveries offloaded \u2014
    <span class="b">MONORAIL SKY</span> carrying 180 agent messages over Highway Interchange \u2014
    Walkability score: 94% in residential zones \u2014 <span class="y">BUS ROUTE 1</span> delayed 2min (HTTP timeout) \u2014
    <span class="g">ALL TRAINS ARRIVED</span> \u2014 0% packet loss this hour \u2014
  </span>
</div>

<!-- Live Stats -->
<div class="stats" id="live-stats">
  <div class="stat"><div class="stat-val" id="s-pop">${totalPop.toLocaleString()}</div><div class="stat-label">Population</div></div>
  <div class="stat"><div class="stat-val" id="s-flow">87.2%</div><div class="stat-label">Traffic Flow</div></div>
  <div class="stat"><div class="stat-val" id="s-trains">52</div><div class="stat-label">Active Trains</div></div>
  <div class="stat"><div class="stat-val" id="s-packets">342</div><div class="stat-label">Packets In Transit</div></div>
  <div class="stat"><div class="stat-val" id="s-loss">0.4%</div><div class="stat-label">Packet Loss</div></div>
  <div class="stat"><div class="stat-val" id="s-hops">2.8</div><div class="stat-label">Avg Hops</div></div>
  <div class="stat"><div class="stat-val" id="s-emergency" style="color:#22cc66">All Clear</div><div class="stat-label">Emergency</div></div>
</div>

<!-- City Districts -->
<div class="city">
${districts.map(([name, d]) => `
  <div class="district" onclick="dispatchFrom('${d.node}')">
    <div class="d-emoji">${d.emoji}</div>
    <div class="d-name" style="color:${d.color}">${name}</div>
    <div class="d-node">${d.node} \u2014 ${d.zone}</div>
    <div class="d-pop">${d.pop.toLocaleString()} workers</div>
    <div class="d-bar" style="background:${d.color};width:${(d.pop / 5e3 * 100).toFixed(0)}%"></div>
    <div class="d-services">${d.services.join(" \xB7 ")}</div>
    <div class="d-transit">${d.transitHub}</div>
  </div>
`).join("")}
</div>

<!-- Dispatch Panel -->
<div class="dispatch">
  <h3>DISPATCH CENTER \u2014 Send a train</h3>
  <div class="dispatch-form">
    <select id="d-from">
      ${Object.keys(ADJACENCY).map((n) => `<option value="${n}">${n}</option>`).join("")}
    </select>
    <span style="color:#555">\u2192</span>
    <select id="d-to">
      ${Object.keys(ADJACENCY).map((n) => `<option value="${n}" ${n === "salesforce" ? "selected" : ""}>${n}</option>`).join("")}
    </select>
    <button onclick="sendTrain()">DISPATCH</button>
  </div>
  <div id="dispatch-result"></div>
</div>

<!-- Transit Lines -->
<div class="transit">
  <h2>Transit Map</h2>
  ${TRANSIT_LINES.map((l) => `
    <div class="line">
      <div class="line-color" style="background:${l.color}"></div>
      <div class="line-name">${l.name}</div>
      <div class="line-type">${l.type}</div>
      <div class="line-stops">${l.stops.join(" \u2192 ")}</div>
      <div class="line-proto">${l.protocol}</div>
    </div>
  `).join("")}
</div>

<!-- Emergency Services -->
<div style="padding:0 2rem 0"><h2 style="font-size:1rem;color:#888;text-transform:uppercase;letter-spacing:.1em;margin-bottom:0">Emergency Services</h2></div>
<div class="emergency" style="margin:1rem">
${Object.values(EMERGENCY).map((e) => `
  <div class="e-svc">
    <div class="e-icon">${e.icon}</div>
    <div class="e-name">${e.name}</div>
    <div class="e-node">${e.node}</div>
    <div class="e-role">${e.role}</div>
  </div>
`).join("")}
</div>

<!-- 10 Commandments -->
<div class="commandments">
  <h2>The 10 Commandments of Train Networks</h2>
  ${getCityState().tenCommandments.map((c, i) => `<div class="cmd"><span class="cmd-n">${i + 1}.</span><span class="cmd-rule">${c}</span></div>`).join("")}
</div>

<div class="footer">
  Roadopolis v1.0.0 \u2014 Built on <a href="https://github.com/BlackRoad-Forge">BlackRoad-Forge</a><br>
  Inspired by Cities: Skylines, ARPANET 1974, Timer Interrupts, and the worst city ever built<br>
  "If 11 cars enter a road that handles 10, within 24 hours you have a standstill."<br><br>
  BlackRoad OS, Inc. \u2014 Remember the Road. Pave Tomorrow.
</div>

<script>
function dispatchFrom(node) {
  document.getElementById('d-from').value = node;
}

async function sendTrain() {
  const from = document.getElementById('d-from').value;
  const to = document.getElementById('d-to').value;
  const el = document.getElementById('dispatch-result');
  el.style.display = 'block';
  el.textContent = 'Dispatching train from ' + from + ' to ' + to + '...';

  try {
    const res = await fetch('/api/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, data: { type: 'memory', content: 'agent delivery', ts: Date.now() } })
    });
    const data = await res.json();
    el.textContent = JSON.stringify(data, null, 2);
  } catch (e) {
    el.textContent = 'ERROR: ' + e.message;
  }
}

// Live stats refresh
setInterval(async () => {
  try {
    const res = await fetch('/api/stats');
    const s = await res.json();
    document.getElementById('s-flow').textContent = s.trafficFlow;
    document.getElementById('s-trains').textContent = s.activeTrains;
    document.getElementById('s-packets').textContent = s.packetsInTransit;
    document.getElementById('s-loss').textContent = s.packetLoss;
    document.getElementById('s-hops').textContent = s.avgHops;
    const em = document.getElementById('s-emergency');
    em.textContent = s.emergencyActive;
    em.style.color = s.emergencyActive === 'All clear' ? '#22cc66' : '#FF2255';
  } catch(e) {}
}, 5000);
<\/script>

</body></html>`;
}
__name(renderCity, "renderCity");
export {
  tmp_default as default
};
//# sourceMappingURL=index.js.map

