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
      if (path === "/health" || path === "/_health") return json({ status: "ok", worker: "pipeline-transform", description: "Data transformation and enrichment", version: "1.0.0", ts: (/* @__PURE__ */ new Date()).toISOString(), request_id: reqId });
      if (path === "/v1/info") return json({ worker: "pipeline-transform", description: "Data transformation and enrichment", endpoint: "POST /v1/process \u2014 Data transformation and enrichment", version: "1.0.0" });
      return json({ error: "not found", worker: "pipeline-transform", request_id: reqId }, 404);
    } catch (e) {
      console.error(`[pipeline-transform] ${reqId} ${e.message}`);
      return json({ error: e.message, request_id: reqId }, 500);
    }
  }
};
export {
  tmp_default as default
};
//# sourceMappingURL=index.js.map

