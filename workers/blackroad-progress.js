var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.ts
var LIVE_CHECKS = [
  { name: "API Gateway", url: "https://blackroad-api-gateway.amundsonalexa.workers.dev/health" },
  { name: "Agent Manager", url: "https://blackroad-mcp-agent-manager.amundsonalexa.workers.dev/health" },
  { name: "Command Center", url: "https://blackroad-command-center.amundsonalexa.workers.dev" },
  { name: "Agents API", url: "https://blackroad-agents-api.amundsonalexa.workers.dev" },
  { name: "Platform Hub", url: "https://blackroad-platform-hub.amundsonalexa.workers.dev" },
  { name: "BlackRoad IO", url: "https://blackroad-io.amundsonalexa.workers.dev" },
  { name: "Status Hub", url: "https://blackroad-status-hub.amundsonalexa.workers.dev/health" },
  { name: "Payment Gateway", url: "https://blackroad-payment-gateway.amundsonalexa.workers.dev/health" },
  { name: "Prism Console", url: "https://blackroad-os-prism-console.amundsonalexa.workers.dev" },
  { name: "Tools API", url: "https://blackroad-tools.amundsonalexa.workers.dev" },
  { name: "CLI Worker", url: "https://blackroad-cli.amundsonalexa.workers.dev" },
  { name: "OS Mesh", url: "https://blackroad-os-mesh.amundsonalexa.workers.dev" },
  { name: "Lucidia Earth", url: "https://lucidia-earth.pages.dev" },
  { name: "Subdomain Router", url: "https://blackroad-subdomain-router.amundsonalexa.workers.dev" }
];
async function checkService(svc) {
  const t = Date.now();
  try {
    const r = await fetch(svc.url, {
      method: "GET",
      headers: { "User-Agent": "BlackRoad-Progress/1.0" },
      signal: AbortSignal.timeout(5e3)
    });
    return { name: svc.name, url: svc.url, status: r.status < 500 ? "up" : "degraded", ms: Date.now() - t, code: r.status };
  } catch {
    return { name: svc.name, url: svc.url, status: "down", ms: Date.now() - t, code: 0 };
  }
}
__name(checkService, "checkService");
function renderPage(services) {
  const up = services.filter((s) => s.status === "up").length;
  const avgMs = Math.round(services.reduce((a, s) => a + s.ms, 0) / services.length);
  const svcRows = services.map((s) => {
    const color = s.status === "up" ? "#00FF88" : s.status === "degraded" ? "#F5A623" : "#FF1D6C";
    const label = s.status === "up" ? "UP" : s.status === "degraded" ? "DEG" : "DOWN";
    return `<div class="svc"><span class="svc-name">${s.name}</span><span class="svc-rt">${s.ms}ms</span><span class="badge" style="background:${color}18;color:${color}">${label}</span></div>`;
  }).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad OS \u2014 Progress</title>
<meta name="description" content="Sovereign AI infrastructure built from bare metal up. 140K files, 229 repos, 20+ languages, one person.">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--pink:#FF1D6C;--amber:#F5A623;--blue:#2979FF;--violet:#9C27B0;--green:#00FF88;--cyan:#00D4FF;--bg:#000;--card:#0a0a0a;--border:#1a1a1a;--text:#fff;--muted:#888;--dim:#444}
body{background:var(--bg);color:var(--text);font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
code,pre,.mono{font-family:'JetBrains Mono','SF Mono',Monaco,monospace}
a{color:var(--amber);text-decoration:none}
a:hover{text-decoration:underline}

.grad-bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF)}
header{border-bottom:1px solid var(--border);padding:20px 0}
header .inner{max-width:1100px;margin:0 auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between}
.logo{font-family:'Space Grotesk','Inter',sans-serif;font-size:20px;font-weight:700;letter-spacing:-0.5px}
.logo span{background:linear-gradient(135deg,var(--amber),var(--pink));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
nav{display:flex;gap:20px;font-size:14px}
nav a{color:var(--muted)}

.wrap{max-width:1100px;margin:0 auto;padding:0 24px}

.hero{padding:64px 0 48px;text-align:center}
.hero h1{font-family:'Space Grotesk','Inter',sans-serif;font-size:42px;font-weight:800;letter-spacing:-1.5px;margin-bottom:12px}
.hero h1 em{font-style:normal;background:linear-gradient(135deg,var(--amber),var(--pink),var(--violet),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.hero p{color:var(--muted);font-size:18px;max-width:640px;margin:0 auto 32px}
.hero-stats{display:flex;justify-content:center;gap:32px;flex-wrap:wrap}
.hero-stat{text-align:center}
.hero-stat .val{font-size:28px;font-weight:700;font-family:'Space Grotesk',sans-serif}
.hero-stat .lbl{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:1px;margin-top:2px}

section{padding:48px 0;border-top:1px solid var(--border)}
section h2{font-family:'Space Grotesk','Inter',sans-serif;font-size:24px;font-weight:700;margin-bottom:8px;letter-spacing:-0.5px}
section .subtitle{color:var(--muted);font-size:15px;margin-bottom:24px}

.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
@media(max-width:768px){.grid-2,.grid-3{grid-template-columns:1fr}.hero h1{font-size:28px}.hero-stats{gap:16px}}

.card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:24px}
.card h3{font-size:16px;font-weight:700;margin-bottom:6px;display:flex;align-items:center;gap:8px}
.card p{color:var(--muted);font-size:14px;line-height:1.5}
.card .tag{display:inline-block;font-size:11px;font-family:'JetBrains Mono',monospace;color:var(--dim);background:#111;border:1px solid var(--border);border-radius:4px;padding:2px 6px;margin-right:4px;margin-top:6px}

.test-bar{display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--card);border:1px solid var(--border);border-radius:8px;margin-bottom:8px}
.test-lang{font-weight:600;width:100px;font-size:14px}
.test-track{flex:1;height:8px;background:#111;border-radius:4px;overflow:hidden}
.test-fill{height:100%;border-radius:4px}
.test-pct{font-family:'JetBrains Mono',monospace;font-size:13px;width:50px;text-align:right}
.test-count{font-size:12px;color:var(--dim);width:100px;text-align:right}

.arch{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:32px;overflow-x:auto}
.arch pre{font-size:13px;line-height:1.7;color:var(--muted)}
.arch pre b{color:var(--text);font-weight:600}
.arch pre em{font-style:normal;color:var(--amber)}

.svc-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
@media(max-width:768px){.svc-grid{grid-template-columns:1fr}}
.svc{display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--card);border:1px solid var(--border);border-radius:8px;font-size:13px}
.svc-name{flex:1;font-weight:500}
.svc-rt{font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--dim)}
.badge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px}

.fleet-node{display:flex;align-items:center;gap:12px;padding:16px;background:var(--card);border:1px solid var(--border);border-radius:8px;margin-bottom:8px}
.node-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.node-info{flex:1}
.node-name{font-weight:600;font-size:15px}
.node-role{font-size:13px;color:var(--muted)}
.node-ip{font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--dim)}

.timeline{position:relative;padding-left:24px;border-left:2px solid var(--border)}
.timeline .event{position:relative;padding:0 0 24px 20px}
.timeline .event::before{content:'';position:absolute;left:-29px;top:6px;width:12px;height:12px;border-radius:50%;border:2px solid var(--amber);background:var(--bg)}
.timeline .event h4{font-size:14px;font-weight:600}
.timeline .event p{font-size:13px;color:var(--muted)}

footer{border-top:1px solid var(--border);padding:32px 0;text-align:center;color:var(--dim);font-size:13px}
footer a{color:var(--amber)}
</style>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet">
</head>
<body>
<div class="grad-bar"></div>
<header><div class="inner">
  <div class="logo"><span>BLACKROAD</span> OS</div>
  <nav>
    <a href="https://github.com/BlackRoad-OS-Inc" target="_blank">GitHub</a>
    <a href="https://status.blackroad.io" target="_blank">Status</a>
    <a href="https://blackroad.io" target="_blank">Home</a>
  </nav>
</div></header>

<div class="wrap">

<!-- HERO -->
<div class="hero">
  <h1>Sovereign AI infrastructure<br>built <em>from bare metal up</em></h1>
  <p>One person. 12 months. A custom OS, AI platform, programming language, carrier network, and 229 repositories across 20+ languages.</p>
  <div class="hero-stats">
    <div class="hero-stat"><div class="val" style="color:var(--amber)">140,273</div><div class="lbl">Files Tested</div></div>
    <div class="hero-stat"><div class="val" style="color:var(--green)">98.1%</div><div class="lbl">Pass Rate</div></div>
    <div class="hero-stat"><div class="val" style="color:var(--blue)">229</div><div class="lbl">Repositories</div></div>
    <div class="hero-stat"><div class="val" style="color:var(--pink)">790 MB</div><div class="lbl">Source Code</div></div>
    <div class="hero-stat"><div class="val" style="color:var(--violet)">20+</div><div class="lbl">Languages</div></div>
  </div>
</div>

<!-- WHAT IT IS -->
<section>
  <h2>The Platform</h2>
  <p class="subtitle">A distributed AI agent orchestration system running across Raspberry Pis, Cloudflare edge, and two cloud servers.</p>
  <div class="grid-3">
    <div class="card">
      <h3>Tokenless Gateway</h3>
      <p>Central trust boundary between agents and AI providers. Agents never hold API keys. Rate limiting, policy enforcement, multi-provider fallback (Ollama, OpenAI, Anthropic, Gemini).</p>
      <span class="tag">TypeScript</span><span class="tag">Port 8787</span><span class="tag">60 req/min</span>
    </div>
    <div class="card">
      <h3>6 Named Agents</h3>
      <p>Octavia (architect), Lucidia (creative), Alice (devops), Cipher (security), Prism (analyst), Planner (coordinator). Each with personality, capabilities, and provider fallback chains.</p>
      <span class="tag">TaskRouter</span><span class="tag">FallbackChain</span><span class="tag">Coordinator</span>
    </div>
    <div class="card">
      <h3>164 CLI Tools</h3>
      <p>Full CLI via <code>br</code> dispatcher: AI interaction, multi-cloud deploy, fleet management, security vault, monitoring, API testing, git automation. All modular.</p>
      <span class="tag">Commander.js</span><span class="tag">br &lt;tool&gt;</span>
    </div>
    <div class="card">
      <h3>75+ Edge Workers</h3>
      <p>Cloudflare Workers handling global routing, API gateway, agent fleet proxy, webhook collection, auth, billing, and 41+ subdomain services across 48 custom domains.</p>
      <span class="tag">Cloudflare</span><span class="tag">48 domains</span>
    </div>
    <div class="card">
      <h3>Multi-Language SDK</h3>
      <p>Official SDK in TypeScript, Python, Go, Rust, and Ruby. Agents API, Tasks API, Memory API with hash-chain verification. Tokenless auth.</p>
      <span class="tag">5 languages</span><span class="tag">REST</span>
    </div>
    <div class="card">
      <h3>Lucidia Platform</h3>
      <p>Educational AI app: upload problems, get visual explanations, practice with a 2048-style memory game. Code analysis for 50+ languages. FastAPI + Next.js.</p>
      <span class="tag">Python</span><span class="tag">FastAPI</span><span class="tag">React</span>
    </div>
    <div class="card">
      <h3>API Gateway</h3>
      <p>Cloudflare Worker connecting Clerk auth, Stripe billing (subscriptions + trials), AI proxy to Pi Ollama fleet with HuggingFace fallback, fleet health monitoring.</p>
      <span class="tag">Clerk</span><span class="tag">Stripe</span><span class="tag">D1</span>
    </div>
    <div class="card">
      <h3>RoadC Language</h3>
      <p>Custom programming language with Python-style indentation. Lexer, parser, tree-walking interpreter. Functions, recursion, closures, collections, string interpolation. Plus a C99 compiler.</p>
      <span class="tag">1,600 LOC</span><span class="tag">Python</span><span class="tag">C99</span>
    </div>
    <div class="card">
      <h3>RoadNet Carrier</h3>
      <p>Custom WiFi mesh across 5 Raspberry Pis. One-command deploy: 5 access points, per-node subnets, Pi-hole DNS, NAT, WireGuard failover, boot-persistent via systemd.</p>
      <span class="tag">hostapd</span><span class="tag">WireGuard</span><span class="tag">5 APs</span>
    </div>
  </div>
</section>

<!-- TEST RESULTS -->
<section>
  <h2>Test Results</h2>
  <p class="subtitle">Every file in the codebase tested. 140,273 files across 7 languages \u2014 98.1% pass rate.</p>

  <div class="test-bar">
    <span class="test-lang">TypeScript</span>
    <div class="test-track"><div class="test-fill" style="width:99.3%;background:linear-gradient(90deg,var(--blue),var(--cyan))"></div></div>
    <span class="test-pct" style="color:var(--green)">99.3%</span>
    <span class="test-count">71,272 / 71,751</span>
  </div>
  <div class="test-bar">
    <span class="test-lang">Python</span>
    <div class="test-track"><div class="test-fill" style="width:98.3%;background:linear-gradient(90deg,var(--amber),var(--pink))"></div></div>
    <span class="test-pct" style="color:var(--green)">98.3%</span>
    <span class="test-count">38,882 / 39,558</span>
  </div>
  <div class="test-bar">
    <span class="test-lang">Go</span>
    <div class="test-track"><div class="test-fill" style="width:99.9%;background:linear-gradient(90deg,var(--cyan),var(--blue))"></div></div>
    <span class="test-pct" style="color:var(--green)">99.9%</span>
    <span class="test-count">11,282 / 11,290</span>
  </div>
  <div class="test-bar">
    <span class="test-lang">Shell</span>
    <div class="test-track"><div class="test-fill" style="width:97.9%;background:linear-gradient(90deg,var(--green),var(--cyan))"></div></div>
    <span class="test-pct" style="color:var(--green)">97.9%</span>
    <span class="test-count">8,655 / 8,838</span>
  </div>
  <div class="test-bar">
    <span class="test-lang">JavaScript</span>
    <div class="test-track"><div class="test-fill" style="width:80.3%;background:linear-gradient(90deg,var(--amber),var(--pink))"></div></div>
    <span class="test-pct" style="color:var(--amber)">80.3%</span>
    <span class="test-count">4,800 / 5,974</span>
  </div>
  <div class="test-bar">
    <span class="test-lang">C / C++</span>
    <div class="test-track"><div class="test-fill" style="width:95.4%;background:linear-gradient(90deg,var(--violet),var(--pink))"></div></div>
    <span class="test-pct" style="color:var(--green)">95.4%</span>
    <span class="test-count">1,586 / 1,662</span>
  </div>
  <div class="test-bar">
    <span class="test-lang">Rust</span>
    <div class="test-track"><div class="test-fill" style="width:100%;background:linear-gradient(90deg,var(--pink),var(--amber))"></div></div>
    <span class="test-pct" style="color:var(--green)">100%</span>
    <span class="test-count">335 / 335</span>
  </div>
  <p style="color:var(--dim);font-size:13px;margin-top:12px">JS "failures" are mostly JSX/ESM that <code>node --check</code> can't parse. Go failures are misnamed Dockerfiles. Tested 2025-03-09.</p>
</section>

<!-- CODEBASE -->
<section>
  <h2>Codebase</h2>
  <p class="subtitle">790 MB of source code across 229 repositories and 20+ languages.</p>
  <div class="grid-2">
    <div class="card">
      <h3>Language Breakdown</h3>
      <pre class="mono" style="font-size:13px;line-height:1.8;color:var(--muted)">
Python .............. 193 MB   39,558 files
TypeScript .......... 187 MB   71,751 files
HTML ................ 150 MB
Shell ................. 43 MB    8,838 files
Go .................... 43 MB   11,290 files
C / C++ ............... 27 MB    1,662 files
JavaScript ............ 22 MB    5,974 files
Rust .................... 3 MB      335 files
CUDA / Metal ......... 1.8 MB
Ruby, HCL, Vue, MDX, GLSL, RouterOS ...</pre>
    </div>
    <div class="card">
      <h3>Repository Scale</h3>
      <pre class="mono" style="font-size:13px;line-height:1.8;color:var(--muted)">
Total repositories ........... 229
With substantial code (>100KB) . 71
Working implementations ...... 155
Cloudflare Workers ............ 75
CLI tools .................... 164
Shell scripts ................ 400+
SQLite databases ............. 228
Custom domains ................ 48
D1 databases ................... 7
KV namespaces ................. 40
R2 buckets .................... 10</pre>
    </div>
  </div>
</section>

<!-- ARCHITECTURE -->
<section>
  <h2>Architecture</h2>
  <p class="subtitle">5 Raspberry Pis, 2 cloud servers, Cloudflare edge, WireGuard mesh.</p>
  <div class="arch"><pre>
                         <b>Cloudflare Edge</b>
                    <em>(75 Workers, 48 domains, 18 tunnels)</em>
                              |
              +---------------+---------------+
              |               |               |
         <b>Alice</b> (.49)    <b>Cecilia</b> (.96)    <b>Octavia</b> (.100)
         Pi 400         Pi 5             Pi 5 + 1TB NVMe
         Gateway        AI Inference     Gitea + Swarm
         Pi-hole DNS    16 Ollama        207 repos
         PostgreSQL     Hailo-8 AI       Hailo-8 AI
         Qdrant         TTS / MinIO      NATS messaging
              |               |               |
              +-------<em>WireGuard Mesh</em>----------+
              |               |               |
         <b>Aria</b> (.98)     <b>Lucidia</b> (.38)    <b>Mac</b> (.28)
         Pi 5           Pi 5             Dev machine
         Portainer      334 web apps     400+ scripts
         Headscale      FastAPI          RoadC compiler
                        GH Actions       228 SQLite DBs
                              |
              +---------------+---------------+
              |                               |
         <b>gematria</b> (DO)              <b>anastasia</b> (DO)
         NYC3, 4cpu/8GB             NYC1, WG hub
         WireGuard peer             Headscale + Nginx</pre></div>
</section>

<!-- FLEET STATUS -->
<section>
  <h2>Pi Fleet</h2>
  <p class="subtitle">5-node Raspberry Pi cluster running production workloads.</p>
  <div class="grid-2">
    <div>
      <div class="fleet-node">
        <div class="node-dot" style="background:var(--green)"></div>
        <div class="node-info"><div class="node-name">Alice</div><div class="node-role">Gateway, Pi-hole DNS, PostgreSQL, Qdrant, 48+ domains</div></div>
        <div class="node-ip">.49</div>
      </div>
      <div class="fleet-node">
        <div class="node-dot" style="background:var(--pink)"></div>
        <div class="node-info"><div class="node-name">Cecilia</div><div class="node-role">AI inference, 16 Ollama models, Hailo-8 (26 TOPS), TTS, MinIO</div></div>
        <div class="node-ip">.96</div>
      </div>
      <div class="fleet-node">
        <div class="node-dot" style="background:var(--green)"></div>
        <div class="node-info"><div class="node-name">Octavia</div><div class="node-role">1TB NVMe, Gitea (207 repos), Docker Swarm, Hailo-8, NATS</div></div>
        <div class="node-ip">.100</div>
      </div>
    </div>
    <div>
      <div class="fleet-node">
        <div class="node-dot" style="background:var(--pink)"></div>
        <div class="node-info"><div class="node-name">Aria</div><div class="node-role">Portainer, Headscale VPN coordination</div></div>
        <div class="node-ip">.98</div>
      </div>
      <div class="fleet-node">
        <div class="node-dot" style="background:var(--green)"></div>
        <div class="node-info"><div class="node-name">Lucidia</div><div class="node-role">334 web apps, FastAPI, GitHub Actions runner, Ollama bridge</div></div>
        <div class="node-ip">.38</div>
      </div>
      <div class="fleet-node" style="border-color:var(--border)">
        <div class="node-dot" style="background:var(--dim)"></div>
        <div class="node-info"><div class="node-name" style="color:var(--muted)">52 TOPS total</div><div class="node-role">2x Hailo-8 AI accelerators across Cecilia + Octavia</div></div>
        <div class="node-ip">PCIe</div>
      </div>
    </div>
  </div>
</section>

<!-- LIVE WORKERS -->
<section>
  <h2>Live Workers</h2>
  <p class="subtitle">${up}/${services.length} Cloudflare Workers responding. Average ${avgMs}ms.</p>
  <div class="svc-grid">${svcRows}</div>
</section>

<!-- COMPONENTS -->
<section>
  <h2>What Each Component Does</h2>
  <p class="subtitle">Everything from the gateway to the language compiler, and what it actually implements.</p>
  <div class="grid-2">
    <div class="card">
      <h3>blackroad-core</h3>
      <p>Tokenless AI gateway. HTTP server on :8787, routes agent requests to Ollama/OpenAI/Anthropic/Gemini. Per-agent rate limiting (60/min), policy enforcement via agent-permissions.json, JSONL audit log, usage metrics.</p>
      <span class="tag">gateway/server.js</span><span class="tag">/v1/chat</span><span class="tag">/v1/agents</span><span class="tag">/v1/metrics</span>
    </div>
    <div class="card">
      <h3>blackroad-agents</h3>
      <p>Agent definitions + orchestration. TaskRouter scores agents by capability matching (exact +1, fuzzy +0.5). FallbackChain retries across providers. Coordinator tracks task completion. YAML configs + Markdown personality files.</p>
      <span class="tag">TaskRouter</span><span class="tag">FallbackChain</span><span class="tag">6 agents</span>
    </div>
    <div class="card">
      <h3>blackroad-gateway</h3>
      <p>Cloudflare Worker API gateway. Clerk JWT auth, Stripe subscriptions (checkout + portal + webhooks), AI proxy to Pi Ollama with HuggingFace fallback, fleet health cron every 10 min, D1 user database.</p>
      <span class="tag">/billing/*</span><span class="tag">/ai/*</span><span class="tag">/infra/*</span><span class="tag">/data/*</span>
    </div>
    <div class="card">
      <h3>blackroad-sdk</h3>
      <p>Official SDK in 5 languages. Agents API (list, register, heartbeat, by_division). Tasks API (dispatch, assign, complete, fail). Memory API (log, query, agent_state, verify_chain). All tokenless auth.</p>
      <span class="tag">TypeScript</span><span class="tag">Python</span><span class="tag">Go</span><span class="tag">Rust</span><span class="tag">Ruby</span>
    </div>
    <div class="card">
      <h3>blackroad-infra</h3>
      <p>Infrastructure-as-code. Terraform managing CF Workers/KV/D1/DNS. Docker Compose stack (Ollama + gateway + agents + dashboard). GitHub Actions CI/CD. 88 shell scripts for DNS, monitoring, backup, autoscaling.</p>
      <span class="tag">Terraform</span><span class="tag">Docker</span><span class="tag">GH Actions</span>
    </div>
    <div class="card">
      <h3>blackroad-web</h3>
      <p>Next.js 16 + React 19 + Tailwind v4. Admin panel (stats, users, services, logs), metrics page, memory, changelog, playground. Custom visual system: FloatingShapes, AnimatedGrid, ScanLine, PulsingDot.</p>
      <span class="tag">Next.js 16</span><span class="tag">React 19</span><span class="tag">Tailwind v4</span>
    </div>
    <div class="card">
      <h3>roadc</h3>
      <p>Custom programming language. Lexer (462 LOC) tokenizes Python-style indentation. Parser (826 LOC) builds AST. Interpreter (320 LOC) tree-walks with closure support. Built-ins: print, len, range, sorted, input. Also C99 compiler target.</p>
      <span class="tag">fun</span><span class="tag">let/var/const</span><span class="tag">match</span><span class="tag">spawn</span>
    </div>
    <div class="card">
      <h3>roadnet</h3>
      <p>Carrier-grade WiFi mesh. 5 APs on channels 1/6/11, subnets 10.10.{1-5}.0/24, NAT through wlan0, Pi-hole DNS, WireGuard failover. One-command deploy. Boot-persistent via systemd. Power monitoring on all nodes.</p>
      <span class="tag">hostapd</span><span class="tag">dnsmasq</span><span class="tag">nftables</span><span class="tag">systemd</span>
    </div>
    <div class="card">
      <h3>lucidia-platform</h3>
      <p>Educational AI. FastAPI backend with code analysis for 50+ languages (paradigm info, syntax, frameworks). 2048-style memory game (knowledge tiles merge as you learn). Problem upload via text/image/voice.</p>
      <span class="tag">FastAPI</span><span class="tag">/api/v1/code</span><span class="tag">/api/v1/memory</span>
    </div>
    <div class="card">
      <h3>br CLI tools</h3>
      <p>164 modular tools: <code>br ai ask</code> (Ollama frontend), <code>br deploy all</code> (git+Vercel+CF), <code>br agent register</code> (SQLite-backed fleet), <code>br secrets-vault</code> (AES-256), <code>br pi-fleet</code> (SSH orchestration), <code>br dashboard</code>.</p>
      <span class="tag">16 AI</span><span class="tag">22 deploy</span><span class="tag">11 security</span><span class="tag">16 monitoring</span>
    </div>
    <div class="card">
      <h3>blackroad-scripts</h3>
      <p>400+ shell scripts for daily operations. Fleet management (SSH to all Pis), CI/CD orchestration, memory system ops, agent coordination, DNS/alerting/metrics, consciousness control (LEDs, emotions, music generation).</p>
      <span class="tag">6.1 MB</span><span class="tag">Shell</span><span class="tag">Python</span>
    </div>
    <div class="card">
      <h3>remember</h3>
      <p>Long-term memory system. 156,675 FTS5 entries across 228 SQLite databases (~184 MB). Persistent memory bridging sessions and contexts. Hash-chain verification for memory integrity.</p>
      <span class="tag">SQLite</span><span class="tag">FTS5</span><span class="tag">228 databases</span>
    </div>
  </div>
</section>

<!-- TIMELINE -->
<section>
  <h2>Built Over 12 Months</h2>
  <p class="subtitle">Daily coding, one person, from zero to production.</p>
  <div class="timeline">
    <div class="event"><h4>Bare Metal</h4><p>5 Raspberry Pi 5s provisioned, WireGuard mesh networking, Pi-hole DNS, Cloudflare tunnels</p></div>
    <div class="event"><h4>Core Platform</h4><p>Tokenless gateway, agent framework, CLI with 164 tools, multi-language SDK</p></div>
    <div class="event"><h4>AI Layer</h4><p>6 named agents with personalities, Ollama fleet (16 models), 2x Hailo-8 accelerators (52 TOPS), memory system</p></div>
    <div class="event"><h4>Edge & Web</h4><p>75+ Cloudflare Workers, 48 custom domains, Next.js dashboard, Stripe billing, Clerk auth</p></div>
    <div class="event"><h4>Infrastructure</h4><p>Terraform IaC, Docker Swarm, GitHub Actions CI/CD, 207 Gitea repos, self-hosted git</p></div>
    <div class="event"><h4>Creative & Research</h4><p>RoadC language (lexer/parser/interpreter), RoadNet carrier WiFi, quantum math lab, simulation theory, 3D metaverse</p></div>
    <div class="event"><h4>Today</h4><p>140,273 files tested at 98.1% pass rate. 229 repos. 790 MB of working code. Operational and deployed.</p></div>
  </div>
</section>

</div>

<footer>
  <p>Built by <a href="https://github.com/blackboxprogramming" target="_blank">Alexa Amundson</a> &middot; <a href="https://github.com/BlackRoad-OS-Inc" target="_blank">BlackRoad OS</a> &middot; Powered by Cloudflare Workers</p>
</footer>

</body>
</html>`;
}
__name(renderPage, "renderPage");
var index_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" }
      });
    }
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "blackroad-progress", version: "1.0.0" });
    }
    if (url.pathname === "/api/status") {
      const services2 = await Promise.all(LIVE_CHECKS.map(checkService));
      const up = services2.filter((s) => s.status === "up").length;
      return Response.json({ services: services2, up, total: services2.length, timestamp: (/* @__PURE__ */ new Date()).toISOString() }, {
        headers: { "Access-Control-Allow-Origin": "*" }
      });
    }
    const services = await Promise.all(LIVE_CHECKS.map(checkService));
    return new Response(renderPage(services), {
      headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public, max-age=60" }
    });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

