var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var ORGS = [
  "BlackRoad-OS-Inc",
  "Blackbox-Enterprises",
  "BlackRoad-AI",
  "BlackRoad-OS",
  "BlackRoad-Labs",
  "BlackRoad-Cloud",
  "BlackRoad-Ventures",
  "BlackRoad-Foundation",
  "BlackRoad-Media",
  "BlackRoad-Hardware",
  "BlackRoad-Education",
  "BlackRoad-Gov",
  "BlackRoad-Security",
  "BlackRoad-Interactive",
  "BlackRoad-Archive",
  "BlackRoad-Studio"
];
var DOMAINS = [
  { domain: "blackroad.io", target: "blackroad-io.pages.dev", type: "pages" },
  { domain: "blackroad.company", target: "blackroad-company.pages.dev", type: "pages" },
  { domain: "blackroad.me", target: "blackroad-me.pages.dev", type: "pages" },
  { domain: "blackroad.network", target: "blackroad-network.pages.dev", type: "pages" },
  { domain: "blackroad.systems", target: "blackroad-systems.pages.dev", type: "pages" },
  { domain: "blackroadai.com", target: "blackroadai-com.pages.dev", type: "pages" },
  { domain: "blackroadinc.us", target: "blackroadinc-us.pages.dev", type: "pages" },
  { domain: "blackroadqi.com", target: "blackroadqi-com.pages.dev", type: "pages" },
  { domain: "blackroadquantum.com", target: "blackroadquantum-com.pages.dev", type: "pages" },
  { domain: "blackroadquantum.info", target: "blackroadquantum-info.pages.dev", type: "pages" },
  { domain: "blackroadquantum.net", target: "blackroadquantum-net.pages.dev", type: "pages" },
  { domain: "blackroadquantum.shop", target: "blackroadquantum-shop.pages.dev", type: "pages" },
  { domain: "blackroadquantum.store", target: "blackroadquantum-store.pages.dev", type: "pages" },
  { domain: "lucidia.earth", target: "lucidia-earth.pages.dev", type: "pages" },
  { domain: "lucidia.studio", target: "lucidia-studio.pages.dev", type: "pages" },
  { domain: "lucidiaqi.com", target: "lucidiaqi-com.pages.dev", type: "pages" },
  { domain: "roadchain.io", target: "roadchain-io.pages.dev", type: "pages" },
  { domain: "roadcoin.io", target: "roadcoin-io.pages.dev", type: "pages" },
  { domain: "blackboxprogramming.io", target: "blackboxprogramming-io.pages.dev", type: "pages" }
];
var SUBDOMAINS = [
  { domain: "app.blackroad.io", target: "Octavia :9025", type: "caddy", service: "Console" },
  { domain: "chat.blackroad.io", target: "D1 + Ollama", type: "worker", service: "Chat" },
  { domain: "search.blackroad.io", target: "road-search Worker", type: "worker", service: "Search" },
  { domain: "roundtrip.blackroad.io", target: "roundtrip-blackroad Worker", type: "worker", service: "RoundTrip" },
  { domain: "auth.blackroad.io", target: "auth-blackroad Worker", type: "worker", service: "Auth" },
  { domain: "hq.blackroad.io", target: "hq-blackroad Worker", type: "worker", service: "HQ" },
  { domain: "status.blackroad.io", target: "status-blackroad Worker", type: "worker", service: "Status" },
  { domain: "images.blackroad.io", target: "MinIO on Cecilia", type: "caddy", service: "CDN" },
  { domain: "brand.blackroad.io", target: "blackroad-brand-kit.pages.dev", type: "pages", service: "Brand" },
  { domain: "docs.blackroad.io", target: "blackroad-os-docs.pages.dev", type: "pages", service: "Docs" },
  { domain: "homework.blackroad.io", target: "roadwork.pages.dev", type: "pages", service: "Education" },
  { domain: "git.blackroad.io", target: "Gitea on Octavia :3100", type: "caddy", service: "Gitea" },
  { domain: "dash.blackroad.io", target: "Grafana on Cecilia", type: "caddy", service: "Grafana" },
  { domain: "oneway.blackroad.io", target: "oneway-dashboard Worker", type: "worker", service: "OneWay" },
  { domain: "prism.blackroad.io", target: "Lucidia :8787", type: "caddy", service: "Prism" }
];
function json(data, headers, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json" } });
}
__name(json, "json");
async function fetchOrgStats() {
  const results = [];
  const promises = ORGS.map(async (org) => {
    try {
      const r = await fetch(`https://api.github.com/orgs/${org}`, {
        headers: { "User-Agent": "OneWay-Dashboard/2.1", "Accept": "application/vnd.github.v3+json" }
      });
      if (!r.ok) return { name: org, repos: 0, error: true };
      const data = await r.json();
      return { name: org, repos: data.public_repos || 0, description: data.description || "" };
    } catch {
      return { name: org, repos: 0, error: true };
    }
  });
  const settled = await Promise.all(promises);
  let totalRepos = 0;
  for (const r of settled) {
    totalRepos += r.repos;
    results.push(r);
  }
  results.sort((a, b) => b.repos - a.repos);
  return { orgs: ORGS.length, totalRepos, orgData: results };
}
__name(fetchOrgStats, "fetchOrgStats");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (path === "/api/health") return json({ service: "oneway", status: "ok", version: "2.1.0", role: "TLS Edge Proxy", node: "Gematria" }, cors);
      if (path === "/api/orgs") return json(await fetchOrgStats(), cors);
      if (path === "/api/config") return json({ server: "Caddy v2.10.2", node: "Gematria (DO nyc3)", ip: "159.65.43.12", total_domains: DOMAINS.length, total_subdomains: SUBDOMAINS.length, total_routes: DOMAINS.length + SUBDOMAINS.length, tls_provider: "Let's Encrypt + ZeroSSL (ACME v2)", wireguard: { peers: 12 } }, cors);
      if (path === "/api/routes") return json({ root_domains: DOMAINS, subdomains: SUBDOMAINS, total: DOMAINS.length + SUBDOMAINS.length }, cors);
      return new Response(DASHBOARD_HTML, { headers: { ...cors, "Content-Type": "text/html; charset=utf-8", "X-Product": "oneway-dashboard", "X-Served-By": "BlackRoad OS" } });
    } catch (e) {
      return json({ error: e.message }, cors, 500);
    }
  }
};
var DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>OneWay \u2014 Sovereign TLS Edge | BlackRoad OS</title>
<meta name="description" content="OneWay is BlackRoad's sovereign TLS edge and reverse proxy. Auto-HTTPS for 151 domains, powered by Caddy. Live repo counting across 16 GitHub organizations.">
<meta name="keywords" content="tls-edge,reverse-proxy,caddy,sovereign-infrastructure,blackroad-os,auto-https,letsencrypt">
<meta name="author" content="BlackRoad OS, Inc.">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://oneway.blackroad.io">
<link rel="icon" type="image/png" sizes="32x32" href="https://images.blackroad.io/brand/br-square-32.png">
<meta property="og:title" content="OneWay \u2014 Sovereign TLS Edge | BlackRoad OS">
<meta property="og:description" content="Auto-HTTPS reverse proxy for 151 domains. Live repo counting across 16 GitHub orgs.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://oneway.blackroad.io">
<meta property="og:site_name" content="BlackRoad OS">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="OneWay \u2014 Sovereign TLS Edge">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"SoftwareApplication","name":"OneWay","description":"Sovereign TLS edge and reverse proxy. BlackRoad fork of Caddy v2.10.2.","url":"https://oneway.blackroad.io","applicationCategory":"DeveloperApplication","author":{"@type":"Organization","name":"BlackRoad OS, Inc.","url":"https://blackroad.io"}}
<\/script>
<style>
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html,body{background:#0a0a0a;color:#f5f5f5;font-family:'Inter',sans-serif;min-height:100vh;overflow-x:hidden}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#0a0a0a}::-webkit-scrollbar-thumb{background:#262626;border-radius:3px}
a{text-decoration:none}a:hover{opacity:0.8}
.grad-bar{height:2px;background:linear-gradient(90deg,#FF1D6C,#F5A623,#9C27B0,#2979FF,#00D4FF,#FF6B2B)}
.nav{padding:0 16px;height:48px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #1a1a1a}
.nav-brand{display:flex;align-items:center;gap:8px}
.nav-dots{display:flex;gap:2px}
.nav-dots span{width:6px;height:6px;border-radius:50%}
.container{max-width:680px;margin:0 auto;padding:32px 16px 80px}
.pulse{width:6px;height:6px;border-radius:50%;animation:pulse-anim 2.4s infinite}
@keyframes pulse-anim{0%,100%{background:#22c55e}50%{background:#166534}}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:1px;background:#1a1a1a;border-radius:12px;overflow:hidden;margin-bottom:24px}
.stat-cell{background:#0f0f0f;padding:20px 16px;text-align:center;position:relative;overflow:hidden}
.stat-cell .bar{position:absolute;top:0;left:50%;transform:translateX(-50%);width:24px;height:2px;border-radius:1px}
.stat-num{font-family:'Space Grotesk',sans-serif;font-size:28px;font-weight:700;color:#f5f5f5;margin-top:4px}
.stat-label{font-family:'JetBrains Mono',monospace;font-size:9px;color:#404040;text-transform:uppercase;margin-top:6px;letter-spacing:0.08em}
.card{background:#131313;border:1px solid #1a1a1a;border-radius:12px;overflow:hidden;margin-bottom:24px}
.card-header{padding:14px 16px;border-bottom:1px solid #1a1a1a;display:flex;justify-content:space-between;align-items:center}
.card-title{font-family:'Space Grotesk',sans-serif;font-size:15px;font-weight:700;color:#f5f5f5}
.card-tag{font-family:'JetBrains Mono',monospace;font-size:10px;color:#333;margin-left:8px}
.org-row{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid #141414}
.org-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.org-info{flex:1;min-width:0}
.org-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}
.org-name{font-family:'JetBrains Mono',monospace;font-size:12px;color:#d4d4d4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.org-count{font-family:'JetBrains Mono',monospace;font-size:12px;color:#a3a3a3;flex-shrink:0;margin-left:8px}
.org-bar-bg{height:3px;background:#141414;border-radius:2px;overflow:hidden}
.org-bar-fill{height:100%;border-radius:2px;transition:width 1.5s ease-out}
.infra-row{display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #141414}
.infra-dot{width:5px;height:5px;border-radius:50%;flex-shrink:0}
.infra-label{font-family:'JetBrains Mono',monospace;font-size:11px;color:#525252;width:120px;flex-shrink:0}
.infra-value{font-family:'Inter',sans-serif;font-size:13px;color:#d4d4d4}
.fleet-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:1px;background:#141414}
.fleet-item{background:#131313;padding:12px 14px;display:flex;align-items:center;gap:8px}
.fleet-dot{width:4px;height:4px;border-radius:1px;flex-shrink:0}
.fleet-name{font-family:'JetBrains Mono',monospace;font-size:11px;color:#d4d4d4}
.fleet-meta{font-family:'JetBrains Mono',monospace;font-size:9px;color:#333}
.footer{display:flex;justify-content:space-between;align-items:center;padding:16px 0;border-top:1px solid #1a1a1a}
.footer a,.footer span{font-family:'JetBrains Mono',monospace;font-size:10px;color:#333}
.loading{padding:32px;text-align:center;font-family:'JetBrains Mono',monospace;font-size:12px;color:#404040}
</style>
</head>
<body>
<div class="grad-bar"></div>
<nav class="nav">
  <div class="nav-brand">
    <div class="nav-dots">
      <span style="background:#FF1D6C"></span><span style="background:#F5A623"></span>
      <span style="background:#9C27B0"></span><span style="background:#2979FF"></span>
    </div>
    <span style="font-family:'Space Grotesk',sans-serif;font-size:16px;font-weight:700">OneWay</span>
    <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#333">Sovereign TLS Edge</span>
  </div>
  <div style="display:flex;gap:12px;align-items:center">
    <a href="https://github.com/BlackRoad-OS-Inc/oneway" target="_blank" style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#525252">GitHub</a>
    <a href="https://blackroad.io" target="_blank" style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#525252">BlackRoad</a>
  </div>
</nav>

<div class="container">
  <!-- Hero -->
  <div style="margin-bottom:32px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
      <div class="pulse"></div>
      <span style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#525252;text-transform:uppercase;letter-spacing:0.06em">Live on Gematria</span>
    </div>
    <h1 style="font-family:'Space Grotesk',sans-serif;font-size:36px;font-weight:700;line-height:1.1;margin-bottom:10px;letter-spacing:-0.02em">Sovereign TLS Edge</h1>
    <p style="font-size:15px;color:#737373;line-height:1.65;max-width:520px">Auto-HTTPS reverse proxy for every BlackRoad domain. Fork of Caddy v2.10.2. Runs on our own metal. Routes through WireGuard to the Pi fleet.</p>
  </div>

  <!-- Live Stats -->
  <div class="stat-grid" id="stats">
    <div class="stat-cell"><div class="bar" style="background:#FF1D6C"></div><div class="stat-num" id="stat-repos">...</div><div class="stat-label">Total Repos</div></div>
    <div class="stat-cell"><div class="bar" style="background:#F5A623"></div><div class="stat-num" id="stat-orgs">...</div><div class="stat-label">Organizations</div></div>
    <div class="stat-cell"><div class="bar" style="background:#9C27B0"></div><div class="stat-num" id="stat-domains">151</div><div class="stat-label">Domains Served</div></div>
    <div class="stat-cell"><div class="bar" style="background:#2979FF"></div><div class="stat-num" id="stat-nodes">5</div><div class="stat-label">Edge Nodes</div></div>
  </div>

  <!-- Org Breakdown -->
  <div class="card">
    <div class="card-header">
      <div><span class="card-title">Repos by Organization</span><span class="card-tag">LIVE FROM GITHUB</span></div>
      <span id="org-status" style="font-family:'JetBrains Mono',monospace;font-size:10px;color:#404040">fetching...</span>
    </div>
    <div id="org-list"><div class="loading">Loading 16 organizations...</div></div>
  </div>

  <!-- Infrastructure -->
  <div class="card">
    <div class="card-header"><span class="card-title">Infrastructure</span></div>
    <div>
      <div class="infra-row"><div class="infra-dot" style="background:#FF1D6C"></div><span class="infra-label">Edge Server</span><span class="infra-value">Gematria (DigitalOcean NYC3)</span></div>
      <div class="infra-row"><div class="infra-dot" style="background:#F5A623"></div><span class="infra-label">TLS Provider</span><span class="infra-value">Let's Encrypt + ZeroSSL (ACME auto-renewal)</span></div>
      <div class="infra-row"><div class="infra-dot" style="background:#9C27B0"></div><span class="infra-label">Proxy Engine</span><span class="infra-value">Caddy v2.10.2 (OneWay fork)</span></div>
      <div class="infra-row"><div class="infra-dot" style="background:#2979FF"></div><span class="infra-label">Mesh Network</span><span class="infra-value">WireGuard (12/12 peers connected)</span></div>
      <div class="infra-row"><div class="infra-dot" style="background:#00D4FF"></div><span class="infra-label">Backend Fleet</span><span class="infra-value">Alice, Cecilia, Octavia, Aria, Lucidia</span></div>
      <div class="infra-row"><div class="infra-dot" style="background:#FF6B2B"></div><span class="infra-label">Uptime</span><span class="infra-value">Continuous (systemd managed)</span></div>
    </div>
  </div>

  <!-- Road Fleet -->
  <div class="card">
    <div class="card-header"><span class="card-title">Road Fleet</span><span class="card-tag">SOVEREIGN FORKS</span></div>
    <div class="fleet-grid">
      <div class="fleet-item"><div class="fleet-dot" style="background:#FF1D6C"></div><div><div class="fleet-name">OneWay</div><div class="fleet-meta">Caddy &middot; TLS Edge</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#F5A623"></div><div><div class="fleet-name">RoadCode</div><div class="fleet-meta">Gitea &middot; Git Hosting</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#9C27B0"></div><div><div class="fleet-name">TollBooth</div><div class="fleet-meta">WireGuard &middot; VPN Mesh</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#2979FF"></div><div><div class="fleet-name">PitStop</div><div class="fleet-meta">Pi-hole &middot; DNS Filter</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#00D4FF"></div><div><div class="fleet-name">Passenger</div><div class="fleet-meta">Ollama &middot; AI Inference</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#FF6B2B"></div><div><div class="fleet-name">RearView</div><div class="fleet-meta">Qdrant &middot; Vector DB</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#FF1D6C"></div><div><div class="fleet-name">Curb</div><div class="fleet-meta">MinIO &middot; Object Storage</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#F5A623"></div><div><div class="fleet-name">RoundAbout</div><div class="fleet-meta">Headscale &middot; Mesh Control</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#9C27B0"></div><div><div class="fleet-name">CarPool</div><div class="fleet-meta">NATS &middot; Pub/Sub</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#2979FF"></div><div><div class="fleet-name">OverPass</div><div class="fleet-meta">n8n &middot; Workflows</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#00D4FF"></div><div><div class="fleet-name">BackRoad</div><div class="fleet-meta">Portainer &middot; Containers</div></div></div>
      <div class="fleet-item"><div class="fleet-dot" style="background:#FF6B2B"></div><div><div class="fleet-name">RoadMap</div><div class="fleet-meta">Grafana &middot; Monitoring</div></div></div>
    </div>
  </div>

  <!-- Footer -->
  <div class="footer">
    <div style="display:flex;gap:16px">
      <a href="https://blackroad.io">blackroad.io</a>
      <a href="https://github.com/BlackRoad-OS-Inc">GitHub</a>
      <a href="https://status.blackroad.io">Status</a>
    </div>
    <span>&copy; 2024-2026 BlackRoad OS, Inc.</span>
  </div>
</div>

<script>
const COLORS=["#FF1D6C","#F5A623","#9C27B0","#2979FF","#00D4FF","#FF6B2B"];

function animateCount(el,target,dur){
  if(!el||target<=0){if(el)el.textContent=target;return}
  const start=performance.now();
  function step(now){
    const p=Math.min((now-start)/dur,1);
    const e=p===1?1:1-Math.pow(2,-10*p);
    el.textContent=Math.floor(e*target).toLocaleString();
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

async function loadStats(){
  try{
    const r=await fetch('/api/orgs');
    const d=await r.json();
    animateCount(document.getElementById('stat-repos'),d.totalRepos,2000);
    animateCount(document.getElementById('stat-orgs'),d.orgs,1500);
    document.getElementById('org-status').textContent=d.totalRepos.toLocaleString()+' repos';
    const max=d.orgData[0]?.repos||1;
    document.getElementById('org-list').innerHTML=d.orgData.map((o,i)=>{
      const w=Math.max((o.repos/max)*100,1);
      const c=COLORS[i%COLORS.length];
      return '<div class="org-row">'+
        '<div class="org-dot" style="background:'+c+'"></div>'+
        '<div class="org-info">'+
          '<div class="org-top">'+
            '<a href="https://github.com/'+o.name+'" target="_blank" class="org-name">'+o.name+'</a>'+
            '<span class="org-count">'+o.repos+'</span>'+
          '</div>'+
          '<div class="org-bar-bg"><div class="org-bar-fill" style="width:'+w+'%;background:'+c+'"></div></div>'+
        '</div></div>';
    }).join('');
  }catch(e){
    document.getElementById('org-list').innerHTML='<div class="loading">'+e.message+'</div>';
    document.getElementById('org-status').textContent='error';
  }
}

loadStats();
// Refresh every 60s
setInterval(loadStats,60000);
<\/script>
</body>
</html>`;
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

