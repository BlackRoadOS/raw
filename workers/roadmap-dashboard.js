// src/worker.js
var worker_default = {
  async fetch(request) {
    const url = new URL(request.url);
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (url.pathname === "/api/health") return Response.json({ service: "roadmap", name: "RoadMap", status: "ok", fork_of: "Grafana", role: "Monitoring dashboards \u2014 metrics, logs, alerts", node: "Cecilia (192.168.4.96:3000)" }, { headers: cors });
    if (url.pathname === "/api/info") return Response.json({ name: "RoadMap", description: "Sovereign monitoring", fork_of: "Grafana", role: "Monitoring dashboards \u2014 metrics, logs, alerts", node: "Cecilia (192.168.4.96:3000)", endpoints: [{ "path": "/api/health", "desc": "Health" }], stats: { "dashboards": "5+", "datasources": 3 } }, { headers: cors });
    return new Response(HTML, { headers: { ...cors, "Content-Type": "text/html; charset=utf-8" } });
  }
};
var HTML = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>RoadMap \u2014 Sovereign monitoring</title>
<meta name="description" content="RoadMap: Sovereign monitoring. Road Fleet fork of Grafana.">
<link rel="icon" type="image/png" sizes="32x32" href="https://images.blackroad.io/brand/br-square-32.png">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--bg:#000;--card:#0a0a0a;--border:#1a1a1a;--text:#f5f5f5;--sub:#737373;--muted:#444;--grad:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);--sg:'Space Grotesk',sans-serif;--jb:'JetBrains Mono',monospace;--in:'Inter',sans-serif}
*{margin:0;padding:0;box-sizing:border-box}body{background:var(--bg);color:var(--text);font-family:var(--in);line-height:1.6}
.gb{height:3px;background:var(--grad);background-size:200% 100%;animation:g 4s linear infinite}@keyframes g{0%{background-position:0%}100%{background-position:200%}}
nav{display:flex;align-items:center;justify-content:space-between;padding:0 24px;height:52px;background:rgba(0,0,0,.95);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:100}
.c{max-width:800px;margin:0 auto;padding:24px}
h1{font-family:var(--sg);font-size:28px;font-weight:700;margin-bottom:8px}
.card{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:20px;margin-bottom:12px}
.card:hover{border-color:#333}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;margin:16px 0}
.stat{text-align:center;padding:14px}.stat .n{font-family:var(--sg);font-size:24px;font-weight:700;background:var(--grad);-webkit-background-clip:text;-webkit-text-fill-color:transparent}.stat .l{font-family:var(--jb);font-size:10px;color:var(--muted);letter-spacing:.1em;text-transform:uppercase}
footer{padding:32px;text-align:center;border-top:1px solid var(--border)}footer span{font-family:var(--jb);font-size:11px;color:var(--muted)}
</style></head><body>
<div class="gb"></div>
<nav><span style="font-family:var(--sg);font-weight:700;font-size:15px">RoadMap</span><a href="https://blackroad.io" style="color:var(--sub);font-size:13px;text-decoration:none">BlackRoad OS</a></nav>
<div class="c">
<h1>RoadMap</h1>
<p style="color:var(--sub);margin-bottom:8px">Sovereign monitoring. Fork of Grafana.</p>
<p style="color:var(--muted);font-family:var(--jb);font-size:12px;margin-bottom:16px">Monitoring dashboards \u2014 metrics, logs, alerts</p>
<div class="stat-grid">
$<div class="card stat"><div class="n">5+</div><div class="l">dashboards</div></div><div class="card stat"><div class="n">3</div><div class="l">datasources</div></div>
</div>
<div class="card"><h3 style="font-family:var(--sg);font-size:16px;margin-bottom:8px">Node</h3><p style="font-family:var(--jb);font-size:13px;color:var(--sub)">Cecilia (192.168.4.96:3000)</p></div>
<div class="card"><h3 style="font-family:var(--sg);font-size:16px;margin-bottom:8px">Endpoints</h3>
$<div style="padding:6px 0;border-bottom:1px solid #111;font-family:var(--jb);font-size:12px"><span style="color:var(--text)">/api/health</span> <span style="color:var(--muted)">\u2014 Health</span></div>
</div>
<div class="card"><h3 style="font-family:var(--sg);font-size:16px;margin-bottom:8px">Source</h3><p style="font-family:var(--jb);font-size:12px"><a href="https://github.com/BlackRoad-OS-Inc/roadmap" style="color:var(--sub)">github.com/BlackRoad-OS-Inc/roadmap</a></p></div>
</div>
<footer><span>\xA9 2025\u20132026 BlackRoad OS, Inc. \u2014 Road Fleet</span></footer>
</body></html>`;
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

