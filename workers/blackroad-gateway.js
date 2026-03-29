var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.ts
var MODEL_ROUTES = {
  // OpenAI
  "gpt-4o": { provider: "openai", model: "gpt-4o" },
  "gpt-4o-mini": { provider: "openai", model: "gpt-4o-mini" },
  "gpt-4.1": { provider: "openai", model: "gpt-4.1" },
  "gpt-4.1-mini": { provider: "openai", model: "gpt-4.1-mini" },
  "gpt-4.1-nano": { provider: "openai", model: "gpt-4.1-nano" },
  // Anthropic
  "claude-sonnet-4-6": { provider: "anthropic", model: "claude-sonnet-4-6" },
  "claude-haiku-4-5": { provider: "anthropic", model: "claude-haiku-4-5-20251001" },
  "claude-opus-4-6": { provider: "anthropic", model: "claude-opus-4-6" },
  // DeepSeek
  "deepseek-chat": { provider: "deepseek", model: "deepseek-chat" },
  "deepseek-reasoner": { provider: "deepseek", model: "deepseek-reasoner" },
  // Mistral
  "mistral-large": { provider: "mistral", model: "mistral-large-latest" },
  "mistral-small": { provider: "mistral", model: "mistral-small-latest" },
  "codestral": { provider: "mistral", model: "codestral-latest" },
  // Local Ollama (free!)
  "llama3": { provider: "ollama", model: "llama3" },
  "qwen2.5": { provider: "ollama", model: "qwen2.5" },
  "mistral-local": { provider: "ollama", model: "mistral" },
  "phi3": { provider: "ollama", model: "phi3" },
  "gemma2": { provider: "ollama", model: "gemma2" },
  // Auto-route (cheapest capable model)
  "auto": { provider: "auto", model: "auto" },
  "auto-cheap": { provider: "auto-cheap", model: "auto-cheap" }
};
var TIER_LIMITS = {
  free: { daily: 100, monthly: 1e3 },
  pro: { daily: 5e3, monthly: 5e4 },
  enterprise: { daily: 1e5, monthly: 1e6 }
};
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS }
  });
}
__name(json, "json");
function errorResponse(message, status) {
  return json({ error: { message, type: "api_error" } }, status);
}
__name(errorResponse, "errorResponse");
async function hashKey(key) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hashKey, "hashKey");
function generateKey() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return "br_" + Array.from(bytes).map((b) => b.toString(36)).join("").slice(0, 40);
}
__name(generateKey, "generateKey");
async function cacheKey(req) {
  const payload = JSON.stringify({ model: req.model, messages: req.messages, temperature: req.temperature });
  const hash = await hashKey(payload);
  return `cache:${hash}`;
}
__name(cacheKey, "cacheKey");
async function authenticate(request, env) {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const key = auth.slice(7);
  const hash = await hashKey(key);
  const row = await env.DB.prepare("SELECT id, tier, active FROM api_keys WHERE key_hash = ?").bind(hash).first();
  if (!row || !row.active) return null;
  return { id: row.id, tier: row.tier };
}
__name(authenticate, "authenticate");
async function checkRateLimit(env, keyId, tier) {
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.free;
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const count = await env.DB.prepare(
    "SELECT COUNT(*) as c FROM usage_log WHERE api_key_id = ? AND created_at >= ?"
  ).bind(keyId, today).first();
  const used = count?.c || 0;
  return { ok: used < limits.daily, remaining: limits.daily - used };
}
__name(checkRateLimit, "checkRateLimit");
async function callOpenAI(req, env) {
  return fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: req.model, messages: req.messages, temperature: req.temperature, max_tokens: req.max_tokens })
  });
}
__name(callOpenAI, "callOpenAI");
async function callAnthropic(req, env) {
  const system = req.messages.find((m) => m.role === "system")?.content;
  const messages = req.messages.filter((m) => m.role !== "system");
  return fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: req.model,
      messages,
      max_tokens: req.max_tokens || 4096,
      ...system ? { system } : {},
      temperature: req.temperature
    })
  });
}
__name(callAnthropic, "callAnthropic");
async function callDeepSeek(req, env) {
  return fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${env.DEEPSEEK_API_KEY}` },
    body: JSON.stringify({ model: req.model, messages: req.messages, temperature: req.temperature, max_tokens: req.max_tokens })
  });
}
__name(callDeepSeek, "callDeepSeek");
async function callMistral(req, env) {
  return fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${env.MISTRAL_API_KEY}` },
    body: JSON.stringify({ model: req.model, messages: req.messages, temperature: req.temperature, max_tokens: req.max_tokens })
  });
}
__name(callMistral, "callMistral");
async function callOllama(req, env) {
  const base = env.OLLAMA_BASE_URL || "http://192.168.4.100:11434";
  const resp = await fetch(`${base}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: req.model, messages: req.messages, stream: false })
  });
  const data = await resp.json();
  return json({
    id: `chatcmpl-${Date.now()}`,
    object: "chat.completion",
    model: req.model,
    choices: [{
      index: 0,
      message: { role: "assistant", content: data.message?.content || "" },
      finish_reason: "stop"
    }],
    usage: {
      prompt_tokens: data.prompt_eval_count || 0,
      completion_tokens: data.eval_count || 0,
      total_tokens: (data.prompt_eval_count || 0) + (data.eval_count || 0)
    }
  });
}
__name(callOllama, "callOllama");
function normalizeAnthropicResponse(data, model) {
  return {
    id: data.id || `chatcmpl-${Date.now()}`,
    object: "chat.completion",
    model,
    choices: [{
      index: 0,
      message: {
        role: "assistant",
        content: data.content?.map((c) => c.text).join("") || ""
      },
      finish_reason: data.stop_reason === "end_turn" ? "stop" : data.stop_reason
    }],
    usage: {
      prompt_tokens: data.usage?.input_tokens || 0,
      completion_tokens: data.usage?.output_tokens || 0,
      total_tokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0)
    }
  };
}
__name(normalizeAnthropicResponse, "normalizeAnthropicResponse");
async function routeRequest(req, env) {
  let route = MODEL_ROUTES[req.model];
  if (!route || route.provider === "auto" || route.provider === "auto-cheap") {
    if (env.OLLAMA_BASE_URL) {
      route = { provider: "ollama", model: "qwen2.5" };
    } else if (env.DEEPSEEK_API_KEY) {
      route = { provider: "deepseek", model: "deepseek-chat" };
    } else if (env.MISTRAL_API_KEY) {
      route = { provider: "mistral", model: "mistral-small-latest" };
    } else if (env.OPENAI_API_KEY) {
      route = { provider: "openai", model: "gpt-4.1-nano" };
    } else {
      return { response: errorResponse("No AI provider configured", 503), provider: "none", model: "none" };
    }
  }
  if (!route) {
    route = { provider: "openai", model: req.model };
  }
  const routed = { ...req, model: route.model };
  let response;
  switch (route.provider) {
    case "openai":
      if (!env.OPENAI_API_KEY) return { response: errorResponse("OpenAI not configured", 503), provider: route.provider, model: route.model };
      response = await callOpenAI(routed, env);
      break;
    case "anthropic":
      if (!env.ANTHROPIC_API_KEY) return { response: errorResponse("Anthropic not configured", 503), provider: route.provider, model: route.model };
      response = await callAnthropic(routed, env);
      break;
    case "deepseek":
      if (!env.DEEPSEEK_API_KEY) return { response: errorResponse("DeepSeek not configured", 503), provider: route.provider, model: route.model };
      response = await callDeepSeek(routed, env);
      break;
    case "mistral":
      if (!env.MISTRAL_API_KEY) return { response: errorResponse("Mistral not configured", 503), provider: route.provider, model: route.model };
      response = await callMistral(routed, env);
      break;
    case "ollama":
      if (!env.OLLAMA_BASE_URL) return { response: errorResponse("Ollama not configured", 503), provider: route.provider, model: route.model };
      response = await callOllama(routed, env);
      break;
    default:
      return { response: errorResponse(`Unknown provider: ${route.provider}`, 400), provider: route.provider, model: route.model };
  }
  return { response, provider: route.provider, model: route.model };
}
__name(routeRequest, "routeRequest");
async function handleMemory(request, env, keyId, path) {
  const method = request.method;
  if (method === "POST" && path === "/v1/memory") {
    const body = await request.json();
    const id = crypto.randomUUID();
    await env.DB.prepare(
      "INSERT INTO memories (id, api_key_id, agent_id, content, metadata) VALUES (?, ?, ?, ?, ?)"
    ).bind(id, keyId, body.agent_id || "default", body.content, JSON.stringify(body.metadata || {})).run();
    return json({ id, status: "stored" });
  }
  if (method === "GET" && path === "/v1/memory") {
    const url = new URL(request.url);
    const q = url.searchParams.get("q");
    const agentId = url.searchParams.get("agent_id") || "default";
    const limit = parseInt(url.searchParams.get("limit") || "20");
    let results;
    if (q) {
      results = await env.DB.prepare(
        "SELECT id, agent_id, content, metadata, created_at FROM memories WHERE api_key_id = ? AND agent_id = ? AND content LIKE ? ORDER BY created_at DESC LIMIT ?"
      ).bind(keyId, agentId, `%${q}%`, limit).all();
    } else {
      results = await env.DB.prepare(
        "SELECT id, agent_id, content, metadata, created_at FROM memories WHERE api_key_id = ? AND agent_id = ? ORDER BY created_at DESC LIMIT ?"
      ).bind(keyId, agentId, limit).all();
    }
    return json({ memories: results.results });
  }
  if (method === "DELETE" && path.startsWith("/v1/memory/")) {
    const id = path.split("/").pop();
    await env.DB.prepare("DELETE FROM memories WHERE id = ? AND api_key_id = ?").bind(id, keyId).run();
    return json({ status: "deleted" });
  }
  return errorResponse("Not found", 404);
}
__name(handleMemory, "handleMemory");
async function handleSignup(request, env) {
  if (request.method !== "POST") return errorResponse("POST required", 405);
  const body = await request.json();
  if (!body.email) return errorResponse("email is required", 400);
  const existing = await env.DB.prepare("SELECT id FROM api_keys WHERE email = ? AND active = 1").bind(body.email).first();
  if (existing) return errorResponse("Email already has an API key. Contact support to recover it.", 409);
  const key = generateKey();
  const hash = await hashKey(key);
  const id = crypto.randomUUID();
  const tier = "free";
  const limits = TIER_LIMITS[tier];
  await env.DB.prepare(
    "INSERT INTO api_keys (id, key_hash, name, email, tier, daily_limit, monthly_limit) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, hash, body.name || "unnamed", body.email, tier, limits.daily, limits.monthly).run();
  return json({ id, key, tier, daily_limit: limits.daily, monthly_limit: limits.monthly, message: "Save your API key \u2014 it cannot be recovered." });
}
__name(handleSignup, "handleSignup");
async function handleKeys(request, env, path) {
  const adminKey = request.headers.get("X-Admin-Key");
  if (adminKey !== env.ADMIN_KEY) return errorResponse("Unauthorized", 401);
  if (request.method === "POST" && path === "/admin/keys") {
    const body = await request.json();
    const key = generateKey();
    const hash = await hashKey(key);
    const id = crypto.randomUUID();
    const tier = body.tier || "free";
    const limits = TIER_LIMITS[tier] || TIER_LIMITS.free;
    await env.DB.prepare(
      "INSERT INTO api_keys (id, key_hash, name, email, tier, daily_limit, monthly_limit) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, hash, body.name || "unnamed", body.email || null, tier, limits.daily, limits.monthly).run();
    return json({ id, key, tier, daily_limit: limits.daily, monthly_limit: limits.monthly });
  }
  if (request.method === "GET" && path === "/admin/keys") {
    const keys = await env.DB.prepare("SELECT id, name, email, tier, daily_limit, monthly_limit, created_at, active FROM api_keys ORDER BY created_at DESC").all();
    return json({ keys: keys.results });
  }
  if (request.method === "GET" && path === "/admin/usage") {
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const stats = await env.DB.prepare(`
      SELECT api_key_id, model, provider, COUNT(*) as requests,
        SUM(input_tokens) as total_input, SUM(output_tokens) as total_output,
        SUM(cached) as cache_hits, AVG(latency_ms) as avg_latency
      FROM usage_log WHERE created_at >= ? GROUP BY api_key_id, model
    `).bind(today).all();
    return json({ date: today, usage: stats.results });
  }
  return errorResponse("Not found", 404);
}
__name(handleKeys, "handleKeys");
async function handleStripeWebhook(request, env) {
  const body = await request.text();
  const event = JSON.parse(body);
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const email = session.customer_email;
    const tier = session.metadata?.tier || "pro";
    await env.DB.prepare(
      "UPDATE api_keys SET tier = ?, daily_limit = ?, monthly_limit = ?, stripe_customer_id = ? WHERE email = ?"
    ).bind(tier, TIER_LIMITS[tier].daily, TIER_LIMITS[tier].monthly, session.customer, email).run();
  }
  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object;
    await env.DB.prepare(
      "UPDATE api_keys SET tier = ?, daily_limit = ?, monthly_limit = ? WHERE stripe_customer_id = ?"
    ).bind("free", TIER_LIMITS.free.daily, TIER_LIMITS.free.monthly, sub.customer).run();
  }
  return json({ received: true });
}
__name(handleStripeWebhook, "handleStripeWebhook");
var index_default = {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS });
    }
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/" || path === "/health") {
      return json({
        service: "BlackRoad AI Gateway",
        version: "1.0.0",
        status: "operational",
        models: Object.keys(MODEL_ROUTES),
        endpoints: {
          chat: "POST /v1/chat/completions",
          models: "GET /v1/models",
          memory_store: "POST /v1/memory",
          memory_search: "GET /v1/memory?q=...",
          memory_delete: "DELETE /v1/memory/:id",
          usage: "GET /v1/usage"
        },
        pricing: {
          free: "100 requests/day, 1000/month",
          pro: "$19/month \u2014 5000 requests/day",
          enterprise: "$99/month \u2014 100K requests/day"
        }
      });
    }
    if (path === "/v1/models" && request.method === "GET") {
      const models = Object.entries(MODEL_ROUTES).map(([id, r]) => ({
        id,
        object: "model",
        owned_by: r.provider,
        created: 0
      }));
      return json({ object: "list", data: models });
    }
    if (path === "/v1/signup" && request.method === "POST") {
      return handleSignup(request, env);
    }
    if (path === "/webhook/stripe" && request.method === "POST") {
      return handleStripeWebhook(request, env);
    }
    if (path.startsWith("/admin/")) {
      return handleKeys(request, env, path);
    }
    const auth = await authenticate(request, env);
    if (!auth) {
      return errorResponse("Invalid API key. Get one at gateway.blackroad.io", 401);
    }
    if (path === "/v1/usage" && request.method === "GET") {
      const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const month = today.slice(0, 7);
      const daily = await env.DB.prepare(
        "SELECT COUNT(*) as c FROM usage_log WHERE api_key_id = ? AND created_at >= ?"
      ).bind(auth.id, today).first();
      const monthly = await env.DB.prepare(
        "SELECT COUNT(*) as c FROM usage_log WHERE api_key_id = ? AND created_at >= ?"
      ).bind(auth.id, month + "-01").first();
      const limits = TIER_LIMITS[auth.tier] || TIER_LIMITS.free;
      return json({
        tier: auth.tier,
        daily: { used: daily?.c || 0, limit: limits.daily },
        monthly: { used: monthly?.c || 0, limit: limits.monthly }
      });
    }
    if (path.startsWith("/v1/memory")) {
      return handleMemory(request, env, auth.id, path);
    }
    if (path === "/v1/chat/completions" && request.method === "POST") {
      const rateCheck = await checkRateLimit(env, auth.id, auth.tier);
      if (!rateCheck.ok) {
        return json({
          error: { message: `Rate limit exceeded. ${rateCheck.remaining} requests remaining. Upgrade at gateway.blackroad.io`, type: "rate_limit_error" }
        }, 429);
      }
      const body = await request.json();
      if (!body.messages?.length) {
        return errorResponse("messages is required", 400);
      }
      if (!body.model) body.model = "auto";
      const ck = await cacheKey(body);
      const cached = await env.CACHE.get(ck);
      if (cached && body.temperature === 0) {
        await env.DB.prepare(
          "INSERT INTO usage_log (api_key_id, model, provider, cached, status) VALUES (?, ?, ?, 1, 200)"
        ).bind(auth.id, body.model, "cache").run();
        return new Response(cached, { headers: { "Content-Type": "application/json", "X-Cache": "HIT", ...CORS } });
      }
      const start = Date.now();
      const { response, provider, model } = await routeRequest(body, env);
      const latency = Date.now() - start;
      if (!response.ok) {
        const errBody = await response.text();
        await env.DB.prepare(
          "INSERT INTO usage_log (api_key_id, model, provider, latency_ms, status) VALUES (?, ?, ?, ?, ?)"
        ).bind(auth.id, model, provider, latency, response.status).run();
        return new Response(errBody, { status: response.status, headers: { "Content-Type": "application/json", ...CORS } });
      }
      let data;
      if (provider === "ollama") {
        data = await response.json();
      } else {
        const raw = await response.json();
        data = provider === "anthropic" ? normalizeAnthropicResponse(raw, model) : raw;
      }
      const inputTokens = data.usage?.prompt_tokens || 0;
      const outputTokens = data.usage?.completion_tokens || 0;
      await env.DB.prepare(
        "INSERT INTO usage_log (api_key_id, model, provider, input_tokens, output_tokens, latency_ms, status) VALUES (?, ?, ?, ?, ?, ?, 200)"
      ).bind(auth.id, model, provider, inputTokens, outputTokens, latency).run();
      const responseBody = JSON.stringify(data);
      if (body.temperature === 0) {
        await env.CACHE.put(ck, responseBody, { expirationTtl: 3600 });
      }
      return new Response(responseBody, {
        headers: { "Content-Type": "application/json", "X-Cache": "MISS", "X-Provider": provider, "X-Latency": `${latency}ms`, ...CORS }
      });
    }
    return errorResponse("Not found. See / for available endpoints.", 404);
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

