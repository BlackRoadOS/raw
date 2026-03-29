// index.js
var index_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/pixel-art/")) {
      const upstream = `https://images.blackroad.io${url.pathname}`;
      const resp = await fetch(upstream);
      return new Response(resp.body, {
        status: resp.status,
        headers: {
          ...Object.fromEntries(resp.headers),
          "Cache-Control": "public, max-age=86400",
          "X-BlackRoad-CDN": "edge"
        }
      });
    }
    return new Response(`<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>CDN \u2014 BlackRoad OS</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;color:#f5f5f5;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center}
h1{font-size:2rem;margin-bottom:1rem;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
p{color:#666;margin:0.5rem 0;max-width:500px}a{color:#4488FF}
.bar{position:fixed;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF)}
</style></head><body>
<div class="bar"></div>
<div>
<h1>BlackRoad CDN</h1>
<p>Edge content delivery for BlackRoad OS. Assets served from <a href="https://images.blackroad.io">images.blackroad.io</a> with edge caching.</p>
<p style="margin-top:2rem"><a href="https://images.blackroad.io">Browse Assets</a> \xB7 <a href="https://blackroad.io">Home</a> \xB7 <a href="https://api.blackroad.io">API</a></p>
</div></body></html>`, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

