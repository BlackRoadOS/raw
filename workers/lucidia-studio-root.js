var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "lucidia-studio", ts: Date.now() });
    }
    return new Response(html(), { headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public,max-age=60" } });
  }
};
function html() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lucidia Studio -- Creative Workspace</title>
<meta name="description" content="Lucidia Studio: draw and write. HTML5 canvas drawing tool and text editor in one workspace.">
<link rel="canonical" href="https://lucidia.studio/">
<meta property="og:title" content="Lucidia Studio -- Creative Workspace">
<meta property="og:description" content="Draw and write. A real creative workspace from BlackRoad OS.">
<meta property="og:image" content="https://images.blackroad.io/brand/blackroad-icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh;display:flex;flex-direction:column}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
code,.mono{font-family:'JetBrains Mono',monospace}

nav{background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding:14px 24px;display:flex;align-items:center;gap:12px}
nav .mark{width:10px;height:10px;border-radius:2px;background:#CC00AA}
nav .title{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1rem}
nav .sep{flex:1}
nav a{color:#a3a3a3;text-decoration:none;font-size:.8rem;margin-left:16px}
nav a:hover{color:#e5e5e5}

.tabs{display:flex;border-bottom:1px solid #1a1a1a;padding:0 24px}
.tab{padding:12px 20px;font-family:'Space Grotesk',sans-serif;font-size:.85rem;font-weight:600;color:#525252;cursor:pointer;border-bottom:2px solid transparent;transition:all .15s}
.tab:hover{color:#a3a3a3}
.tab.active{color:#e5e5e5;border-bottom-color:#CC00AA}

.panel{flex:1;display:none;flex-direction:column;overflow:hidden}
.panel.active{display:flex}

/* DRAW PANEL */
.draw-toolbar{padding:12px 24px;border-bottom:1px solid #1a1a1a;display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.color-btn{width:28px;height:28px;border-radius:50%;border:2px solid transparent;cursor:pointer;transition:border-color .15s}
.color-btn:hover,.color-btn.active{border-color:#e5e5e5}
.draw-toolbar label{font-size:.75rem;color:#525252;font-family:'JetBrains Mono',monospace}
.draw-toolbar input[type=range]{width:100px;accent-color:#CC00AA}
.tool-btn{background:#111;border:1px solid #1a1a1a;border-radius:6px;padding:6px 14px;color:#a3a3a3;font-size:.8rem;font-family:'Space Grotesk',sans-serif;cursor:pointer}
.tool-btn:hover{border-color:#CC00AA;color:#e5e5e5}

.canvas-wrap{flex:1;display:flex;align-items:center;justify-content:center;padding:16px;background:#050505;overflow:auto}
canvas#drawCanvas{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:4px;cursor:crosshair;touch-action:none}

/* WRITE PANEL */
.write-area{flex:1;display:flex;flex-direction:column;padding:24px}
.write-area textarea{flex:1;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:8px;padding:16px;color:#e5e5e5;font-family:'JetBrains Mono',monospace;font-size:.9rem;line-height:1.7;resize:none;outline:none}
.write-area textarea:focus{border-color:#8844FF}
.write-stats{padding:12px 0 0;display:flex;gap:24px;font-family:'JetBrains Mono',monospace;font-size:.75rem;color:#525252}
.write-stats span{display:flex;align-items:center;gap:6px}
.write-stats .sq{width:6px;height:6px;border-radius:1px}

footer{text-align:center;padding:12px;font-size:.7rem;color:#525252;border-top:1px solid #1a1a1a}
</style></head><body>
<nav>
  <div class="mark"></div>
  <span class="title">lucidia.studio</span>
  <div class="sep"></div>
  <a href="https://lucidia.earth">Chat</a>
  <a href="https://blackroad.io">BlackRoad OS</a>
</nav>
<div class="tabs">
  <div class="tab active" data-tab="draw">Draw</div>
  <div class="tab" data-tab="write">Write</div>
</div>

<!-- DRAW -->
<div class="panel active" id="panel-draw">
  <div class="draw-toolbar">
    <div class="color-btn active" data-color="#FF2255" style="background:#FF2255" title="Pink"></div>
    <div class="color-btn" data-color="#FF6B2B" style="background:#FF6B2B" title="Orange"></div>
    <div class="color-btn" data-color="#CC00AA" style="background:#CC00AA" title="Magenta"></div>
    <div class="color-btn" data-color="#8844FF" style="background:#8844FF" title="Violet"></div>
    <div class="color-btn" data-color="#4488FF" style="background:#4488FF" title="Blue"></div>
    <div class="color-btn" data-color="#00D4FF" style="background:#00D4FF" title="Cyan"></div>
    <div class="color-btn" data-color="#000000" style="background:#000000;border:1px solid #333" title="Black"></div>
    <div class="color-btn" data-color="#e5e5e5" style="background:#e5e5e5" title="White"></div>
    <div style="width:1px;height:20px;background:#1a1a1a"></div>
    <label>Size</label>
    <input type="range" id="brushSize" min="1" max="40" value="4">
    <span id="sizeLabel" class="mono" style="font-size:.75rem;color:#525252;min-width:28px">4px</span>
    <div style="flex:1"></div>
    <button class="tool-btn" id="clearBtn">Clear</button>
    <button class="tool-btn" id="exportBtn">Export PNG</button>
  </div>
  <div class="canvas-wrap">
    <canvas id="drawCanvas" width="800" height="600"></canvas>
  </div>
</div>

<!-- WRITE -->
<div class="panel" id="panel-write">
  <div class="write-area">
    <textarea id="editor" placeholder="Start writing..."></textarea>
    <div class="write-stats">
      <span><div class="sq" style="background:#8844FF"></div> <span id="charCount">0</span> chars</span>
      <span><div class="sq" style="background:#4488FF"></div> <span id="wordCount">0</span> words</span>
      <span><div class="sq" style="background:#00D4FF"></div> <span id="lineCount">0</span> lines</span>
    </div>
  </div>
</div>

<footer>lucidia.studio -- BlackRoad OS, Inc.</footer>

<script>
// Tabs
document.querySelectorAll('.tab').forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
  };
});

// Drawing
const canvas = document.getElementById('drawCanvas');
const ctx = canvas.getContext('2d');
let drawing = false;
let color = '#FF2255';
let brushSize = 4;
let lastX = 0, lastY = 0;

ctx.fillStyle = '#0a0a0a';
ctx.fillRect(0, 0, 800, 600);
ctx.lineCap = 'round';
ctx.lineJoin = 'round';

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return [(clientX - rect.left) * scaleX, (clientY - rect.top) * scaleY];
}

function startDraw(e) {
  drawing = true;
  [lastX, lastY] = getPos(e);
}
function draw(e) {
  if (!drawing) return;
  e.preventDefault();
  const [x, y] = getPos(e);
  ctx.strokeStyle = color;
  ctx.lineWidth = brushSize;
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(x, y);
  ctx.stroke();
  [lastX, lastY] = [x, y];
}
function stopDraw() { drawing = false; }

canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDraw);
canvas.addEventListener('mouseleave', stopDraw);
canvas.addEventListener('touchstart', startDraw, { passive: false });
canvas.addEventListener('touchmove', draw, { passive: false });
canvas.addEventListener('touchend', stopDraw);

// Color picker
document.querySelectorAll('.color-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    color = btn.dataset.color;
  };
});

// Brush size
const brushSlider = document.getElementById('brushSize');
const sizeLabel = document.getElementById('sizeLabel');
brushSlider.oninput = () => {
  brushSize = parseInt(brushSlider.value);
  sizeLabel.textContent = brushSize + 'px';
};

// Clear
document.getElementById('clearBtn').onclick = () => {
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, 800, 600);
};

// Export
document.getElementById('exportBtn').onclick = () => {
  const link = document.createElement('a');
  link.download = 'lucidia-studio-' + Date.now() + '.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
};

// Text editor stats
const editor = document.getElementById('editor');
const charCount = document.getElementById('charCount');
const wordCount = document.getElementById('wordCount');
const lineCount = document.getElementById('lineCount');

editor.oninput = () => {
  const text = editor.value;
  charCount.textContent = text.length;
  wordCount.textContent = text.trim() ? text.trim().split(/\\s+/).length : 0;
  lineCount.textContent = text ? text.split('\\n').length : 0;
};
<\/script>
</body></html>`;
}
__name(html, "html");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

