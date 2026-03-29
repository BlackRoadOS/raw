var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var VERSION = "2.0.0";
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
var APPS = {
  code: { name: "RoadCode", url: "https://roadcode.blackroad.io", desc: "Build, deploy, manage code", icon: "/", keywords: ["code", "build", "repo", "git", "deploy", "pr", "commit", "project"] },
  chat: { name: "RoundTrip", url: "https://roundtrip.blackroad.io", desc: "Talk to AI agents", icon: ">", keywords: ["chat", "talk", "ask", "agent", "discuss", "message", "ai"] },
  search: { name: "RoadSearch", url: "https://search.blackroad.io", desc: "Search everything", icon: "?", keywords: ["search", "find", "look", "query", "where"] },
  run: { name: "ByPass", url: "https://bypass.blackroad.io", desc: "Run code instantly", icon: "!", keywords: ["run", "execute", "test", "sandbox", "playground", "code"] },
  deploy: { name: "Express", url: "https://express.blackroad.io", desc: "One-click deploy", icon: "^", keywords: ["deploy", "ship", "push", "release", "launch"] },
  events: { name: "Signal", url: "https://signal.blackroad.io", desc: "Real-time events", icon: "~", keywords: ["event", "notify", "alert", "webhook", "stream"] },
  gateway: { name: "Junction", url: "https://junction.blackroad.io", desc: "API gateway", icon: "+", keywords: ["api", "gateway", "route", "proxy", "service"] },
  flags: { name: "Detour", url: "https://detour.blackroad.io", desc: "Feature flags", icon: "#", keywords: ["flag", "feature", "toggle", "experiment", "ab"] },
  onboard: { name: "Ramp", url: "https://ramp.blackroad.io", desc: "Get started", icon: "-", keywords: ["start", "setup", "onboard", "new", "begin", "account", "signup"] },
  pay: { name: "RoadPay", url: "https://pay.blackroad.io", desc: "Billing & payments", icon: "$", keywords: ["pay", "bill", "subscribe", "price", "plan", "stripe"] },
  hq: { name: "HQ", url: "https://hq.blackroad.io", desc: "Pixel headquarters", icon: "@", keywords: ["hq", "office", "headquarters", "building"] },
  auth: { name: "Auth", url: "https://auth.blackroad.io", desc: "Login & accounts", icon: "*", keywords: ["login", "auth", "account", "password", "signup", "profile"] },
  home: { name: "BlackRoad", url: "https://blackroad.io", desc: "Home", icon: "=", keywords: ["home", "main", "about", "blackroad"] },
  social: { name: "BackRoad", url: "https://social.blackroad.io", desc: "Social platform", icon: "&", keywords: ["social", "post", "feed", "group", "follow", "friend"] },
  studio: { name: "Studio AI", url: "https://studio.blackroad.io", desc: "Content generation", icon: "%", keywords: ["image", "generate", "ai", "art", "tts", "voice", "video", "create"] },
  analytics: { name: "Analytics", url: "https://analytics.blackroad.io", desc: "Traffic analytics", icon: ".", keywords: ["analytics", "metrics", "traffic", "pageview", "stats"] },
  status: { name: "Status", url: "https://status.blackroad.io", desc: "Uptime monitoring", icon: "|", keywords: ["status", "uptime", "health", "monitor", "down"] },
  wiki: { name: "Wiki", url: "https://wiki.blackroad.io", desc: "Knowledge base", icon: ":", keywords: ["wiki", "knowledge", "docs", "documentation", "page"] },
  video: { name: "RoadTV", url: "https://roadtv.blackroad.io", desc: "Video platform", icon: ";", keywords: ["video", "watch", "stream", "tv", "upload"] },
  products: { name: "Products", url: "https://products.blackroad.io", desc: "App catalog", icon: ",", keywords: ["products", "apps", "catalog", "store", "browse"] },
  memory: { name: "Memory", url: "https://memory.blackroad.io", desc: "Memory system", icon: "_", keywords: ["memory", "remember", "journal", "codex", "knowledge"] }
};
function routeByIntent(text) {
  const lower = text.toLowerCase();
  let best = null, bestScore = 0;
  for (const [id, app] of Object.entries(APPS)) {
    const score = app.keywords.reduce((s, kw) => s + (lower.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) {
      best = { id, ...app };
      bestScore = score;
    }
  }
  return { app: best || { id: "home", ...APPS.home }, score: bestScore, method: "keyword" };
}
__name(routeByIntent, "routeByIntent");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const db = env?.DB;
    if (path === "/api/health") return json({ status: "alive", service: "crossroads", version: VERSION, apps: Object.keys(APPS).length });
    if (path === "/api/route" && request.method === "POST") {
      const body = await request.json();
      const query = body.query || body.message || "";
      if (!query) return json({ error: "query required" }, 400);
      const result = routeByIntent(query);
      if (db) {
        try {
          await db.prepare("CREATE TABLE IF NOT EXISTS routes (id TEXT PRIMARY KEY, query TEXT, routed_to TEXT, method TEXT, timestamp TEXT DEFAULT (datetime('now')))").run();
          await db.prepare("INSERT INTO routes (id, query, routed_to, method) VALUES (?, ?, ?, ?)").bind(crypto.randomUUID().slice(0, 8), query.slice(0, 200), result.app.id, result.method).run();
        } catch {
        }
      }
      return json({ query, routed_to: result.app, score: result.score, method: result.method });
    }
    if (path === "/api/route" && request.method === "GET") {
      const q = url.searchParams.get("q") || "";
      if (!q) return json({ error: "q param required" }, 400);
      const result = routeByIntent(q);
      return json({ query: q, routed_to: result.app, score: result.score });
    }
    if (path === "/api/route/ai" && request.method === "POST") {
      const body = await request.json();
      const query = body.query || "";
      if (!query) return json({ error: "query required" }, 400);
      if (env?.AI) {
        try {
          const appList = Object.entries(APPS).map(([id, a]) => `${id}: ${a.name} \u2014 ${a.desc}`).join("\n");
          const result2 = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
            messages: [
              { role: "system", content: `You are a router. Given a user query, respond with ONLY the app ID (one word) that best matches. Available apps:
${appList}` },
              { role: "user", content: query }
            ],
            max_tokens: 10
          });
          const aiChoice = (result2.response || "").trim().toLowerCase().replace(/[^a-z]/g, "");
          if (APPS[aiChoice]) {
            return json({ query, routed_to: { id: aiChoice, ...APPS[aiChoice] }, method: "ai" });
          }
        } catch {
        }
      }
      const result = routeByIntent(query);
      return json({ query, routed_to: result.app, score: result.score, method: "keyword-fallback" });
    }
    if (path === "/api/apps") return json(Object.entries(APPS).map(([id, a]) => ({ id, ...a })));
    if (path === "/api/status") {
      const checks = await Promise.allSettled(
        Object.entries(APPS).map(async ([id, app]) => {
          try {
            const start = Date.now();
            const r = await fetch(app.url + "/api/health", { signal: AbortSignal.timeout(5e3) });
            return { id, name: app.name, status: r.ok ? "up" : "down", response_ms: Date.now() - start };
          } catch {
            return { id, name: app.name, status: "down" };
          }
        })
      );
      return json({ apps: checks.map((c) => c.value || { status: "error" }) });
    }
    if (path === "/api/analytics") {
      if (!db) return json({ routes: [] });
      try {
        await db.prepare("CREATE TABLE IF NOT EXISTS routes (id TEXT PRIMARY KEY, query TEXT, routed_to TEXT, method TEXT, timestamp TEXT DEFAULT (datetime('now')))").run();
        const top = await db.prepare("SELECT routed_to, COUNT(*) as count FROM routes GROUP BY routed_to ORDER BY count DESC LIMIT 20").all();
        const recent = await db.prepare("SELECT * FROM routes ORDER BY timestamp DESC LIMIT 20").all();
        const total = await db.prepare("SELECT COUNT(*) as n FROM routes").first();
        return json({ total_routes: total?.n || 0, top_destinations: top.results || [], recent: recent.results || [] });
      } catch (e) {
        return json({ error: e.message });
      }
    }
    if (path === "/api/quick") {
      const hour = (/* @__PURE__ */ new Date()).getHours();
      let suggested = ["chat", "search", "code"];
      if (hour < 9) suggested = ["status", "chat", "analytics"];
      else if (hour < 12) suggested = ["code", "deploy", "chat"];
      else if (hour < 17) suggested = ["code", "run", "search"];
      else suggested = ["social", "chat", "video"];
      return json({ suggestions: suggested.map((id) => ({ id, ...APPS[id] })), time: (/* @__PURE__ */ new Date()).toISOString() });
    }
    return json({ service: "CrossRoads \u2014 Decision Engine", version: VERSION, apps: Object.keys(APPS).length, endpoints: {
      "POST /api/route": "Route by intent {query}",
      "POST /api/route/ai": "AI-powered routing",
      "GET /api/route?q=": "Route by query",
      "GET /api/apps": "List all apps",
      "GET /api/status": "Health check all",
      "GET /api/analytics": "Usage stats",
      "GET /api/quick": "Quick action suggestions"
    } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

