// index.js
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (url.pathname === "/api/status") {
      const checks = await Promise.allSettled([
        fetch("https://agents-api.blackroad.workers.dev/health", { signal: AbortSignal.timeout(3e3) }),
        fetch("https://tools-api.blackroad.workers.dev/health", { signal: AbortSignal.timeout(3e3) }),
        fetch("https://command-center.blackroad.workers.dev/health", { signal: AbortSignal.timeout(3e3) })
      ]);
      const services = ["agents-api", "tools-api", "command-center"].map((name, i) => ({
        name,
        status: checks[i].status === "fulfilled" && checks[i].value?.ok ? "operational" : "offline"
      }));
      return new Response(JSON.stringify({
        services,
        agents: { named: 6, fleet: 3e4 },
        workers: { count: 75, deployed: services.filter((s) => s.status === "operational").length },
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }), { headers: { "Content-Type": "application/json", ...CORS } });
    }
    return new Response(await fetch("https://console.blackroad.io").then((r) => r.text()).catch(() => "<h1>Console</h1>"), {
      headers: { "Content-Type": "text/html", ...CORS }
    });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

