var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var VERSION = "2.0.0";
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" };
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const db = env?.DB;
    async function ensureTables() {
      if (!db) return;
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS flags (
          key TEXT PRIMARY KEY, name TEXT, description TEXT, enabled INTEGER DEFAULT 0,
          rollout_pct INTEGER DEFAULT 100, environment TEXT DEFAULT 'production',
          enable_at TEXT, disable_at TEXT,
          created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS experiments (
          id TEXT PRIMARY KEY, name TEXT, description TEXT, status TEXT DEFAULT 'draft',
          variants TEXT DEFAULT '[]', traffic_pct INTEGER DEFAULT 50,
          created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS flag_history (
          id TEXT PRIMARY KEY, flag_key TEXT NOT NULL, action TEXT NOT NULL,
          old_value TEXT, new_value TEXT, actor TEXT DEFAULT 'system',
          timestamp TEXT DEFAULT (datetime('now'))
        )`),
        db.prepare(`CREATE TABLE IF NOT EXISTS experiment_events (
          id TEXT PRIMARY KEY, experiment_id TEXT NOT NULL, user_id TEXT NOT NULL,
          variant TEXT NOT NULL, event_type TEXT NOT NULL,
          timestamp TEXT DEFAULT (datetime('now'))
        )`)
      ]);
    }
    __name(ensureTables, "ensureTables");
    function logHistory(key, action, oldVal, newVal, actor) {
      if (!db) return;
      const id = crypto.randomUUID().slice(0, 12);
      return db.prepare("INSERT INTO flag_history (id, flag_key, action, old_value, new_value, actor) VALUES (?, ?, ?, ?, ?, ?)").bind(id, key, action, oldVal, newVal, actor || "api").run();
    }
    __name(logHistory, "logHistory");
    function hashUser(userId) {
      let hash = 0;
      for (let i = 0; i < userId.length; i++) hash = (hash << 5) - hash + userId.charCodeAt(i) | 0;
      return Math.abs(hash);
    }
    __name(hashUser, "hashUser");
    if (path === "/api/health") return json({ status: "alive", service: "detour", version: VERSION });
    if (path === "/api/flags" && request.method === "GET") {
      if (!db) return json({ flags: [] });
      await ensureTables();
      const env_filter = url.searchParams.get("env") || "";
      const q = env_filter ? db.prepare("SELECT * FROM flags WHERE environment = ? ORDER BY updated_at DESC").bind(env_filter) : db.prepare("SELECT * FROM flags ORDER BY updated_at DESC");
      return json({ flags: (await q.all()).results || [] });
    }
    if (path === "/api/flags" && request.method === "POST") {
      const body = await request.json();
      const { key, name, description, enabled, rollout_pct, environment, enable_at, disable_at } = body;
      if (!key) return json({ error: "key required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables();
      await db.prepare("INSERT OR REPLACE INTO flags (key, name, description, enabled, rollout_pct, environment, enable_at, disable_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))").bind(key, name || key, description || "", enabled ? 1 : 0, rollout_pct || 100, environment || "production", enable_at || null, disable_at || null).run();
      await logHistory(key, "created", null, JSON.stringify({ enabled: !!enabled, rollout_pct: rollout_pct || 100 }));
      try {
        await fetch("https://signal.blackroad.io/api/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ channel: "flags", event: "flag.created", data: { key, enabled }, source: "detour" }), signal: AbortSignal.timeout(3e3) });
      } catch {
      }
      return json({ ok: true, flag: { key, name: name || key, enabled: !!enabled } });
    }
    if (path === "/api/evaluate" && request.method === "GET") {
      const key = url.searchParams.get("key");
      const userId = url.searchParams.get("user_id") || "";
      if (!key) return json({ error: "key param required" }, 400);
      if (!db) return json({ key, enabled: false, reason: "no database" });
      await ensureTables();
      const flag = await db.prepare("SELECT * FROM flags WHERE key = ?").bind(key).first();
      if (!flag) return json({ key, enabled: false, reason: "flag not found" });
      const now = (/* @__PURE__ */ new Date()).toISOString();
      if (flag.enable_at && now >= flag.enable_at && !flag.enabled) {
        await db.prepare("UPDATE flags SET enabled = 1, updated_at = datetime('now') WHERE key = ?").bind(key).run();
        flag.enabled = 1;
      }
      if (flag.disable_at && now >= flag.disable_at && flag.enabled) {
        await db.prepare("UPDATE flags SET enabled = 0, updated_at = datetime('now') WHERE key = ?").bind(key).run();
        flag.enabled = 0;
      }
      if (!flag.enabled) return json({ key, enabled: false, reason: "disabled" });
      if (flag.rollout_pct < 100 && userId) {
        const bucket = hashUser(userId) % 100;
        if (bucket >= flag.rollout_pct) return json({ key, enabled: false, reason: `rollout ${flag.rollout_pct}%`, bucket });
      }
      return json({ key, enabled: true, rollout_pct: flag.rollout_pct });
    }
    if (path === "/api/evaluate/bulk" && request.method === "POST") {
      const body = await request.json();
      const { user_id, keys } = body;
      if (!keys?.length) return json({ error: "keys array required" }, 400);
      if (!db) return json({ results: keys.map((k) => ({ key: k, enabled: false })) });
      await ensureTables();
      const results = [];
      for (const key of keys) {
        const flag = await db.prepare("SELECT * FROM flags WHERE key = ?").bind(key).first();
        if (!flag || !flag.enabled) {
          results.push({ key, enabled: false });
          continue;
        }
        if (flag.rollout_pct < 100 && user_id) {
          const bucket = hashUser(user_id) % 100;
          if (bucket >= flag.rollout_pct) {
            results.push({ key, enabled: false });
            continue;
          }
        }
        results.push({ key, enabled: true });
      }
      return json({ user_id, results });
    }
    if (path.match(/^\/api\/flags\/[^/]+\/toggle$/) && request.method === "POST") {
      const key = path.split("/")[3];
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables();
      const flag = await db.prepare("SELECT enabled FROM flags WHERE key = ?").bind(key).first();
      if (!flag) return json({ error: "flag not found" }, 404);
      const newState = flag.enabled ? 0 : 1;
      await db.prepare("UPDATE flags SET enabled = ?, updated_at = datetime('now') WHERE key = ?").bind(newState, key).run();
      await logHistory(key, "toggled", String(!!flag.enabled), String(!!newState));
      return json({ ok: true, key, enabled: !!newState });
    }
    if (path.match(/^\/api\/flags\/[^/]+\/history$/) && request.method === "GET") {
      const key = path.split("/")[3];
      if (!db) return json({ history: [] });
      await ensureTables();
      const r = await db.prepare("SELECT * FROM flag_history WHERE flag_key = ? ORDER BY timestamp DESC LIMIT 50").bind(key).all();
      return json({ key, history: r.results || [] });
    }
    if (path.match(/^\/api\/flags\/[^/]+$/) && request.method === "DELETE") {
      const key = path.split("/")[3];
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables();
      await db.prepare("DELETE FROM flags WHERE key = ?").bind(key).run();
      await logHistory(key, "deleted", key, null);
      return json({ ok: true, deleted: key });
    }
    if (path === "/api/experiments" && request.method === "GET") {
      if (!db) return json({ experiments: [] });
      await ensureTables();
      const r = await db.prepare("SELECT * FROM experiments ORDER BY updated_at DESC").all();
      return json({ experiments: (r.results || []).map((e) => ({ ...e, variants: JSON.parse(e.variants || "[]") })) });
    }
    if (path === "/api/experiments" && request.method === "POST") {
      const body = await request.json();
      const { name, description, variants, traffic_pct } = body;
      if (!name) return json({ error: "name required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables();
      const id = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT INTO experiments (id, name, description, variants, traffic_pct, status, updated_at) VALUES (?, ?, ?, ?, ?, 'active', datetime('now'))").bind(id, name, description || "", JSON.stringify(variants || ["control", "variant_a"]), traffic_pct || 50).run();
      return json({ ok: true, experiment: { id, name, variants: variants || ["control", "variant_a"] } });
    }
    if (path === "/api/experiments/assign") {
      const expId = url.searchParams.get("id");
      const userId = url.searchParams.get("user_id") || crypto.randomUUID();
      if (!expId || !db) return json({ error: "id param required" }, 400);
      await ensureTables();
      const exp = await db.prepare("SELECT * FROM experiments WHERE id = ? AND status = ?").bind(expId, "active").first();
      if (!exp) return json({ error: "experiment not found or inactive" }, 404);
      const variants = JSON.parse(exp.variants || "[]");
      const variant = variants[hashUser(userId) % variants.length];
      return json({ experiment: expId, user_id: userId, variant, variants });
    }
    if (path.match(/^\/api\/experiments\/[^/]+\/track$/) && request.method === "POST") {
      const expId = path.split("/")[3];
      const body = await request.json();
      if (!body.user_id || !body.event_type) return json({ error: "user_id and event_type required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables();
      const id = crypto.randomUUID().slice(0, 12);
      await db.prepare("INSERT INTO experiment_events (id, experiment_id, user_id, variant, event_type) VALUES (?, ?, ?, ?, ?)").bind(id, expId, body.user_id, body.variant || "unknown", body.event_type).run();
      return json({ ok: true });
    }
    if (path.match(/^\/api\/experiments\/[^/]+\/results$/) && request.method === "GET") {
      const expId = path.split("/")[3];
      if (!db) return json({ results: {} });
      await ensureTables();
      const exp = await db.prepare("SELECT * FROM experiments WHERE id = ?").bind(expId).first();
      if (!exp) return json({ error: "not found" }, 404);
      const r = await db.prepare("SELECT variant, event_type, COUNT(*) as count FROM experiment_events WHERE experiment_id = ? GROUP BY variant, event_type").bind(expId).all();
      const variants = JSON.parse(exp.variants || "[]");
      const breakdown = {};
      for (const v of variants) breakdown[v] = {};
      for (const row of r.results || []) {
        if (!breakdown[row.variant]) breakdown[row.variant] = {};
        breakdown[row.variant][row.event_type] = row.count;
      }
      return json({ experiment: expId, name: exp.name, variants: breakdown });
    }
    return json({ service: "Detour \u2014 Feature Flags & Experiments", version: VERSION, endpoints: {
      "GET/POST /api/flags": "List/create flags",
      "GET /api/evaluate?key=&user_id=": "Evaluate flag",
      "POST /api/evaluate/bulk": "Bulk evaluate {user_id, keys}",
      "POST /api/flags/:key/toggle": "Toggle",
      "GET /api/flags/:key/history": "Audit trail",
      "GET/POST /api/experiments": "List/create experiments",
      "GET /api/experiments/assign?id=&user_id=": "Assign variant",
      "POST /api/experiments/:id/track": "Track conversion",
      "GET /api/experiments/:id/results": "Results per variant"
    } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

