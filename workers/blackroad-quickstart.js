// index.js
var index_default = {
  async fetch(request) {
    return new Response(`<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Get Started \u2014 BlackRoad OS</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;color:#f5f5f5;font-family:Inter,-apple-system,sans-serif;padding:2rem;max-width:800px;margin:0 auto;line-height:1.618}
h1{font-family:'Space Grotesk',sans-serif;font-size:2.5rem;margin:2rem 0 1rem;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
h2{font-size:1.4rem;margin:2rem 0 0.5rem;color:#f5f5f5}p{color:#999;margin:0.5rem 0}
pre{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:8px;padding:1rem;margin:1rem 0;overflow-x:auto;font-family:'JetBrains Mono',monospace;font-size:0.85rem;color:#ccc}
a{color:#4488FF;text-decoration:none}a:hover{text-decoration:underline}
.step{background:#0a0a0a;border:1px solid #1a1a1a;border-radius:12px;padding:1.5rem;margin:1.5rem 0}
.step-num{display:inline-block;width:32px;height:32px;border-radius:50%;background:#FF2255;color:#000;text-align:center;line-height:32px;font-weight:700;margin-right:0.75rem}
.bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);margin-bottom:2rem;border-radius:2px}
</style></head><body>
<div class="bar"></div>
<h1>Get Started with BlackRoad OS</h1>
<p>Sovereign AI on your own hardware. $38/month. 52 TOPS. Zero cloud lock-in.</p>

<div class="step"><span class="step-num">1</span><strong>Try the live products</strong>
<p>No account needed. Just click:</p>
<p><a href="https://search.blackroad.io">Search</a> \xB7 <a href="https://chat.blackroad.io">Chat</a> \xB7 <a href="https://roundtrip.blackroad.io">RoundTrip</a> \xB7 <a href="https://hq.blackroad.io">Pixel HQ</a></p></div>

<div class="step"><span class="step-num">2</span><strong>Create an account</strong>
<p>Free tier, no credit card: <a href="https://auth.blackroad.io">auth.blackroad.io</a></p>
<pre>curl -X POST https://auth.blackroad.io/api/signup \\
  -H "Content-Type: application/json" \\
  -d '{"email":"you@example.com","password":"yourpass"}'</pre></div>

<div class="step"><span class="step-num">3</span><strong>Explore the API</strong>
<p>Every service has a REST API: <a href="https://api.blackroad.io">api.blackroad.io</a></p>
<pre>curl https://api.blackroad.io/v1/agents
curl https://api.blackroad.io/v1/status
curl https://search.blackroad.io/api/search?q=sovereign+computing
curl https://pay.blackroad.io/plans</pre></div>

<div class="step"><span class="step-num">4</span><strong>Build your own cluster</strong>
<p>Hardware: Raspberry Pi 5 + Hailo-8 AI accelerator</p>
<pre># Flash Pi OS (64-bit Bookworm)
# Enable PCIe Gen3 in raspi-config
sudo apt install hailo-all
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh
ollama pull llama3.2:3b</pre>
<p>Full specs: <a href="https://github.com/BlackRoad-Hardware/hardware-specs">hardware-specs repo</a></p></div>

<div class="step"><span class="step-num">5</span><strong>Read the operator docs</strong>
<p>Everything an AI (or human) needs: <a href="https://github.com/BlackRoad-OS-Inc/operator">operator repo</a></p>
<p>16 documents: company, architecture, products, agents, brand, math, enterprise, domains, roadmap, IP, KPIs, comparisons, Hailo-8, SEO.</p></div>

<p style="margin-top:3rem;color:#444;font-size:0.8rem">BlackRoad OS, Inc. \xB7 Delaware C-Corp \xB7 Founded Nov 17, 2025 \xB7 <a href="https://blackroad.io">blackroad.io</a></p>
</body></html>`, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

