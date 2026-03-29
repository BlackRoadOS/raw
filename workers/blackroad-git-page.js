// index.js
var index_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/" && url.pathname !== "") {
      try {
        const resp = await fetch(`https://blackroad-git.amundsonalexa.workers.dev${url.pathname}${url.search}`, {
          method: request.method,
          headers: request.headers,
          body: ["GET", "HEAD"].includes(request.method) ? null : request.body
        });
        if (resp.ok || resp.status < 500) return resp;
      } catch {
      }
    }
    return new Response(`<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Git \u2014 BlackRoad OS</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;color:#f5f5f5;font-family:Inter,sans-serif;padding:2rem;max-width:700px;margin:0 auto;line-height:1.618}
h1{font-size:2rem;margin:2rem 0 1rem;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
h2{font-size:1.2rem;margin:1.5rem 0 0.5rem}p{color:#999;margin:0.5rem 0}a{color:#4488FF}
pre{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:8px;padding:1rem;margin:0.75rem 0;font-family:monospace;font-size:0.85rem;color:#ccc}
.bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);margin-bottom:2rem}
table{width:100%;border-collapse:collapse;margin:1rem 0}td,th{text-align:left;padding:0.5rem;border-bottom:1px solid #1a1a1a;font-size:0.9rem}th{color:#666}
</style></head><body>
<div class="bar"></div>
<h1>BlackRoad Git</h1>
<p>Self-hosted Gitea on the Pi fleet. 273 repos across 8 orgs. GitHub is the mirror.</p>

<h2>Access</h2>
<table>
<tr><th>Method</th><th>URL</th></tr>
<tr><td>Web UI</td><td>Octavia :3100 (local network)</td></tr>
<tr><td>SSH</td><td><code>ssh git@octavia -p 3100</code></td></tr>
<tr><td>GitHub Mirror</td><td><a href="https://github.com/enterprises/blackroad-os">github.com/enterprises/blackroad-os</a></td></tr>
</table>

<h2>GitHub Organizations (34)</h2>
<p>Enterprise: <a href="https://github.com/enterprises/blackroad-os">github.com/enterprises/blackroad-os</a></p>
<p>Primary: <a href="https://github.com/BlackRoad-OS-Inc">BlackRoad-OS-Inc</a> \xB7 <a href="https://github.com/BlackRoad-OS">BlackRoad-OS</a></p>

<h2>Key Repos</h2>
<pre>gh repo list BlackRoad-OS-Inc --limit 10</pre>
<p><a href="https://github.com/BlackRoad-OS-Inc/operator">operator</a> \u2014 Complete AI context (16 docs)</p>
<p><a href="https://github.com/blackboxprogramming/road-math">road-math</a> \u2014 Amundson Framework (1,708 tests)</p>
<p><a href="https://github.com/BlackRoad-Hardware/hardware-specs">hardware-specs</a> \u2014 Fleet inventory</p>

<p style="margin-top:2rem;color:#444;font-size:0.8rem">BlackRoad OS, Inc. \xB7 <a href="https://blackroad.io">blackroad.io</a></p>
</body></html>`, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

