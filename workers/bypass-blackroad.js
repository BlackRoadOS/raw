var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var VERSION = "2.0.0";
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" };
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
var LANGUAGES = {
  javascript: { name: "JavaScript", ext: "js" },
  python: { name: "Python", ext: "py" },
  typescript: { name: "TypeScript", ext: "ts" },
  bash: { name: "Bash", ext: "sh" },
  html: { name: "HTML", ext: "html" },
  json: { name: "JSON", ext: "json" },
  sql: { name: "SQL", ext: "sql" },
  wasm: { name: "WebAssembly", ext: "wasm" }
};
async function ensureTables(db) {
  if (!db) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS snippets (id TEXT PRIMARY KEY, code TEXT, language TEXT, title TEXT, forked_from TEXT, created_at TEXT DEFAULT (datetime('now')))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS runs (id TEXT PRIMARY KEY, code TEXT, language TEXT, output TEXT, error TEXT, duration_ms INTEGER, ip TEXT, created_at TEXT DEFAULT (datetime('now')))`)
  ]);
}
__name(ensureTables, "ensureTables");
function detectLanguage(code) {
  if (/^{[\s\S]*}$/.test(code.trim()) || /^\[[\s\S]*\]$/.test(code.trim())) return "json";
  if (/<!doctype|<html|<div|<body/i.test(code)) return "html";
  if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER)\s/i.test(code.trim())) return "sql";
  if (/^#!\/bin\/(bash|sh|zsh)/.test(code) || /^\s*(echo|grep|awk|sed|curl|ls)\s/.test(code)) return "bash";
  if (/^(import|from|def|class|print)\s/.test(code.trim()) || /:\s*$/.test(code.split("\n")[0])) return "python";
  return "javascript";
}
__name(detectLanguage, "detectLanguage");
async function executeJS(code) {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve({ output: "", error: "Execution timed out (5s limit)", status: "timeout" }), 5e3);
    try {
      const logs = [];
      const fakeConsole = {
        log: /* @__PURE__ */ __name((...a) => logs.push(a.map(String).join(" ")), "log"),
        error: /* @__PURE__ */ __name((...a) => logs.push("[ERROR] " + a.map(String).join(" ")), "error"),
        warn: /* @__PURE__ */ __name((...a) => logs.push("[WARN] " + a.map(String).join(" ")), "warn"),
        info: /* @__PURE__ */ __name((...a) => logs.push("[INFO] " + a.map(String).join(" ")), "info")
      };
      const fn = new Function("console", "Math", "JSON", "Date", "Array", "Object", "String", "Number", "Boolean", "RegExp", "Map", "Set", "Promise", code);
      fn(fakeConsole, Math, JSON, Date, Array, Object, String, Number, Boolean, RegExp, Map, Set, Promise);
      clearTimeout(timeout);
      resolve({ output: logs.join("\n"), error: null, status: "success" });
    } catch (e) {
      clearTimeout(timeout);
      resolve({ output: "", error: e.message, stack: e.stack?.split("\n").slice(0, 3).join("\n"), status: "error" });
    }
  });
}
__name(executeJS, "executeJS");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const db = env?.DB;
    if (path === "/api/health") return json({ status: "alive", service: "bypass", version: VERSION, languages: Object.keys(LANGUAGES) });
    if (path === "/api/run" && request.method === "POST") {
      const body = await request.json();
      const { code, language } = body;
      if (!code) return json({ error: "code required" }, 400);
      const lang = language || detectLanguage(code);
      const startTime = Date.now();
      let result;
      if (lang === "javascript" || lang === "typescript") {
        result = await executeJS(code);
      } else if (lang === "sql" && db) {
        try {
          const r = await db.prepare(code).all();
          result = { output: JSON.stringify(r.results || [], null, 2), error: null, status: "success" };
        } catch (e) {
          result = { output: "", error: e.message, status: "error" };
        }
      } else if (lang === "json") {
        try {
          result = { output: JSON.stringify(JSON.parse(code), null, 2), error: null, status: "success" };
        } catch (e) {
          result = { output: "", error: e.message, status: "error" };
        }
      } else if (lang === "html") {
        result = { output: "(HTML preview available at /api/preview)", error: null, status: "success", preview: true };
      } else if (lang === "wasm") {
        try {
          const bytes = Uint8Array.from(atob(code), (c) => c.charCodeAt(0));
          const module = await WebAssembly.compile(bytes);
          const instance = await WebAssembly.instantiate(module);
          const exports = Object.keys(instance.exports);
          result = { output: `WASM module loaded. Exports: ${exports.join(", ")}`, error: null, status: "success", exports };
        } catch (e) {
          result = { output: "", error: e.message, status: "error" };
        }
      } else if (lang === "python" || lang === "bash") {
        try {
          const r = await fetch("https://ollama.gematria.blackroad.io/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: "llama3.2:3b", prompt: `Execute this ${lang} code mentally and give ONLY the output, nothing else:
\`\`\`${lang}
${code}
\`\`\`

Output:`, stream: false, options: { num_predict: 200, temperature: 0 } }),
            signal: AbortSignal.timeout(15e3)
          });
          const d = await r.json();
          result = { output: d.response?.trim() || "(no output)", error: null, status: "success", simulated: true };
        } catch (e) {
          result = { output: "", error: `Engine offline: ${e.message}`, status: "error" };
        }
      } else {
        return json({ error: `Unsupported: ${lang}`, supported: Object.keys(LANGUAGES) }, 400);
      }
      const duration_ms = Date.now() - startTime;
      if (db) {
        try {
          await ensureTables(db);
          const id = crypto.randomUUID().slice(0, 8);
          const ip = request.headers.get("cf-connecting-ip") || "unknown";
          await db.prepare("INSERT INTO runs (id, code, language, output, error, duration_ms, ip) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, code.slice(0, 5e3), lang, (result.output || "").slice(0, 5e3), result.error || null, duration_ms, ip).run();
        } catch {
        }
      }
      return json({ language: lang, ...result, duration_ms });
    }
    if (path === "/api/run/markdown" && request.method === "POST") {
      const body = await request.json();
      if (!body.markdown) return json({ error: "markdown required" }, 400);
      const blocks = [];
      const regex = /```(\w+)?\n([\s\S]*?)```/g;
      let match;
      while ((match = regex.exec(body.markdown)) !== null) {
        blocks.push({ language: match[1] || "javascript", code: match[2].trim() });
      }
      const results = [];
      for (const block of blocks) {
        if (block.language === "javascript" || block.language === "typescript") {
          const r = await executeJS(block.code);
          results.push({ ...block, ...r });
        } else {
          results.push({ ...block, output: "(skipped \u2014 only JS/TS executed)", status: "skipped" });
        }
      }
      return json({ blocks_found: blocks.length, results });
    }
    if (path === "/api/preview" && request.method === "POST") {
      const body = await request.json();
      return new Response(body.code || "<h1>No code</h1>", { headers: { "Content-Type": "text/html; charset=utf-8", ...CORS } });
    }
    if (path === "/api/languages") return json(Object.entries(LANGUAGES).map(([id, l]) => ({ id, ...l })));
    if (path === "/api/history" && request.method === "GET") {
      if (!db) return json({ runs: [] });
      await ensureTables(db);
      const limit = parseInt(url.searchParams.get("limit") || "20");
      const { results } = await db.prepare("SELECT id, language, duration_ms, error, created_at FROM runs ORDER BY created_at DESC LIMIT ?").bind(limit).all();
      return json({ runs: results || [] });
    }
    const historyMatch = path.match(/^\/api\/history\/([^/]+)$/);
    if (historyMatch && request.method === "GET") {
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const run = await db.prepare("SELECT * FROM runs WHERE id = ?").bind(historyMatch[1]).first();
      if (!run) return json({ error: "Not found" }, 404);
      return json(run);
    }
    if (path === "/api/snippets" && request.method === "POST") {
      const body = await request.json();
      if (!body.code) return json({ error: "code required" }, 400);
      const id = crypto.randomUUID().slice(0, 8);
      if (db) {
        await ensureTables(db);
        await db.prepare("INSERT INTO snippets (id, code, language, title) VALUES (?, ?, ?, ?)").bind(id, body.code, body.language || "javascript", body.title || "Untitled").run();
      }
      return json({ id, url: `https://bypass.blackroad.io/s/${id}` });
    }
    if (path === "/api/snippets" && request.method === "GET") {
      if (!db) return json({ snippets: [] });
      await ensureTables(db);
      const page = parseInt(url.searchParams.get("page") || "1");
      const limit = parseInt(url.searchParams.get("limit") || "20");
      const { results } = await db.prepare("SELECT id, language, title, created_at FROM snippets ORDER BY created_at DESC LIMIT ? OFFSET ?").bind(limit, (page - 1) * limit).all();
      return json({ snippets: results || [], page, limit });
    }
    const forkMatch = path.match(/^\/api\/snippets\/([^/]+)\/fork$/);
    if (forkMatch && request.method === "POST") {
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const original = await db.prepare("SELECT * FROM snippets WHERE id = ?").bind(forkMatch[1]).first();
      if (!original) return json({ error: "Snippet not found" }, 404);
      const id = crypto.randomUUID().slice(0, 8);
      await db.prepare("INSERT INTO snippets (id, code, language, title, forked_from) VALUES (?, ?, ?, ?, ?)").bind(id, original.code, original.language, `Fork of ${original.title}`, forkMatch[1]).run();
      return json({ id, forked_from: forkMatch[1], url: `https://bypass.blackroad.io/s/${id}` });
    }
    if (path.startsWith("/s/")) {
      const id = path.split("/")[2];
      if (db) {
        await ensureTables(db);
        const r = await db.prepare("SELECT * FROM snippets WHERE id = ?").bind(id).first();
        if (r) return json(r);
      }
      return json({ error: "snippet not found" }, 404);
    }
    return json({ service: "ByPass \u2014 Code Execution Sandbox", version: VERSION, endpoints: {
      "POST /api/run": "Execute code {code, language}",
      "POST /api/run/markdown": "Run code blocks from markdown",
      "POST /api/preview": "Preview HTML",
      "GET /api/languages": "Supported languages",
      "GET /api/history": "Execution history",
      "GET /api/history/:id": "Single run",
      "POST/GET /api/snippets": "Save/list snippets",
      "POST /api/snippets/:id/fork": "Fork snippet"
    } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

