// index.js
var tmp_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });
    }
    if (url.pathname === "/health" || url.pathname === "/_health") {
      return Response.json({ status: "ok", worker: "blackroad-birthday-march27", version: "1.0.0" });
    }
    return new Response(`<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Happy Birthday! \u2014 BlackRoad OS</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#f5f5f5;font-family:'Inter',sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center}
.c{max-width:480px;padding:2rem;text-align:center}
.bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);border-radius:2px;margin:0 auto 2rem;width:60px}
h1{font-family:'Space Grotesk',sans-serif;font-size:2rem;margin-bottom:.75rem;letter-spacing:-.02em}
.badge{display:inline-block;background:#CC00AA22;color:#CC00AA;border:1px solid #CC00AA44;border-radius:4px;padding:3px 10px;font-family:'JetBrains Mono',monospace;font-size:.7rem;margin-bottom:1rem}
p{color:#737373;font-size:.9rem;line-height:1.6;margin-bottom:1.5rem}
.links{display:flex;gap:.75rem;justify-content:center;flex-wrap:wrap}
.links a{color:#FF6B2B;text-decoration:none;font-family:'JetBrains Mono',monospace;font-size:.75rem;padding:6px 14px;border:1px solid #262626;border-radius:6px}
.meta{font-family:'JetBrains Mono',monospace;font-size:.6rem;color:#333;margin-top:2rem;line-height:1.8}

</style></head><body>
<div class="c">
<div class="bar"></div>
<div class="badge">blackroad-birthday-march27</div>
<h1>Happy Birthday!</h1>
<p>March 27 \u2014 Alexa's birthday app</p>
<div class='links'><a href="https://blackroad.io">\u2192 blackroad.io</a><a href="https://app.blackroad.io">Try Free</a></div>
<div class="meta">blackroad.io \xB7 v1.0.0</div>
</div></body></html>`, { headers: { "Content-Type": "text/html;charset=UTF-8", "X-BR-Worker": "blackroad-birthday-march27", "Access-Control-Allow-Origin": "*" } });
  }
};
export {
  tmp_default as default
};
//# sourceMappingURL=index.js.map

