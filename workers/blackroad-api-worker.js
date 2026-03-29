var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS }
  });
}
__name(json, "json");
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (path === "/" || path === "/health") {
      return json({
        service: "BlackRoad OS API",
        status: "ok",
        version: "2.0.0",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        endpoints: {
          "GET /health": "This endpoint",
          "GET /v1/agents": "List fleet agents",
          "GET /v1/status": "Fleet status",
          "GET /v1/products": "Product catalog",
          "GET /docs": "API documentation"
        },
        fleet: { nodes: 7, hailo_tops: 52, domains: 20, agents: 17 }
      });
    }
    if (path === "/v1/agents" || path === "/agents") {
      return json({
        agents: [
          { name: "Alice", role: "Gateway & Infrastructure", node: "pi5", status: "online" },
          { name: "Cecilia", role: "AI & Machine Learning", node: "pi5+hailo8", status: "online" },
          { name: "Octavia", role: "DevOps & Containers", node: "pi5+hailo8", status: "online" },
          { name: "Aria", role: "Monitoring & Analytics", node: "pi5", status: "online" },
          { name: "Lucidia", role: "Web & Applications", node: "pi5", status: "online" },
          { name: "Gematria", role: "Edge & TLS Gateway", node: "droplet", status: "online" },
          { name: "Anastasia", role: "Edge Relay", node: "droplet", status: "online" }
        ],
        total: 17,
        fleet_tops: 52
      });
    }
    if (path === "/v1/status") {
      return json({
        fleet: "operational",
        nodes: { online: 7, total: 7 },
        compute: { hailo8_chips: 2, total_tops: 52 },
        storage: { nvme_tb: 2, sd_gb: 650, usb_tb: 1 },
        services: { git: "gitea", dns: "powerdns", vpn: "wireguard", tls: "caddy", db: "postgresql", cache: "redis" },
        cost: "$38/month",
        uptime: "operational since 2025-11-17"
      });
    }
    if (path === "/v1/products") {
      return json({
        products: [
          { name: "RoadChat", url: "chat.blackroad.io", status: "live" },
          { name: "RoadSearch", url: "search.blackroad.io", status: "live" },
          { name: "RoadPay", url: "pay.blackroad.io", status: "live" },
          { name: "RoadWork", url: "tutor.blackroad.io", status: "live" },
          { name: "RoundTrip", url: "roundtrip.blackroad.io", status: "live" },
          { name: "Auth", url: "auth.blackroad.io", status: "live" },
          { name: "Pixel HQ", url: "hq.blackroad.io", status: "live" }
        ]
      });
    }
    if (path === "/docs") {
      return json({
        openapi: "3.0.0",
        info: { title: "BlackRoad OS API", version: "2.0.0", description: "Sovereign AI operating system API" },
        paths: {
          "/health": { get: { summary: "Health check" } },
          "/v1/agents": { get: { summary: "List fleet agents" } },
          "/v1/status": { get: { summary: "Fleet status" } },
          "/v1/products": { get: { summary: "Product catalog" } }
        }
      });
    }
    return json({ error: "Not found", available: ["/health", "/v1/agents", "/v1/status", "/v1/products", "/docs"] }, 404);
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

