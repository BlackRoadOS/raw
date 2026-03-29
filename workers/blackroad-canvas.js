var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    try {
      await env.DB.exec(`CREATE TABLE IF NOT EXISTS canvas_pixels (
        x INTEGER NOT NULL, y INTEGER NOT NULL, color TEXT NOT NULL, placed_by TEXT DEFAULT 'anon',
        placed_at TEXT DEFAULT (datetime('now')), PRIMARY KEY (x, y)
      )`);
      await env.DB.exec(`CREATE TABLE IF NOT EXISTS canvas_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT, x INTEGER, y INTEGER, color TEXT, placed_by TEXT,
        placed_at TEXT DEFAULT (datetime('now'))
      )`);
    } catch (e) {
    }
    if (path === "/api/health") return json({ status: "ok", service: "roadcanvas", version: "1.0.0", grid: "64x64", timestamp: (/* @__PURE__ */ new Date()).toISOString() }, cors);
    if (path === "/api/canvas") {
      const pixels = await env.DB.prepare("SELECT x, y, color FROM canvas_pixels").all();
      const grid = {};
      for (const p of pixels.results) grid[p.x + "," + p.y] = p.color;
      const stats = await env.DB.prepare("SELECT COUNT(*) as total FROM canvas_history").first();
      return json({ grid, size: 64, totalPlacements: stats.total || 0 }, cors);
    }
    if (path === "/api/place" && request.method === "POST") {
      const body = await request.json();
      const { x, y, color, user } = body;
      if (x < 0 || x >= 64 || y < 0 || y >= 64) return json({ error: "Out of bounds (0-63)" }, cors, 400);
      const validColors = ["#FF1D6C", "#F5A623", "#2979FF", "#9C27B0", "#00E676", "#FFFFFF", "#000000", "#333333", "#666666", "#999999"];
      if (!validColors.includes(color)) return json({ error: "Invalid color", validColors }, cors, 400);
      const who = (user || "anon").slice(0, 32);
      await env.DB.prepare("INSERT OR REPLACE INTO canvas_pixels (x, y, color, placed_by) VALUES (?, ?, ?, ?)").bind(x, y, color, who).run();
      await env.DB.prepare("INSERT INTO canvas_history (x, y, color, placed_by) VALUES (?, ?, ?, ?)").bind(x, y, color, who).run();
      return json({ ok: true, x, y, color, placed_by: who }, cors);
    }
    if (path === "/api/history") {
      const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 500);
      const rows = await env.DB.prepare("SELECT x, y, color, placed_by, placed_at FROM canvas_history ORDER BY placed_at DESC LIMIT ?").bind(limit).all();
      return json({ history: rows.results }, cors);
    }
    return new Response(HTML_CANVAS, { headers: { "Content-Type": "text/html", ...cors } });
  }
};
function json(data, cors, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors } });
}
__name(json, "json");
var HTML_CANVAS = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>RoadCanvas</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}body{background:#000;color:#e0e0e0;font-family:'Inter',sans-serif;min-height:100vh;overflow-x:hidden}
h1,h2,h3{font-family:'Space Grotesk',sans-serif;color:#fff}code{font-family:'JetBrains Mono',monospace}
.container{max-width:900px;margin:0 auto;padding:24px}
.header{display:flex;align-items:center;gap:16px;margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid #222}
.logo{width:40px;height:40px;border-radius:8px;background:linear-gradient(135deg,#FF1D6C,#2979FF)}
.subtitle{color:#888;font-size:14px}
.canvas-wrap{display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start}
.canvas-panel{flex:1;min-width:320px}
canvas{border:1px solid #222;border-radius:4px;cursor:crosshair;image-rendering:pixelated;width:100%;max-width:512px;aspect-ratio:1}
.tools{width:200px}
.palette{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:16px}
.swatch{width:100%;aspect-ratio:1;border-radius:6px;cursor:pointer;border:2px solid transparent;transition:all .15s}
.swatch:hover{transform:scale(1.1)}.swatch.active{border-color:#fff;box-shadow:0 0 10px rgba(255,255,255,.3)}
.info{background:#111;border:1px solid #222;border-radius:8px;padding:16px;margin-bottom:16px}
.info-label{color:#666;font-size:12px}.info-val{color:#fff;font-family:'Space Grotesk',sans-serif;font-size:18px;font-weight:600}
.coord{font-family:'JetBrains Mono',monospace;color:#888;font-size:13px;margin-top:8px;height:20px}
.feed{max-height:300px;overflow-y:auto;background:#111;border:1px solid #222;border-radius:8px;margin-top:16px}
.feed-item{padding:8px 12px;border-bottom:1px solid #1a1a1a;font-size:12px;display:flex;align-items:center;gap:8px}
.feed-dot{width:10px;height:10px;border-radius:2px;flex-shrink:0}
.feed-text{color:#888}.feed-time{color:#444;margin-left:auto;font-family:'JetBrains Mono',monospace;font-size:10px}
.stats-row{display:flex;gap:12px;margin-bottom:16px}
.stat-box{background:#111;border:1px solid #222;border-radius:8px;padding:12px;flex:1;text-align:center}
.stat-num{font-family:'Space Grotesk',sans-serif;font-size:22px;font-weight:700;color:#fff}
.stat-lbl{font-size:11px;color:#555}
.user-input{background:#111;border:1px solid #333;border-radius:6px;padding:8px 12px;color:#fff;font-family:'JetBrains Mono',monospace;font-size:13px;width:100%;margin-bottom:12px}
</style></head><body>
<div class="container">
<div class="header"><div class="logo"></div><div><h1>RoadCanvas</h1><div class="subtitle">64x64 collaborative pixel canvas. Place a pixel, make your mark.</div></div></div>
<div class="stats-row">
<div class="stat-box"><div class="stat-num" id="totalPixels">0</div><div class="stat-lbl">Pixels Placed</div></div>
<div class="stat-box"><div class="stat-num" id="filledPixels">0</div><div class="stat-lbl">Unique Cells</div></div>
<div class="stat-box"><div class="stat-num" id="coverage">0%</div><div class="stat-lbl">Coverage</div></div>
</div>
<div class="canvas-wrap">
<div class="canvas-panel">
<canvas id="grid" width="64" height="64"></canvas>
<div class="coord" id="coord">Hover over the canvas</div>
</div>
<div class="tools">
<h3 style="margin-bottom:8px;font-size:14px">Your Name</h3>
<input class="user-input" id="username" placeholder="anon" maxlength="32">
<h3 style="margin-bottom:8px;font-size:14px">Palette</h3>
<div class="palette" id="palette"></div>
<div class="info"><div class="info-label">Selected Color</div><div class="info-val" id="selColor">#FF1D6C</div></div>
<h3 style="margin-bottom:8px;font-size:14px">Recent Activity</h3>
<div class="feed" id="feed"></div>
</div>
</div>
</div>
<script>
const COLORS=['#FF1D6C','#F5A623','#2979FF','#9C27B0','#00E676','#FFFFFF','#000000','#333333','#666666','#999999'];
let selectedColor=COLORS[0],gridData={};
const canvas=document.getElementById('grid'),ctx=canvas.getContext('2d');
ctx.fillStyle='#0a0a0a';ctx.fillRect(0,0,64,64);

function initPalette(){const p=document.getElementById('palette');
  COLORS.forEach((c,i)=>{const d=document.createElement('div');d.className='swatch'+(i===0?' active':'');d.style.background=c;
    if(c==='#000000')d.style.border='2px solid #333';
    d.onclick=()=>{document.querySelectorAll('.swatch').forEach(x=>x.classList.remove('active'));d.classList.add('active');selectedColor=c;document.getElementById('selColor').textContent=c};
    p.appendChild(d)})}

function drawGrid(){ctx.fillStyle='#0a0a0a';ctx.fillRect(0,0,64,64);
  for(const key in gridData){const[x,y]=key.split(',').map(Number);ctx.fillStyle=gridData[key];ctx.fillRect(x,y,1,1)}}

canvas.addEventListener('mousemove',e=>{const rect=canvas.getBoundingClientRect();const scale=64/rect.width;
  const x=Math.floor((e.clientX-rect.left)*scale);const y=Math.floor((e.clientY-rect.top)*scale);
  if(x>=0&&x<64&&y>=0&&y<64){document.getElementById('coord').textContent='('+x+', '+y+') '+(gridData[x+','+y]||'empty')}});

canvas.addEventListener('click',async e=>{const rect=canvas.getBoundingClientRect();const scale=64/rect.width;
  const x=Math.floor((e.clientX-rect.left)*scale);const y=Math.floor((e.clientY-rect.top)*scale);
  if(x<0||x>=64||y<0||y>=64)return;
  const user=document.getElementById('username').value||'anon';
  const r=await fetch('/api/place',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({x,y,color:selectedColor,user})});
  const d=await r.json();if(d.ok){gridData[x+','+y]=selectedColor;drawGrid();loadFeed()}});

async function loadCanvas(){const r=await fetch('/api/canvas');const d=await r.json();gridData=d.grid;drawGrid();
  const filled=Object.keys(d.grid).length;document.getElementById('totalPixels').textContent=d.totalPlacements;
  document.getElementById('filledPixels').textContent=filled;document.getElementById('coverage').textContent=Math.round(filled/4096*100)+'%'}

async function loadFeed(){const r=await fetch('/api/history?limit=30');const d=await r.json();const el=document.getElementById('feed');
  el.innerHTML=d.history.map(h=>'<div class="feed-item"><div class="feed-dot" style="background:'+h.color+'"></div><div class="feed-text"><strong>'+h.placed_by+'</strong> ('+h.x+','+h.y+')</div><div class="feed-time">'+h.placed_at.split(' ')[1]+'</div></div>').join('')||'<div style="padding:12px;color:#555">No activity yet</div>';
  const filled=Object.keys(gridData).length;document.getElementById('filledPixels').textContent=filled;document.getElementById('coverage').textContent=Math.round(filled/4096*100)+'%'}

initPalette();loadCanvas();loadFeed();setInterval(()=>{loadCanvas();loadFeed()},3000);
<\/script></body></html>`;
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

