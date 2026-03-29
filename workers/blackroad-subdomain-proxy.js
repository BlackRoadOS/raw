// index.js
var index_default = {
  async fetch(request) {
    const url = new URL(request.url);
    const host = url.hostname;
    const mapping = {
      "homework.blackroad.io": "homework-blackroad.amundsonalexa.workers.dev",
      "brand.blackroad.io": "blackroad-brand-kit.pages.dev",
      "docs.blackroad.io": "blackroad-os-docs.pages.dev"
    };
    const target = mapping[host];
    if (!target) return new Response("Not found", { status: 404 });
    const newUrl = new URL(request.url);
    newUrl.hostname = target;
    const resp = await fetch(newUrl.toString(), {
      method: request.method,
      headers: request.headers,
      body: request.method !== "GET" && request.method !== "HEAD" ? request.body : void 0
    });
    const newResp = new Response(resp.body, resp);
    newResp.headers.set("X-Served-By", "BlackRoad OS");
    return newResp;
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

