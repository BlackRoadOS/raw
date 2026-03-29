// src/worker.js
var worker_default = {
  async fetch(request) {
    const url = new URL(request.url);
    const target = `https://docs.blackroad.io${url.pathname}${url.search}`;
    return Response.redirect(target, 301);
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

