var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.ts
var SessionDO = class {
  constructor(state) {
    this.state = state;
  }
  static {
    __name(this, "SessionDO");
  }
  async fetch() {
    return new Response("deprecated", { status: 410 });
  }
};
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS }
  });
}
__name(json, "json");
async function verifyClerkSession(request, env) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  try {
    const res = await fetch("https://api.clerk.com/v1/sessions/verify", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.CLERK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ token })
    });
    if (!res.ok) {
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload.exp && payload.exp < Date.now() / 1e3) return null;
      return { userId: payload.sub, email: payload.email || "" };
    }
    const session = await res.json();
    return { userId: session.user_id, email: "" };
  } catch {
    return null;
  }
}
__name(verifyClerkSession, "verifyClerkSession");
async function stripeRequest(env, method, path, body) {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      "Authorization": `Basic ${btoa(env.STRIPE_SECRET_KEY + ":")}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: body ? new URLSearchParams(body).toString() : void 0
  });
  return res.json();
}
__name(stripeRequest, "stripeRequest");
async function verifyStripeSignature(request, env) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return null;
  const body = await request.text();
  const parts = signature.split(",").reduce((acc, part) => {
    const [key2, val] = part.split("=");
    acc[key2] = val;
    return acc;
  }, {});
  const timestamp = parts["t"];
  const sig = parts["v1"];
  if (!timestamp || !sig) return null;
  if (Math.abs(Date.now() / 1e3 - parseInt(timestamp)) > 300) return null;
  const payload = `${timestamp}.${body}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.STRIPE_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const expected = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  const expectedHex = [...new Uint8Array(expected)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expectedHex !== sig) return null;
  return JSON.parse(body);
}
__name(verifyStripeSignature, "verifyStripeSignature");
async function sfRequest(env, method, path, body) {
  const token = await env.CACHE.get("sf_access_token");
  if (!token) return { error: "No Salesforce token cached. Run /auth/salesforce to connect." };
  const res = await fetch(`${env.SALESFORCE_INSTANCE_URL}/services/data/v60.0${path}`, {
    method,
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : void 0
  });
  return res.json();
}
__name(sfRequest, "sfRequest");
async function handleClerkWebhook(request, env) {
  const body = await request.json();
  const type = body.type;
  const data = body.data;
  if (type === "user.created") {
    const email = data.email_addresses?.[0]?.email_address;
    const name = `${data.first_name || ""} ${data.last_name || ""}`.trim();
    const clerkId = data.id;
    const customer = await stripeRequest(env, "POST", "/customers", {
      email: email || "",
      name,
      "metadata[clerk_id]": clerkId
    });
    await env.DB.prepare(
      "INSERT INTO users (clerk_id, stripe_customer_id, email, name, plan, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(clerkId, customer.id, email, name, "free", "", (/* @__PURE__ */ new Date()).toISOString()).run();
    await env.USERS.put(clerkId, JSON.stringify({
      clerkId,
      stripeCustomerId: customer.id,
      email,
      name,
      plan: "free"
    }));
    await sfRequest(env, "POST", "/sobjects/Contact", {
      Email: email,
      FirstName: data.first_name,
      LastName: data.last_name || "Unknown",
      Description: `Clerk: ${clerkId} | Stripe: ${customer.id}`
    });
    return json({ ok: true, stripeCustomerId: customer.id });
  }
  if (type === "user.updated") {
    const clerkId = data.id;
    const email = data.email_addresses?.[0]?.email_address;
    const name = `${data.first_name || ""} ${data.last_name || ""}`.trim();
    const cached = await env.USERS.get(clerkId, "json");
    if (cached?.stripeCustomerId) {
      await stripeRequest(env, "POST", `/customers/${cached.stripeCustomerId}`, { email: email || "", name });
    }
    return json({ ok: true });
  }
  if (type === "user.deleted") {
    const clerkId = data.id;
    await env.USERS.delete(clerkId);
    await env.DB.prepare("DELETE FROM users WHERE clerk_id = ?").bind(clerkId).run();
    return json({ ok: true });
  }
  return json({ ok: true, ignored: type });
}
__name(handleClerkWebhook, "handleClerkWebhook");
async function handleStripeWebhook(request, env) {
  const event = await verifyStripeSignature(request, env);
  if (!event) return json({ error: "Invalid signature" }, 401);
  const obj = event.data.object;
  switch (event.type) {
    case "checkout.session.completed": {
      const clerkId = obj.metadata?.clerk_id || obj.client_reference_id;
      if (clerkId && obj.subscription) {
        const sub = await stripeRequest(env, "GET", `/subscriptions/${obj.subscription}`);
        const priceId = sub.items?.data?.[0]?.price?.id;
        const plan = priceId?.includes("pro") ? "pro" : priceId === env.STRIPE_PRO_MONTHLY || priceId === env.STRIPE_PRO_ANNUAL ? "pro" : priceId === env.STRIPE_ENTERPRISE_MONTHLY || priceId === env.STRIPE_ENTERPRISE_ANNUAL ? "enterprise" : "pro";
        await env.DB.prepare("UPDATE users SET plan = ?, stripe_subscription_id = ? WHERE clerk_id = ?").bind(plan, obj.subscription, clerkId).run();
        await env.SUBSCRIPTIONS.put(clerkId, JSON.stringify({ plan, subscriptionId: obj.subscription, status: "active" }));
        await fetch(`https://api.clerk.com/v1/users/${clerkId}/metadata`, {
          method: "PATCH",
          headers: { "Authorization": `Bearer ${env.CLERK_SECRET_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ public_metadata: { plan, stripe_subscription_id: obj.subscription } })
        });
      }
      break;
    }
    case "customer.subscription.updated": {
      const customerId = obj.customer;
      const status = obj.status;
      const user = await env.DB.prepare("SELECT clerk_id FROM users WHERE stripe_customer_id = ?").bind(customerId).first();
      if (user) {
        const plan = status === "active" ? obj.items?.data?.[0]?.price?.lookup_key?.includes("enterprise") ? "enterprise" : "pro" : "free";
        await env.DB.prepare("UPDATE users SET plan = ? WHERE clerk_id = ?").bind(plan, user.clerk_id).run();
        await env.SUBSCRIPTIONS.put(user.clerk_id, JSON.stringify({ plan, subscriptionId: obj.id, status }));
      }
      break;
    }
    case "customer.subscription.deleted": {
      const customerId = obj.customer;
      const user = await env.DB.prepare("SELECT clerk_id FROM users WHERE stripe_customer_id = ?").bind(customerId).first();
      if (user) {
        await env.DB.prepare("UPDATE users SET plan = ? WHERE clerk_id = ?").bind("free", user.clerk_id).run();
        await env.SUBSCRIPTIONS.put(user.clerk_id, JSON.stringify({ plan: "free", subscriptionId: null, status: "canceled" }));
        await fetch(`https://api.clerk.com/v1/users/${user.clerk_id}/metadata`, {
          method: "PATCH",
          headers: { "Authorization": `Bearer ${env.CLERK_SECRET_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ public_metadata: { plan: "free", stripe_subscription_id: null } })
        });
      }
      break;
    }
    case "invoice.payment_failed": {
      const customerId = obj.customer;
      const user = await env.DB.prepare("SELECT clerk_id, email FROM users WHERE stripe_customer_id = ?").bind(customerId).first();
      if (user) {
        await env.DB.prepare(
          "INSERT INTO events (type, clerk_id, data, created_at) VALUES (?, ?, ?, ?)"
        ).bind("payment_failed", user.clerk_id, JSON.stringify(obj), (/* @__PURE__ */ new Date()).toISOString()).run();
      }
      break;
    }
  }
  return json({ ok: true, type: event.type });
}
__name(handleStripeWebhook, "handleStripeWebhook");
async function handleBilling(request, env, path, user) {
  if (path === "/billing/status") {
    const sub = await env.SUBSCRIPTIONS.get(user.userId, "json");
    const dbUser = await env.DB.prepare("SELECT * FROM users WHERE clerk_id = ?").bind(user.userId).first();
    return json({ plan: sub?.plan || dbUser?.plan || "free", subscription: sub });
  }
  if (path === "/billing/checkout" && request.method === "POST") {
    const body = await request.json();
    const priceId = body.priceId || env.STRIPE_PRO_MONTHLY;
    let dbUser = await env.DB.prepare("SELECT stripe_customer_id FROM users WHERE clerk_id = ?").bind(user.userId).first();
    let customerId = dbUser?.stripe_customer_id;
    if (!customerId) {
      const customer = await stripeRequest(env, "POST", "/customers", {
        email: user.email,
        "metadata[clerk_id]": user.userId
      });
      customerId = customer.id;
      await env.DB.prepare("UPDATE users SET stripe_customer_id = ? WHERE clerk_id = ?").bind(customerId, user.userId).run();
    }
    const session = await stripeRequest(env, "POST", "/checkout/sessions", {
      customer: customerId,
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": "1",
      mode: "subscription",
      success_url: "https://blackroad.io/dashboard?checkout=success",
      cancel_url: "https://blackroad.io/pricing?checkout=canceled",
      client_reference_id: user.userId,
      "metadata[clerk_id]": user.userId,
      "subscription_data[trial_period_days]": "14"
    });
    return json({ url: session.url, sessionId: session.id });
  }
  if (path === "/billing/portal" && request.method === "POST") {
    const dbUser = await env.DB.prepare("SELECT stripe_customer_id FROM users WHERE clerk_id = ?").bind(user.userId).first();
    if (!dbUser?.stripe_customer_id) return json({ error: "No billing account" }, 404);
    const session = await stripeRequest(env, "POST", "/billing_portal/sessions", {
      customer: dbUser.stripe_customer_id,
      return_url: "https://blackroad.io/dashboard"
    });
    return json({ url: session.url });
  }
  if (path === "/billing/prices") {
    return json({
      pro: { monthly: env.STRIPE_PRO_MONTHLY, annual: env.STRIPE_PRO_ANNUAL },
      enterprise: { monthly: env.STRIPE_ENTERPRISE_MONTHLY, annual: env.STRIPE_ENTERPRISE_ANNUAL }
    });
  }
  return json({ error: "Not found" }, 404);
}
__name(handleBilling, "handleBilling");
async function handleAI(request, env, path) {
  if (path === "/ai/generate" && request.method === "POST") {
    const body = await request.json();
    const model = body.model || "llama3.2";
    const prompt = body.prompt || "";
    const piEndpoints = [
      "https://ai.blackroad.io",
      // Cecilia tunnel
      "https://octavia.blackroad.io"
      // Octavia tunnel
    ];
    for (const endpoint of piEndpoints) {
      try {
        const res = await fetch(`${endpoint}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt, stream: false }),
          signal: AbortSignal.timeout(3e4)
        });
        if (res.ok) {
          const data = await res.json();
          return json(data);
        }
      } catch {
        continue;
      }
    }
    const hfRes = await fetch("https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.HUGGINGFACE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 512 } })
    });
    const hfData = await hfRes.json();
    return json({ response: Array.isArray(hfData) ? hfData[0]?.generated_text : hfData, source: "huggingface" });
  }
  if (path === "/ai/models") {
    const models = await env.CACHE.get("ai_models", "json");
    if (models) return json(models);
    try {
      const res = await fetch("https://ai.blackroad.io/api/tags", { signal: AbortSignal.timeout(5e3) });
      if (res.ok) {
        const data = await res.json();
        await env.CACHE.put("ai_models", JSON.stringify(data), { expirationTtl: 300 });
        return json(data);
      }
    } catch {
    }
    return json({ models: [], source: "none", message: "Pi fleet unreachable" });
  }
  return json({ error: "Not found" }, 404);
}
__name(handleAI, "handleAI");
async function handleInfra(request, env, path) {
  if (path === "/infra/status") {
    const nodes = ["alice", "cecilia", "octavia", "aria", "lucidia"];
    const results = {};
    await Promise.allSettled(nodes.map(async (node) => {
      try {
        const res = await fetch(`https://${node}.blackroad.io/health`, { signal: AbortSignal.timeout(5e3) });
        results[node] = { status: res.ok ? "up" : "down", code: res.status };
      } catch {
        results[node] = { status: "unreachable" };
      }
    }));
    return json({ nodes: results, timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  }
  if (path === "/infra/droplets") {
    const res = await fetch("https://api.digitalocean.com/v2/droplets", {
      headers: { "Authorization": `Bearer ${env.DO_API_TOKEN}` }
    });
    const data = await res.json();
    return json(data.droplets?.map((d) => ({
      id: d.id,
      name: d.name,
      status: d.status,
      ip: d.networks?.v4?.find((n) => n.type === "public")?.ip_address,
      region: d.region?.slug,
      memory: d.memory,
      vcpus: d.vcpus
    })) || []);
  }
  return json({ error: "Not found" }, 404);
}
__name(handleInfra, "handleInfra");
async function handleData(request, env, path, user) {
  if (path === "/data/me") {
    const dbUser = await env.DB.prepare("SELECT * FROM users WHERE clerk_id = ?").bind(user.userId).first();
    return json(dbUser || { error: "User not found" });
  }
  if (path === "/data/events") {
    const events = await env.DB.prepare("SELECT * FROM events WHERE clerk_id = ? ORDER BY created_at DESC LIMIT 50").bind(user.userId).all();
    return json(events.results);
  }
  return json({ error: "Not found" }, 404);
}
__name(handleData, "handleData");
async function handleScheduled(env) {
  const nodes = ["alice", "cecilia", "octavia", "aria", "lucidia"];
  const health = {};
  await Promise.allSettled(nodes.map(async (node) => {
    try {
      const res = await fetch(`https://${node}.blackroad.io/health`, { signal: AbortSignal.timeout(5e3) });
      health[node] = res.ok ? "up" : "down";
    } catch {
      health[node] = "unreachable";
    }
  }));
  await env.CACHE.put("fleet_health", JSON.stringify({ nodes: health, timestamp: (/* @__PURE__ */ new Date()).toISOString() }), { expirationTtl: 600 });
}
__name(handleScheduled, "handleScheduled");
var index_default = {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS });
    }
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/" || path === "/health") {
      return json({
        service: "blackroad-api-gateway",
        status: "ok",
        version: "1.0.0",
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    if (path === "/billing/prices") return handleBilling(request, env, path, { userId: "", email: "" });
    if (path === "/webhooks/clerk") return handleClerkWebhook(request, env);
    if (path === "/webhooks/stripe") return handleStripeWebhook(request, env);
    const apiKey = request.headers.get("X-API-Key");
    if (apiKey) {
      const keyData = await env.API_KEYS.get(apiKey, "json");
      if (keyData) {
        if (path.startsWith("/ai/")) return handleAI(request, env, path);
        if (path.startsWith("/infra/")) return handleInfra(request, env, path);
      }
    }
    const user = await verifyClerkSession(request, env);
    if (!user) return json({ error: "Unauthorized" }, 401);
    if (path.startsWith("/billing/")) return handleBilling(request, env, path, user);
    if (path.startsWith("/ai/")) return handleAI(request, env, path);
    if (path.startsWith("/infra/")) return handleInfra(request, env, path);
    if (path.startsWith("/data/")) return handleData(request, env, path, user);
    return json({ error: "Not found", routes: ["/health", "/billing/*", "/ai/*", "/infra/*", "/data/*", "/webhooks/*"] }, 404);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(handleScheduled(env));
  }
};
export {
  SessionDO,
  index_default as default
};
//# sourceMappingURL=index.js.map

