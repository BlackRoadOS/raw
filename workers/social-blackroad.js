// src/worker.js
var worker_default = {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/") || url.pathname === "/api") {
      const target2 = `https://backroad.blackroad.io${url.pathname}${url.search}`;
      const proxyRequest = new Request(target2, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        redirect: "follow"
      });
      return fetch(proxyRequest);
    }
    const target = `https://backroad.blackroad.io${url.pathname}${url.search}`;
    return Response.redirect(target, 301);
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

