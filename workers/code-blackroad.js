// index.js
var index_default = { async fetch() {
  return new Response(`<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>BlackRoad Code \u2014 Developer Tools</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;color:#f5f5f5;font-family:Inter,sans-serif;line-height:1.618}
.bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF)}
.c{max-width:800px;margin:0 auto;padding:2rem}
h1{font-family:'Space Grotesk',sans-serif;font-size:2.5rem;margin-bottom:0.5rem}
h2{font-family:'Space Grotesk',sans-serif;font-size:1.3rem;margin:2rem 0 0.75rem}
.sub{color:#737373;margin-bottom:2rem}
pre{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:8px;padding:1rem;margin:1rem 0;font-family:'JetBrains Mono',monospace;font-size:0.85rem;color:#ccc;overflow-x:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin:1rem 0}
.card{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:8px;padding:1rem}
.card h3{font-size:0.9rem;margin-bottom:0.3rem}.card p{color:#999;font-size:0.8rem}
a{color:#4488FF;text-decoration:none}
footer{text-align:center;padding:2rem;color:#333;font-size:0.8rem;border-top:1px solid #111;margin-top:3rem}
</style></head><body><div class="bar"></div><div class="c">
<h1>BlackRoad Code</h1>
<p class="sub">90 CLI tools. 400+ shell scripts. The br command runs everything.</p>
<h2>Quick Start</h2>
<pre>$ br help              # Show all tools
$ br status            # Fleet health
$ br agents            # List agents
$ br deploy            # Deploy services
$ br search "hailo"    # Search codex
$ br pi fleet          # Pi fleet status
$ br chat              # Talk to agents</pre>
<h2>Tool Categories</h2>
<div class="grid">
<div class="card"><h3>Agents</h3><p>agent-gateway, agent-router, agent-runtime, agents-live</p></div>
<div class="card"><h3>AI</h3><p>ai, coding-assistant, pair-programming, talk</p></div>
<div class="card"><h3>DevOps</h3><p>deploy, docker-manager, ci-pipeline</p></div>
<div class="card"><h3>Cloud</h3><p>cloudflare, vercel, ocean-droplets</p></div>
<div class="card"><h3>Database</h3><p>db-client, memory, codex</p></div>
<div class="card"><h3>Monitoring</h3><p>health-check, metrics, perf-monitor</p></div>
<div class="card"><h3>Security</h3><p>security-scanner, secrets-vault, ssl-manager</p></div>
<div class="card"><h3>Pi Fleet</h3><p>pi, pi-manager, fleet, fleet-scan</p></div>
</div>
<h2>Repos</h2>
<p><a href="https://github.com/BlackRoad-OS-Inc/operator">blackroad-operator</a> \u2014 TypeScript CLI + 90 shell tools</p>
<p><a href="https://github.com/BlackRoad-OS-Inc">BlackRoad-OS-Inc</a> \u2014 All source repos</p>
<p><a href="https://git.blackroad.io">Gitea (self-hosted)</a> \u2014 273 repos on the Pi fleet</p>
</div><footer>BlackRoad OS, Inc.</footer></body></html>`, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
} };
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

