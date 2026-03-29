// src/worker.js
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "fleet-monitor", version: "1.1.0" });
    }
    if (url.pathname === "/push" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (env.STATUS && body.workers) {
        await env.STATUS.put("last_check", JSON.stringify({
          ...body,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        }));
      }
      return Response.json({ ok: true, received: body.workers?.length || 0 });
    }
    if (url.pathname === "/status") {
      if (!env.STATUS) return Response.json({ error: "no KV" }, { status: 503 });
      const raw = await env.STATUS.get("last_check");
      if (!raw) return Response.json({ status: "no data yet" });
      const data = JSON.parse(raw);
      const age = Math.round((Date.now() - new Date(data.timestamp).getTime()) / 1e3);
      return Response.json({ ...data, age_seconds: age, stale: age > 600 });
    }
    if (url.pathname === "/alerts") {
      if (!env.STATUS) return Response.json({ alerts: [] });
      const raw = await env.STATUS.get("active_alerts");
      return Response.json({ alerts: raw ? JSON.parse(raw) : [] });
    }
    return Response.json({
      service: "fleet-monitor",
      version: "1.1.0",
      endpoints: ["/health", "/push", "/status", "/alerts"]
    });
  },
  async scheduled(event, env, ctx) {
    if (!env.STATUS || !env.ADMIN_TOKEN) return;
    const raw = await env.STATUS.get("last_check");
    if (!raw) return;
    const data = JSON.parse(raw);
    const age = (Date.now() - new Date(data.timestamp).getTime()) / 1e3;
    if (age > 900) return;
    const down = (data.workers || []).filter((w) => !w.up);
    const up = (data.workers || []).filter((w) => w.up);
    const giteaUrl = env.GITEA_URL || "https://git.blackroad.io";
    const headers = { "Content-Type": "application/json", "Authorization": `token ${env.ADMIN_TOKEN}` };
    let openAlerts = [];
    try {
      const res = await fetch(
        `${giteaUrl}/api/v1/repos/blackroad-os/blackroad/issues?state=open&type=issues&limit=50`,
        { headers: { "Authorization": `token ${env.ADMIN_TOKEN}` } }
      );
      if (res.ok) {
        const all = await res.json();
        openAlerts = all.filter((i) => i.title.startsWith("[ALERT]"));
      }
    } catch {
    }
    for (const w of down) {
      const title = `[ALERT] Worker down: ${w.name}`;
      if (!openAlerts.find((i) => i.title === title)) {
        await fetch(`${giteaUrl}/api/v1/repos/blackroad-os/blackroad/issues`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            title,
            body: `## Worker Down

**Worker:** ${w.name}
**HTTP:** ${w.code || "timeout"}
**Detected:** ${(/* @__PURE__ */ new Date()).toISOString()}

Auto-created by fleet-monitor. Will auto-close on recovery.

---
*Fleet Monitor \u2014 BlackRoad OS*`
          })
        });
      }
    }
    for (const alert of openAlerts) {
      const match = alert.title.match(/\[ALERT\] Worker down: (.+)/);
      if (match && up.find((w) => w.name === match[1])) {
        await fetch(`${giteaUrl}/api/v1/repos/blackroad-os/blackroad/issues/${alert.number}/comments`, {
          method: "POST",
          headers,
          body: JSON.stringify({ body: `\u2705 **Resolved** \u2014 ${match[1]} is back online at ${(/* @__PURE__ */ new Date()).toISOString()}

---
*Fleet Monitor*` })
        });
        await fetch(`${giteaUrl}/api/v1/repos/blackroad-os/blackroad/issues/${alert.number}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ state: "closed" })
        });
      }
    }
    await env.STATUS.put("active_alerts", JSON.stringify(down.map((w) => w.name)));
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

