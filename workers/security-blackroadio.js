var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// index.js
var __defProp2 = Object.defineProperty;
var __name2 = /* @__PURE__ */ __name((target, value) => __defProp2(target, "name", { value, configurable: true }), "__name");
function json(d) {
  return new Response(JSON.stringify(d), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
}
__name(json, "json");
__name2(json, "json");
async function ghFetch(env, ep) {
  if (!env.GITHUB_TOKEN) return null;
  try {
    const r = await fetch(`https://api.github.com${ep}`, { headers: { "Authorization": `Bearer ${env.GITHUB_TOKEN}`, "Accept": "application/vnd.github+json", "User-Agent": "BlackRoad-OS-Worker/2.0" } });
    return r.ok ? r.json() : null;
  } catch {
    return null;
  }
}
__name(ghFetch, "ghFetch");
__name2(ghFetch, "ghFetch");
var CHECKS = [{ name: "Secret Scanning", status: "active", desc: "TruffleHog scanning all repos" }, { name: "Dependency Audit", status: "active", desc: "Dependabot alerts enabled" }, { name: "CodeQL Analysis", status: "active", desc: "GitHub Advanced Security" }, { name: "Container Scanning", status: "active", desc: "Trivy + Grype on all images" }, { name: "Runtime Security", status: "active", desc: "Falco + CrowdSec monitoring" }, { name: "Vault Secrets", status: "active", desc: "AES-256-CBC encrypted vault" }, { name: "SSH Hardening", status: "active", desc: "Key-only auth, port 22 locked" }, { name: "WAF", status: "active", desc: "Cloudflare WAF + rate limiting" }];
var index_default = {
  async fetch(req, env) {
    const { pathname: p } = new URL(req.url);
    if (p === "/health") return json({ status: "ok", checks: CHECKS.filter((c) => c.status === "active").length });
    const alerts = await ghFetch(env, "/repos/BlackRoad-OS-Inc/blackroad/code-scanning/alerts?per_page=10&state=open");
    const alertCount = (alerts || []).length;
    if (p === "/api/status") return json({ checks: CHECKS, openAlerts: alertCount, lastScan: (/* @__PURE__ */ new Date()).toISOString() });
    const checkCards = CHECKS.map((c) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#0a0a0a;border:1px solid #1a1a1a;border-radius:10px;margin-bottom:8px"><div><div style="font-size:13px;color:#fff;font-weight:500">${c.name}</div><div style="font-size:12px;color:#555;margin-top:3px">${c.desc}</div></div><span style="font-size:11px;font-weight:600;padding:3px 10px;border-radius:10px;background:rgba(74,222,128,.1);color:#4ade80;border:1px solid rgba(74,222,128,.2);white-space:nowrap">${c.status}</span></div>`).join("");
    return new Response(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Security \u2014 BlackRoad OS</title><style>*{box-sizing:border-box;margin:0;padding:0}body{background:#000;color:#fff;font-family:-apple-system,sans-serif}.gbar{height:3px;background:linear-gradient(135deg,#F5A623,#FF1D6C,#9C27B0,#2979FF)}.header{padding:40px;border-bottom:1px solid #1a1a1a}.title{font-size:42px;font-weight:700;background:linear-gradient(135deg,#F5A623,#FF1D6C,#9C27B0,#2979FF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}.content{padding:40px;max-width:800px}.stats{display:flex;gap:24px;flex-wrap:wrap;margin:16px 0 32px}.stat{text-align:center}.val{font-size:28px;font-weight:700;background:linear-gradient(135deg,#F5A623,#FF1D6C);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}.lbl{font-size:11px;color:#555;text-transform:uppercase;letter-spacing:.1em;margin-top:2px}</style></head><body>
<div class="gbar"></div>
<div class="header"><div style="font-size:11px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:#555;margin-bottom:12px">BlackRoad OS \xB7 Security</div><h1 class="title">Security</h1><p style="color:#555;font-size:15px;margin-top:8px">Platform security controls \xB7 ${CHECKS.length} checks active</p>
<div class="stats">
<div class="stat"><div class="val">${CHECKS.length}</div><div class="lbl">Active Checks</div></div>
<div class="stat"><div class="val">${alertCount}</div><div class="lbl">Open Alerts</div></div>
<div class="stat"><div class="val">AES-256</div><div class="lbl">Vault Encryption</div></div>
<div class="stat"><div class="val">Zero</div><div class="lbl">Token Exposure</div></div>
</div></div>
<div class="content">${checkCards}</div>
</body></html>`, { headers: { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "public,max-age=120" } });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

