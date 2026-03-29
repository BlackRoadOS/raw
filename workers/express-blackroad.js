var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var VERSION = "2.0.0";
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" };
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
var FLEET = {
  alice: { ip: "192.168.4.49", services: ["nginx", "pihole", "postgres", "redis"], ssh: "pi@192.168.4.49" },
  octavia: { ip: "192.168.4.101", services: ["gitea", "docker", "nats", "workers"], ssh: "pi@192.168.4.101" },
  lucidia: { ip: "192.168.4.38", services: ["nginx", "powerdns", "ollama"], ssh: "blackroad@192.168.4.38" },
  gematria: { ip: "gematria", services: ["caddy", "ollama", "powerdns"], ssh: "root@gematria" },
  anastasia: { ip: "174.138.44.45", services: ["caddy", "ollama"], ssh: "root@anastasia" }
};
var DEPLOY_TYPES = {
  worker: { desc: "Cloudflare Worker", cmd: "npx wrangler deploy" },
  site: { desc: "Static site to Caddy", cmd: "rsync -avz ./ {ssh}:/var/www/{name}/" },
  docker: { desc: "Docker container", cmd: 'ssh {ssh} "cd /opt/{name} && docker compose pull && docker compose up -d"' },
  script: { desc: "Run deploy script", cmd: 'ssh {ssh} "cd ~/repos/{name} && git pull && ./deploy.sh"' },
  git: { desc: "Git push to Gitea", cmd: "git push roadcode main" }
};
var TEMPLATES = [
  { id: "nextjs", name: "Next.js", type: "docker", node: "octavia", cmd: "docker compose up -d", desc: "Full-stack React framework" },
  { id: "hono", name: "Hono API", type: "worker", node: "octavia", cmd: "npx wrangler deploy", desc: "Lightweight edge API" },
  { id: "static", name: "Static Site", type: "site", node: "gematria", cmd: "rsync to Caddy", desc: "HTML/CSS/JS to CDN" },
  { id: "docker", name: "Docker Compose", type: "docker", node: "octavia", cmd: "docker compose up -d", desc: "Multi-container app" },
  { id: "shell", name: "Shell Script", type: "script", node: "alice", cmd: "./deploy.sh", desc: "Custom deploy script" }
];
async function ensureTables(db) {
  if (!db) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS deploys (id TEXT PRIMARY KEY, name TEXT, node TEXT, type TEXT, command TEXT, status TEXT, branch TEXT, timestamp TEXT, completed_at TEXT, error TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS deploy_logs (id TEXT PRIMARY KEY, deploy_id TEXT NOT NULL, line TEXT, level TEXT DEFAULT 'info', timestamp TEXT DEFAULT (datetime('now')))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS deploy_envs (id TEXT PRIMARY KEY, project TEXT NOT NULL, key TEXT NOT NULL, value_hash TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS deploy_webhooks (id TEXT PRIMARY KEY, project TEXT, url TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')))`)
  ]);
}
__name(ensureTables, "ensureTables");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const db = env?.DB;
    if (path === "/api/health") return json({ status: "alive", service: "express", version: VERSION, nodes: Object.keys(FLEET).length });
    if (path === "/api/deploy" && request.method === "POST") {
      const body = await request.json();
      const { name, node, type, repo, branch } = body;
      if (!name && !repo) return json({ error: "name or repo required" }, 400);
      const projectName = name || repo?.split("/").pop();
      const targetNode = node || "octavia";
      const deployType = type || "worker";
      const target = FLEET[targetNode];
      if (!target) return json({ error: `Unknown node: ${targetNode}`, available: Object.keys(FLEET) }, 400);
      const tmpl = DEPLOY_TYPES[deployType];
      if (!tmpl) return json({ error: `Unknown type: ${deployType}`, available: Object.keys(DEPLOY_TYPES) }, 400);
      const command = tmpl.cmd.replace(/\{ssh\}/g, target.ssh).replace(/\{name\}/g, projectName);
      const deploy = { id: crypto.randomUUID().slice(0, 8), name: projectName, node: targetNode, type: deployType, branch: branch || "main", command, status: "queued", timestamp: (/* @__PURE__ */ new Date()).toISOString() };
      if (db) {
        await ensureTables(db);
        await db.prepare("INSERT INTO deploys (id, name, node, type, command, status, branch, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(deploy.id, projectName, targetNode, deployType, command, "queued", branch || "main", deploy.timestamp).run();
      }
      try {
        await fetch("https://signal.blackroad.io/api/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ channel: "deploys", event: "deploy.queued", data: deploy, source: "express" }), signal: AbortSignal.timeout(3e3) });
      } catch {
      }
      return json({ ok: true, deploy });
    }
    if (path === "/api/deploys" && request.method === "GET") {
      if (!db) return json({ deploys: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT * FROM deploys ORDER BY timestamp DESC LIMIT 50").all();
      return json({ deploys: r.results || [] });
    }
    const deployStatusMatch = path.match(/^\/api\/deploys\/([^/]+)\/status$/);
    if (deployStatusMatch && request.method === "PUT") {
      const id = deployStatusMatch[1];
      const body = await request.json();
      const validStatuses = ["queued", "running", "done", "failed", "rolling_back"];
      if (!validStatuses.includes(body.status)) return json({ error: `Invalid status. Valid: ${validStatuses.join(", ")}` }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const updates = ["status = ?"];
      const values = [body.status];
      if (body.status === "done" || body.status === "failed") {
        updates.push("completed_at = datetime('now')");
      }
      if (body.error) {
        updates.push("error = ?");
        values.push(body.error);
      }
      values.push(id);
      await db.prepare(`UPDATE deploys SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
      if (db) {
        const deploy = await db.prepare("SELECT * FROM deploys WHERE id = ?").bind(id).first();
        if (deploy) {
          const { results: hooks } = await db.prepare("SELECT url FROM deploy_webhooks WHERE project = ? OR project IS NULL").bind(deploy.name).all();
          for (const h of hooks || []) {
            fetch(h.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event: "deploy.status", deploy: { ...deploy, status: body.status } }), signal: AbortSignal.timeout(5e3) }).catch(() => {
            });
          }
        }
      }
      return json({ ok: true, id, status: body.status });
    }
    const deployLogsMatch = path.match(/^\/api\/deploys\/([^/]+)\/logs$/);
    if (deployLogsMatch && request.method === "GET") {
      const id = deployLogsMatch[1];
      if (!db) return json({ logs: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT * FROM deploy_logs WHERE deploy_id = ? ORDER BY timestamp ASC").bind(id).all();
      return json({ deploy_id: id, logs: r.results || [] });
    }
    if (deployLogsMatch && request.method === "POST") {
      const id = deployLogsMatch[1];
      const body = await request.json();
      if (!body.line) return json({ error: "line required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const logId = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT INTO deploy_logs (id, deploy_id, line, level) VALUES (?, ?, ?, ?)").bind(logId, id, body.line, body.level || "info").run();
      return json({ ok: true });
    }
    const rollbackMatch = path.match(/^\/api\/deploys\/([^/]+)\/rollback$/);
    if (rollbackMatch && request.method === "POST") {
      const id = rollbackMatch[1];
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const original = await db.prepare("SELECT * FROM deploys WHERE id = ?").bind(id).first();
      if (!original) return json({ error: "deploy not found" }, 404);
      await db.prepare("UPDATE deploys SET status = 'rolling_back' WHERE id = ?").bind(id).run();
      const rollbackId = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT INTO deploys (id, name, node, type, command, status, branch, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(rollbackId, original.name, original.node, original.type, `ROLLBACK: ${original.command}`, "queued", original.branch, (/* @__PURE__ */ new Date()).toISOString()).run();
      return json({ ok: true, rollback_deploy: rollbackId, original_deploy: id });
    }
    if (path === "/api/envs" && request.method === "POST") {
      const body = await request.json();
      if (!body.project || !body.key || !body.value) return json({ error: "project, key, value required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.value));
      const hash = Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
      const id = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT OR REPLACE INTO deploy_envs (id, project, key, value_hash) VALUES (?, ?, ?, ?)").bind(id, body.project, body.key, hash).run();
      return json({ ok: true, project: body.project, key: body.key });
    }
    if (path === "/api/envs" && request.method === "GET") {
      const project = url.searchParams.get("project");
      if (!project) return json({ error: "project param required" }, 400);
      if (!db) return json({ keys: [] });
      await ensureTables(db);
      const r = await db.prepare("SELECT key, created_at FROM deploy_envs WHERE project = ? ORDER BY key").bind(project).all();
      return json({ project, keys: r.results || [] });
    }
    if (path === "/api/templates") return json({ templates: TEMPLATES });
    if (path === "/api/webhooks" && request.method === "POST") {
      const body = await request.json();
      if (!body.url) return json({ error: "url required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const id = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT INTO deploy_webhooks (id, project, url) VALUES (?, ?, ?)").bind(id, body.project || null, body.url).run();
      return json({ ok: true, webhook: { id, project: body.project, url: body.url } });
    }
    if (path === "/api/webhooks" && request.method === "GET") {
      if (!db) return json({ webhooks: [] });
      await ensureTables(db);
      return json({ webhooks: (await db.prepare("SELECT * FROM deploy_webhooks ORDER BY created_at DESC").all()).results || [] });
    }
    if (path === "/api/nodes") return json(Object.entries(FLEET).map(([id, n]) => ({ id, ...n })));
    if (path === "/api/types") return json(Object.entries(DEPLOY_TYPES).map(([id, t]) => ({ id, ...t })));
    return json({ service: "Express \u2014 One-Click Deploy", version: VERSION, endpoints: {
      "POST /api/deploy": "Deploy {name, node, type}",
      "GET /api/deploys": "History",
      "PUT /api/deploys/:id/status": "Update status",
      "GET/POST /api/deploys/:id/logs": "Logs",
      "POST /api/deploys/:id/rollback": "Rollback",
      "POST/GET /api/envs": "Env vars",
      "GET /api/templates": "Deploy templates",
      "POST/GET /api/webhooks": "Webhooks"
    } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

