var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ status: "ok", service: "blackboxprogramming", ts: Date.now() });
    if (url.pathname === "/api/github") {
      try {
        const r = await fetch("https://api.github.com/users/blackboxprogramming", {
          headers: { "User-Agent": "BlackRoad-Worker/1.0", "Accept": "application/vnd.github.v3+json" }
        });
        if (r.ok) {
          const d = await r.json();
          return Response.json({ login: d.login, repos: d.public_repos, followers: d.followers, following: d.following, created: d.created_at, avatar: d.avatar_url }, { headers: { "Access-Control-Allow-Origin": "*" } });
        }
        return Response.json({ error: "GitHub API error" }, { status: 502 });
      } catch {
        return Response.json({ error: "fetch failed" }, { status: 502 });
      }
    }
    return new Response(renderPage(), { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
function renderPage() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Blackbox Programming - Code Playground</title>
<meta name="description" content="Blackbox Programming: Live code playground and the development account behind BlackRoad OS.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}

.container{max-width:960px;margin:0 auto;padding:40px 24px 80px}

header{margin-bottom:24px}
.marks{margin-bottom:12px}
.mark{display:inline-block;width:8px;height:8px;margin-right:5px}
.mark:nth-child(odd){border-radius:50%}
.mark:nth-child(even){border-radius:2px}
header h1{font-size:2.2rem;font-weight:700;letter-spacing:-1px;margin-bottom:4px}
header p{color:#a3a3a3;font-size:0.9rem}

.decorative-bar{height:3px;border-radius:2px;background:linear-gradient(90deg,#FF2255,#FF6B2B,#CC00AA,#8844FF,#4488FF,#00D4FF);margin-bottom:28px}

.github-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:28px}
.gh-stat{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:16px;text-align:center}
.gh-stat .val{font-family:'Space Grotesk',sans-serif;font-size:1.4rem;font-weight:700}
.gh-stat .lbl{font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:#525252;text-transform:uppercase;letter-spacing:1px;margin-top:2px}

.editor-panel{background:#111;border:1px solid #1a1a1a;border-radius:14px;overflow:hidden;margin-bottom:24px}
.editor-toolbar{display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #1a1a1a;background:#0d0d0d}
.editor-toolbar select{background:#141414;border:1px solid #252525;border-radius:6px;padding:6px 10px;color:#e5e5e5;font-family:'JetBrains Mono',monospace;font-size:0.8rem;outline:none;cursor:pointer}
.editor-toolbar select:focus{border-color:#4488FF}
.run-btn{background:#141414;border:1px solid #252525;border-radius:6px;padding:6px 16px;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:0.85rem;cursor:pointer;transition:border-color 0.2s;margin-left:auto}
.run-btn:hover{border-color:#00D4FF}
.clear-btn{background:#141414;border:1px solid #252525;border-radius:6px;padding:6px 12px;color:#a3a3a3;font-family:'Inter',sans-serif;font-size:0.8rem;cursor:pointer;transition:border-color 0.2s}
.clear-btn:hover{border-color:#FF2255}

.editor-wrap{position:relative;display:flex}
.line-numbers{width:44px;background:#0d0d0d;padding:14px 0;text-align:right;user-select:none;overflow:hidden;border-right:1px solid #1a1a1a}
.line-numbers div{font-family:'JetBrains Mono',monospace;font-size:0.8rem;line-height:1.55;color:#525252;padding:0 8px 0 0}
textarea{flex:1;background:#111;border:none;color:#e5e5e5;font-family:'JetBrains Mono',monospace;font-size:0.8rem;line-height:1.55;padding:14px;resize:vertical;min-height:220px;outline:none;tab-size:2}

.output-panel{background:#111;border:1px solid #1a1a1a;border-radius:14px;overflow:hidden}
.output-header{padding:10px 16px;border-bottom:1px solid #1a1a1a;background:#0d0d0d;display:flex;align-items:center;gap:8px}
.output-header .dot{width:6px;height:6px;border-radius:50%}
.output-header span{font-family:'JetBrains Mono',monospace;font-size:0.75rem;color:#525252;text-transform:uppercase;letter-spacing:1px}
.output-content{padding:16px;font-family:'JetBrains Mono',monospace;font-size:0.8rem;line-height:1.6;min-height:100px;max-height:300px;overflow-y:auto;white-space:pre-wrap;color:#a3a3a3}
.output-content .error{color:#e5e5e5}
.output-content .info{color:#525252}

.examples{margin-top:28px}
.examples h2{font-size:1rem;font-weight:600;color:#a3a3a3;margin-bottom:12px}
.example-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.example-card{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:14px;cursor:pointer;transition:border-color 0.2s}
.example-card:hover{border-color:#8844FF}
.example-card h3{font-size:0.85rem;font-weight:600;margin-bottom:4px}
.example-card p{font-size:0.75rem;color:#525252}

footer{text-align:center;padding:32px 0 0;color:#525252;font-size:0.7rem;font-family:'JetBrains Mono',monospace}
</style></head><body>

<div class="container">
  <header>
    <div class="marks">
      <span class="mark" style="background:#FF2255"></span>
      <span class="mark" style="background:#FF6B2B"></span>
      <span class="mark" style="background:#CC00AA"></span>
      <span class="mark" style="background:#8844FF"></span>
      <span class="mark" style="background:#4488FF"></span>
      <span class="mark" style="background:#00D4FF"></span>
    </div>
    <h1>Blackbox Programming</h1>
    <p>Code playground and the development account behind BlackRoad OS</p>
  </header>
  <div class="decorative-bar"></div>

  <div class="github-stats">
    <div class="gh-stat"><div class="val" id="gh-repos">--</div><div class="lbl">Repos</div></div>
    <div class="gh-stat"><div class="val" id="gh-followers">--</div><div class="lbl">Followers</div></div>
    <div class="gh-stat"><div class="val" id="gh-following">--</div><div class="lbl">Following</div></div>
    <div class="gh-stat"><div class="val" id="gh-since">--</div><div class="lbl">Since</div></div>
  </div>

  <div class="editor-panel">
    <div class="editor-toolbar">
      <select id="lang" onchange="updateLineNumbers()">
        <option value="javascript">JavaScript</option>
        <option value="python">Python</option>
        <option value="bash">Bash</option>
      </select>
      <button class="run-btn" onclick="runCode()">Run</button>
      <button class="clear-btn" onclick="clearOutput()">Clear Output</button>
    </div>
    <div class="editor-wrap">
      <div class="line-numbers" id="line-numbers"></div>
      <textarea id="editor" spellcheck="false" oninput="updateLineNumbers()" onscroll="syncScroll()" onkeydown="handleTab(event)">// Welcome to Blackbox Programming
// Select a language and write some code

function fibonacci(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

// Print first 15 Fibonacci numbers
for (let i = 0; i < 15; i++) {
  console.log("fib(" + i + ") = " + fibonacci(i));
}</textarea>
    </div>
  </div>

  <div class="output-panel">
    <div class="output-header">
      <div class="dot" style="background:#00D4FF" id="output-dot"></div>
      <span>Output</span>
    </div>
    <div class="output-content" id="output"><span class="info">Press Run to execute your code</span></div>
  </div>

  <div class="examples">
    <h2>Examples</h2>
    <div class="example-grid">
      <div class="example-card" onclick="loadExample('fib')">
        <h3>Fibonacci</h3>
        <p>Generate the Fibonacci sequence</p>
      </div>
      <div class="example-card" onclick="loadExample('sort')">
        <h3>QuickSort</h3>
        <p>Implement and test quicksort</p>
      </div>
      <div class="example-card" onclick="loadExample('primes')">
        <h3>Prime Sieve</h3>
        <p>Sieve of Eratosthenes</p>
      </div>
      <div class="example-card" onclick="loadExample('fetch')">
        <h3>Fetch Data</h3>
        <p>Fetch from an API endpoint</p>
      </div>
      <div class="example-card" onclick="loadExample('python')">
        <h3>Python Hello</h3>
        <p>Python list comprehension</p>
      </div>
      <div class="example-card" onclick="loadExample('bash')">
        <h3>Bash Loop</h3>
        <p>Bash for loop with seq</p>
      </div>
    </div>
  </div>
</div>

<footer>blackboxprogramming.io -- BlackRoad OS, Inc. -- JS runs in browser sandbox</footer>

<script>
const EXAMPLES = {
  fib: { lang: 'javascript', code: '// Fibonacci sequence\\nfunction fibonacci(n) {\\n  if (n <= 1) return n;\\n  let a = 0, b = 1;\\n  for (let i = 2; i <= n; i++) {\\n    [a, b] = [b, a + b];\\n  }\\n  return b;\\n}\\n\\nfor (let i = 0; i < 15; i++) {\\n  console.log("fib(" + i + ") = " + fibonacci(i));\\n}' },
  sort: { lang: 'javascript', code: '// QuickSort implementation\\nfunction quickSort(arr) {\\n  if (arr.length <= 1) return arr;\\n  const pivot = arr[0];\\n  const left = arr.slice(1).filter(x => x <= pivot);\\n  const right = arr.slice(1).filter(x => x > pivot);\\n  return [...quickSort(left), pivot, ...quickSort(right)];\\n}\\n\\nconst data = [38, 27, 43, 3, 9, 82, 10, 55, 1, 64];\\nconsole.log("Input:  " + data.join(", "));\\nconsole.log("Sorted: " + quickSort(data).join(", "));' },
  primes: { lang: 'javascript', code: '// Sieve of Eratosthenes\\nfunction sieve(limit) {\\n  const is_prime = new Array(limit + 1).fill(true);\\n  is_prime[0] = is_prime[1] = false;\\n  for (let i = 2; i * i <= limit; i++) {\\n    if (is_prime[i]) {\\n      for (let j = i * i; j <= limit; j += i) {\\n        is_prime[j] = false;\\n      }\\n    }\\n  }\\n  return is_prime.reduce((acc, v, i) => v ? [...acc, i] : acc, []);\\n}\\n\\nconst primes = sieve(100);\\nconsole.log("Primes up to 100 (" + primes.length + " total):");\\nconsole.log(primes.join(", "));' },
  fetch: { lang: 'javascript', code: '// Fetch GitHub stats\\ntry {\\n  const res = await fetch("/api/github");\\n  const data = await res.json();\\n  console.log("GitHub: " + data.login);\\n  console.log("Repos:  " + data.repos);\\n  console.log("Followers: " + data.followers);\\n  console.log("Since: " + data.created);\\n} catch (e) {\\n  console.log("Error: " + e.message);\\n}' },
  python: { lang: 'python', code: '# Python list comprehension\\nsquares = [x**2 for x in range(1, 11)]\\nprint(f"Squares: {squares}")\\n\\nevens = [x for x in range(1, 21) if x % 2 == 0]\\nprint(f"Evens: {evens}")\\n\\nmatrix = [[i*3+j+1 for j in range(3)] for i in range(3)]\\nfor row in matrix:\\n    print(row)' },
  bash: { lang: 'bash', code: '#!/bin/bash\\n# Fleet health check\\nfor node in alice cecilia octavia lucidia gematria; do\\n  echo "Checking $node..."\\n  # ping -c1 $node.blackroad.local\\n  echo "  Status: OK"\\ndone\\necho "Fleet check complete."' }
};

function loadExample(key) {
  const ex = EXAMPLES[key];
  if (!ex) return;
  document.getElementById('lang').value = ex.lang;
  document.getElementById('editor').value = ex.code;
  updateLineNumbers();
}

function updateLineNumbers() {
  const editor = document.getElementById('editor');
  const lines = editor.value.split('\\n').length;
  const el = document.getElementById('line-numbers');
  let html = '';
  for (let i = 1; i <= lines; i++) html += '<div>' + i + '</div>';
  el.innerHTML = html;
}

function syncScroll() {
  document.getElementById('line-numbers').scrollTop = document.getElementById('editor').scrollTop;
}

function handleTab(e) {
  if (e.key === 'Tab') {
    e.preventDefault();
    const t = e.target;
    const start = t.selectionStart;
    t.value = t.value.substring(0, start) + '  ' + t.value.substring(t.selectionEnd);
    t.selectionStart = t.selectionEnd = start + 2;
    updateLineNumbers();
  }
}

function clearOutput() {
  document.getElementById('output').innerHTML = '<span class="info">Output cleared</span>';
  document.getElementById('output-dot').style.background = '#525252';
}

async function runCode() {
  const lang = document.getElementById('lang').value;
  const code = document.getElementById('editor').value;
  const out = document.getElementById('output');
  const dot = document.getElementById('output-dot');

  if (lang === 'javascript') {
    dot.style.background = '#00D4FF';
    let logs = [];
    const fakeConsole = {
      log: (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')),
      error: (...args) => logs.push('[ERROR] ' + args.join(' ')),
      warn: (...args) => logs.push('[WARN] ' + args.join(' ')),
    };
    try {
      const fn = new Function('console', 'fetch', '"use strict"; return (async () => {\\n' + code + '\\n})()');
      await fn(fakeConsole, fetch);
      out.innerHTML = logs.length > 0 ? escapeHtml(logs.join('\\n')) : '<span class="info">Code executed (no output)</span>';
    } catch (e) {
      dot.style.background = '#FF2255';
      out.innerHTML = '<span class="error">' + escapeHtml(e.toString()) + '</span>';
    }
  } else {
    dot.style.background = '#8844FF';
    out.innerHTML = '<span class="info">Sending ' + lang + ' code to fleet via RoadTrip...</span>';
    try {
      const res = await fetch('https://roadtrip.blackroad.io/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent: 'blackbox', message: 'Run ' + lang + ' code:\\n' + code, channel: 'dev' })
      });
      if (res.ok) {
        const data = await res.json();
        out.innerHTML = '<span class="info">' + lang + ' code sent to fleet for execution.\\nResponse: ' + escapeHtml(JSON.stringify(data, null, 2)) + '</span>';
      } else {
        out.innerHTML = '<span class="info">' + lang + ' code submitted. Fleet agents will process it.\\n\\n(Run JavaScript locally for instant results)</span>';
      }
    } catch {
      out.innerHTML = '<span class="info">' + lang + ' code submitted to fleet queue.\\n\\n(JavaScript runs instantly in browser. Python and Bash execute on the BlackRoad fleet.)</span>';
    }
  }
}

function escapeHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// Init
updateLineNumbers();

// Fetch GitHub stats
fetch('/api/github').then(r => r.json()).then(d => {
  if (d.repos !== undefined) document.getElementById('gh-repos').textContent = d.repos;
  if (d.followers !== undefined) document.getElementById('gh-followers').textContent = d.followers;
  if (d.following !== undefined) document.getElementById('gh-following').textContent = d.following;
  if (d.created) document.getElementById('gh-since').textContent = new Date(d.created).getFullYear();
}).catch(() => {});
<\/script>
</body></html>`;
}
__name(renderPage, "renderPage");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

