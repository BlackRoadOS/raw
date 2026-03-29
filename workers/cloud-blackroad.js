// src/index.js
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/robots.txt")
      return new Response("User-agent: *\nAllow: /\nSitemap: https://cloud.blackroad.io/sitemap.xml", { headers: { "Content-Type": "text/plain" } });
    if (url.pathname === "/sitemap.xml") {
      const d = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      return new Response(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://cloud.blackroad.io/</loc><lastmod>${d}</lastmod><priority>1.0</priority></url></urlset>`, { headers: { "Content-Type": "application/xml" } });
    }
    if (url.pathname === "/api/fleet") {
      try {
        const res = await fetch(env.FLEET_API + "/fleet");
        const data = await res.json();
        return new Response(JSON.stringify(data), {
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
        });
      } catch {
        return new Response(JSON.stringify({ error: "fleet unreachable" }), {
          status: 503,
          headers: { "Content-Type": "application/json" }
        });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

