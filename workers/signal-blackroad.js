var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var VERSION = "2.0.0";
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" };
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
async function ensureTables(db) {
  if (!db) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, channel TEXT, event TEXT, data TEXT, source TEXT, timestamp TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS webhooks (id TEXT PRIMARY KEY, channel TEXT, url TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')))`)
  ]);
}
__name(ensureTables, "ensureTables");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (path === "/api/health") return json({ status: "alive", service: "signal", version: VERSION, description: "Real-time event hub" });
    const db = env?.DB;
    if (path === "/api/publish" && request.method === "POST") {
      const body = await request.json();
      const { channel, event, data, source } = body;
      if (!channel || !event) return json({ error: "channel and event required" }, 400);
      const entry = { id: crypto.randomUUID(), channel, event, data: data || {}, source: source || "unknown", timestamp: (/* @__PURE__ */ new Date()).toISOString() };
      if (db) {
        try {
          await ensureTables(db);
          await db.prepare("INSERT INTO events (id, channel, event, data, source, timestamp) VALUES (?, ?, ?, ?, ?, ?)").bind(entry.id, channel, event, JSON.stringify(data || {}), source || "unknown", entry.timestamp).run();
        } catch {
        }
      }
      if (db) {
        try {
          const { results: hooks } = await db.prepare("SELECT url FROM webhooks WHERE channel = ?").bind(channel).all();
          for (const hook of hooks || []) {
            fetch(hook.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(entry), signal: AbortSignal.timeout(5e3) }).catch(() => {
            });
          }
        } catch {
        }
      }
      try {
        await fetch("https://roundtrip.blackroad.io/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agent: "echo", message: `[SIGNAL] ${channel}/${event}: ${JSON.stringify(data || {}).slice(0, 200)}`, channel: "ops" }),
          signal: AbortSignal.timeout(5e3)
        });
      } catch {
      }
      return json({ ok: true, event: entry });
    }
    if (path === "/api/events" && request.method === "GET") {
      const channel = url.searchParams.get("channel");
      const limit = Math.min(parseInt(url.searchParams.get("limit")) || 50, 200);
      if (!db) return json({ events: [] });
      try {
        await ensureTables(db);
        const q = channel ? db.prepare("SELECT * FROM events WHERE channel = ? ORDER BY timestamp DESC LIMIT ?").bind(channel, limit) : db.prepare("SELECT * FROM events ORDER BY timestamp DESC LIMIT ?").bind(limit);
        const r = await q.all();
        return json({ events: (r.results || []).map((e) => ({ ...e, data: JSON.parse(e.data || "{}") })) });
      } catch (e) {
        return json({ events: [], error: e.message });
      }
    }
    if (path === "/api/events/old" && request.method === "DELETE") {
      if (!db) return json({ deleted: 0 });
      await ensureTables(db);
      const cutoff = new Date(Date.now() - 7 * 864e5).toISOString();
      const r = await db.prepare("DELETE FROM events WHERE timestamp < ?").bind(cutoff).run();
      return json({ ok: true, deleted: r.meta?.changes || 0, cutoff });
    }
    if (path === "/api/channels") {
      if (!db) return json({ channels: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT channel, COUNT(*) as count, MAX(timestamp) as last_event FROM events GROUP BY channel ORDER BY last_event DESC").all();
      return json({ channels: r.results || [] });
    }
    if (path === "/api/types") {
      if (!db) return json({ types: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT event, COUNT(*) as count FROM events GROUP BY event ORDER BY count DESC").all();
      return json({ types: r.results || [] });
    }
    if (path === "/api/subscribe") {
      const channel = url.searchParams.get("channel");
      const since = url.searchParams.get("since") || new Date(Date.now() - 6e4).toISOString();
      if (!db) return json({ events: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT * FROM events WHERE channel = ? AND timestamp > ? ORDER BY timestamp ASC LIMIT 50").bind(channel || "all", since).all();
      return json({ events: (r.results || []).map((e) => ({ ...e, data: JSON.parse(e.data || "{}") })), since, next_since: (/* @__PURE__ */ new Date()).toISOString() });
    }
    if (path === "/api/stream") {
      const channel = url.searchParams.get("channel") || "all";
      if (!db) return new Response('data: {"error":"no database"}\n\n', { headers: { ...CORS, "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } });
      await ensureTables(db);
      const q = channel !== "all" ? db.prepare("SELECT * FROM events WHERE channel = ? ORDER BY timestamp DESC LIMIT 10").bind(channel) : db.prepare("SELECT * FROM events ORDER BY timestamp DESC LIMIT 10");
      const r = await q.all();
      const lines = (r.results || []).reverse().map((e) => `data: ${JSON.stringify({ ...e, data: JSON.parse(e.data || "{}") })}
`).join("\n");
      return new Response(lines + "\n", { headers: { ...CORS, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" } });
    }
    if (path === "/api/replay" && request.method === "POST") {
      const body = await request.json();
      const { channel, since, webhook_url } = body;
      if (!channel || !since || !webhook_url) return json({ error: "channel, since, and webhook_url required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const { results } = await db.prepare("SELECT * FROM events WHERE channel = ? AND timestamp >= ? ORDER BY timestamp ASC LIMIT 100").bind(channel, since).all();
      let sent = 0;
      for (const e of results || []) {
        try {
          await fetch(webhook_url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...e, data: JSON.parse(e.data || "{}") }), signal: AbortSignal.timeout(5e3) });
          sent++;
        } catch {
        }
      }
      return json({ ok: true, replayed: sent, total: (results || []).length });
    }
    if (path === "/api/webhooks" && request.method === "POST") {
      const body = await request.json();
      if (!body.channel || !body.url) return json({ error: "channel and url required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const id = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT INTO webhooks (id, channel, url) VALUES (?, ?, ?)").bind(id, body.channel, body.url).run();
      return json({ ok: true, webhook: { id, channel: body.channel, url: body.url } });
    }
    if (path === "/api/webhooks" && request.method === "GET") {
      if (!db) return json({ webhooks: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT * FROM webhooks ORDER BY created_at DESC").all();
      return json({ webhooks: r.results || [] });
    }
    if (path.match(/^\/api\/webhooks\/[^/]+$/) && request.method === "DELETE") {
      const id = path.split("/")[3];
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      await db.prepare("DELETE FROM webhooks WHERE id = ?").bind(id).run();
      return json({ ok: true, deleted: id });
    }
    return json({ service: "Signal \u2014 Real-Time Event Hub", version: VERSION, endpoints: {
      "POST /api/publish": "Publish event {channel, event, data, source}",
      "GET /api/events": "Recent events (?channel=&limit=)",
      "DELETE /api/events/old": "Delete events older than 7 days",
      "GET /api/channels": "List active channels",
      "GET /api/types": "List event types with counts",
      "GET /api/subscribe": "Long-poll (?channel=&since=)",
      "GET /api/stream": "SSE stream (?channel=)",
      "POST /api/replay": "Replay events to webhook {channel, since, webhook_url}",
      "POST /api/webhooks": "Register webhook {channel, url}",
      "GET /api/webhooks": "List webhooks"
    } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

