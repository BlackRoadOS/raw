var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var VERSION = "2.1.0";
var PAGES_MAP = {
  "blackroad.io": "blackroad-io",
  "blackroad.company": "blackroad-company",
  "blackroad.me": "blackroad-me",
  "blackroad.network": "blackroad-network",
  "blackroad.systems": "blackroad-systems",
  "blackroadai.com": "blackroadai-com",
  "blackroadinc.us": "blackroadinc-us",
  "blackroadqi.com": "blackroadqi-com",
  "blackroadquantum.com": "blackroadquantum-com",
  "blackroadquantum.info": "blackroadquantum-info",
  "blackroadquantum.net": "blackroadquantum-net",
  "blackroadquantum.shop": "blackroadquantum-shop",
  "blackroadquantum.store": "blackroadquantum-store",
  "lucidia.earth": "lucidia-earth",
  "lucidia.studio": "lucidia-studio",
  "lucidiaqi.com": "lucidiaqi-com",
  "roadchain.io": "roadchain-io",
  "roadcoin.io": "roadcoin-io",
  "blackboxprogramming.io": "blackboxprogramming-io"
};
var APP_MAP = {
  "tutor": "blackroad-tutor",
  "game": "blackroad-game",
  "video": "blackroad-video",
  "canvas": "blackroad-canvas",
  "music": "blackroad-music",
  "wiki": "blackroad-wiki",
  "social": "blackroad-social",
  "pricing": "blackroad-pricing",
  "radio": "blackroad-radio",
  "roadwork": "blackroad-roadwork",
  "roadpay": "blackroad-roadpay",
  "translate": "blackroad-translate",
  "roadcode": "blackroad-roadcode",
  "world": "blackroad-world",
  "sim": "blackroad-sim",
  "writing": "blackroad-writing",
  "roadtv": "blackroad-roadtv",
  "showcase": "blackroad-showcase",
  "research": "blackroad-research",
  "stats": "blackroad-stats",
  "agents": "blackroad-agents",
  "live": "blackroad-live",
  "tube": "blackroad-tube",
  "mind": "blackroad-mind",
  "compass": "blackroad-compass",
  "highway": "blackroad-highway",
  "express": "blackroad-express",
  "garage": "blackroad-garage",
  "beacon": "blackroad-beacon",
  "mile": "blackroad-mile"
};
var API_ROUTES = /* @__PURE__ */ new Map([
  ["api.blackroad.io", { target: "blackroad-api" }],
  ["auth.blackroad.io", { target: "blackroad-auth" }],
  ["pay.blackroad.io", { target: "blackroad-pay" }],
  ["search.blackroad.io", { target: "blackroad-search" }],
  ["chat.blackroad.io", { target: "blackroad-chat" }],
  ["roundtrip.blackroad.io", { target: "roundtrip-blackroad" }],
  ["status.blackroad.io", { target: "blackroad-status" }],
  ["stripe.blackroad.io", { target: "blackroad-stripe" }],
  ["hq.blackroad.io", { target: "hq-blackroad" }],
  ["images.blackroad.io", { target: "blackroad-images" }]
]);
var BACKEND_ROUTES = /* @__PURE__ */ new Map([
  ["git.blackroad.io", { host: "10.0.0.5", port: 3100 }],
  ["prism.blackroad.io", { host: "10.0.0.5", port: 8787 }],
  ["dash.blackroad.io", { host: "10.0.0.3", port: 3e3 }],
  ["grafana.blackroad.systems", { host: "10.0.0.3", port: 3e3 }]
]);
var AI_SUBDOMAINS = /* @__PURE__ */ new Set(["ollama", "inference", "vllm", "deepseek", "qwen", "whisper", "tts", "stt", "vision", "generate", "diffusion", "finetune"]);
var AI_NODES = {
  NA: [{ host: "10.0.0.4", port: 11434, name: "cecilia", tops: 26 }, { host: "10.0.0.5", port: 11434, name: "octavia", tops: 26 }],
  DEFAULT: [{ host: "159.65.43.12", port: 11434, name: "gematria", tops: 0 }]
};
function getRootDomain(h) {
  const p = h.split(".");
  return p.length <= 2 ? h : p.slice(-2).join(".");
}
__name(getRootDomain, "getRootDomain");
function getSubdomain(h) {
  const r = getRootDomain(h);
  return h === r ? null : h.replace(`.${r}`, "");
}
__name(getSubdomain, "getSubdomain");
function getContinent(req) {
  const c = req.cf?.country || "US";
  const eu = ["GB", "DE", "FR", "IT", "ES", "NL", "SE", "NO", "DK", "FI", "PL", "AT", "CH", "BE", "IE"];
  return eu.includes(c) ? "EU" : "NA";
}
__name(getContinent, "getContinent");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const hostname = url.hostname;
    const start = Date.now();
    const geo = getContinent(request);
    const rootDomain = getRootDomain(hostname);
    const subdomain = getSubdomain(hostname);
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization", "Access-Control-Max-Age": "86400" } });
    }
    if (url.pathname === "/health" || url.pathname === "/_health") {
      return Response.json({ status: "ok", version: VERSION, geo, domains: Object.keys(PAGES_MAP).length });
    }
    if (BACKEND_ROUTES.has(hostname)) {
      const route = BACKEND_ROUTES.get(hostname);
      try {
        return await fetch(`http://${route.host}:${route.port}${url.pathname}${url.search}`, { method: request.method, headers: request.headers, body: request.method !== "GET" && request.method !== "HEAD" ? request.body : void 0 });
      } catch (e) {
        return fallbackResponse(hostname, "backend");
      }
    }
    if (API_ROUTES.has(hostname)) {
      const route = API_ROUTES.get(hostname);
      try {
        return await fetch(`https://${route.target}.amundsonalexa.workers.dev${url.pathname}${url.search}`, { method: request.method, headers: request.headers, body: request.method !== "GET" && request.method !== "HEAD" ? request.body : void 0 });
      } catch (e) {
        return fallbackResponse(hostname, "api");
      }
    }
    if (subdomain && AI_SUBDOMAINS.has(subdomain.split(".")[0])) {
      const nodes = AI_NODES[geo] || AI_NODES.DEFAULT;
      const node = nodes[Math.floor(Math.random() * nodes.length)];
      try {
        return await fetch(`http://${node.host}:${node.port}${url.pathname}${url.search}`, { method: request.method, headers: request.headers, body: request.method !== "GET" && request.method !== "HEAD" ? request.body : void 0 });
      } catch (e) {
        return fallbackResponse(hostname, "ai");
      }
    }
    let targetProject = PAGES_MAP[rootDomain];
    if (subdomain && APP_MAP[subdomain]) targetProject = APP_MAP[subdomain];
    if (targetProject) {
      try {
        const pagesUrl = `https://${targetProject}.pages.dev${url.pathname}${url.search}`;
        const resp = await fetch(pagesUrl, { headers: request.headers, cf: { cacheTtl: 60, cacheEverything: true } });
        const h = new Headers(resp.headers);
        h.set("X-BR-Edge", VERSION);
        h.set("X-BR-Target", targetProject);
        h.set("X-BR-Latency", `${Date.now() - start}ms`);
        h.set("Access-Control-Allow-Origin", "*");
        h.set("Cache-Control", "public, max-age=60, s-maxage=300");
        return new Response(resp.body, { status: resp.status, headers: h });
      } catch (e) {
        return fallbackResponse(hostname, "static");
      }
    }
    return fallbackResponse(hostname, "default");
  }
};
function fallbackResponse(hostname, circuit) {
  return new Response(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BlackRoad OS</title><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;color:#f5f5f5;font-family:system-ui;display:flex;justify-content:center;align-items:center;min-height:100vh}.c{text-align:center;padding:32px}.bar{height:3px;background:linear-gradient(90deg,#FF6B2B,#FF2255,#CC00AA,#8844FF,#4488FF,#00D4FF);border-radius:2px;margin-bottom:32px}h1{font-size:24px;margin-bottom:12px}p{color:#888;font-size:14px;margin-bottom:24px}a{color:#aaa;font-size:12px}</style></head><body><div class="c"><div class="bar"></div><h1>Pave Tomorrow.</h1><p>${hostname} is loading.</p><a href="https://blackroad.io">blackroad.io</a></div></body></html>`, { status: 503, headers: { "Content-Type": "text/html;charset=UTF-8", "Retry-After": "5" } });
}
__name(fallbackResponse, "fallbackResponse");
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

