var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" };
function json(d, s = 200) {
  return new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
var tmp_default = {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const url = new URL(request.url);
    const path = url.pathname;
    const reqId = crypto.randomUUID().slice(0, 12);
    try {
      if (path === "/health") return json({ status: "ok", worker: "analytics-revenue", version: "1.0.0", ts: (/* @__PURE__ */ new Date()).toISOString(), request_id: reqId });
      if (path === "/v1/info" && request.method === "GET") {
        return json({ service: "analytics-revenue", description: "Revenue analytics and MRR calculator", version: "1.0.0" });
      }
      if (path === "/v1/request" && request.method === "POST") {
        const b = await request.json().catch(() => ({}));
        return json({ ok: true, service: "analytics-revenue", request_id: crypto.randomUUID().slice(0, 12), ts: (/* @__PURE__ */ new Date()).toISOString() });
      }
      if (path === "/v1/health" && request.method === "GET") {
        return json({ status: "ok", service: "analytics-revenue" });
      }
      return json({ error: "not found", request_id: reqId }, 404);
    } catch (e) {
      console.error(`[analytics-revenue] ${reqId} ${e.message}`);
      return json({ error: e.message, request_id: reqId }, 500);
    }
  }
};
export {
  tmp_default as default
};
//# sourceMappingURL=index.js.map

