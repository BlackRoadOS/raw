var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var VERSION = "2.0.0";
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization" };
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...CORS } });
}
__name(json, "json");
var ONBOARD_STEPS = [
  { id: "account", name: "Create Account", desc: "Email + password on auth.blackroad.io", service: "auth", required: true, guide: `## Create Your Account

1. Go to auth.blackroad.io
2. Click "Sign Up"
3. Enter email and password (8+ chars)
4. You'll get a JWT token for all services

**Expected result:** You can sign in and see your profile.` },
  { id: "profile", name: "Set Up Profile", desc: "Name, avatar, preferences", service: "auth", required: true, guide: "## Set Up Your Profile\n\n1. Sign in at auth.blackroad.io\n2. Update your name and metadata\n3. Your profile is shared across all BlackRoad services\n\n**Expected result:** Your name shows in the dashboard." },
  { id: "explore", name: "Explore Apps", desc: "See what BlackRoad offers via CrossRoads", service: "crossroads", required: false, guide: '## Explore the Platform\n\n1. Visit crossroads.blackroad.io\n2. Type what you want to do\n3. CrossRoads routes you to the right app\n4. Try: "I want to chat with an agent"\n\n**Expected result:** You find and use 3+ apps.' },
  { id: "code", name: "First Project", desc: "Create or clone a repo on RoadCode", service: "roadcode", required: false, guide: "## Your First Project\n\n1. Visit roadcode.blackroad.io\n2. Create a new repository\n3. Push your first commit\n\n**Expected result:** Your repo is live on RoadCode." },
  { id: "chat", name: "Meet the Agents", desc: "Say hello on RoundTrip", service: "roundtrip", required: false, guide: "## Meet Your Agents\n\n1. Visit roundtrip.blackroad.io\n2. Pick an agent from the list\n3. Say hello \u2014 they'll respond!\n4. Try asking them about BlackRoad\n\n**Expected result:** You have a conversation with an agent." },
  { id: "run", name: "Run Some Code", desc: "Execute code on ByPass", service: "bypass", required: false, guide: "## Run Code Instantly\n\n1. Visit bypass.blackroad.io\n2. Paste JavaScript, Python, or SQL\n3. Click Run\n4. See the output immediately\n\n**Expected result:** Code executes and shows output." },
  { id: "deploy", name: "Deploy Something", desc: "Ship to production via Express", service: "express", required: false, guide: "## Deploy to Production\n\n1. Visit express.blackroad.io\n2. Choose a project and target node\n3. Select deploy type\n4. Click Deploy\n\n**Expected result:** Your project is queued for deployment." }
];
var PLANS = [
  { id: "free", name: "Free", price: 0, features: ["5 repos", "1 agent", "ByPass sandbox", "Community support"] },
  { id: "builder", name: "Builder", price: 29, features: ["Unlimited repos", "10 agents", "Express deploys", "Email support", "RoadSearch"] },
  { id: "fleet", name: "Fleet", price: 99, features: ["Everything in Builder", "62 agents", "Priority deploys", "API access", "Signal events", "Detour flags"] },
  { id: "enterprise", name: "Enterprise", price: 299, features: ["Everything in Fleet", "Custom agents", "Dedicated nodes", "SLA", "Phone support", "SSO/SAML"] }
];
async function ensureTables(db) {
  if (!db) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS onboarding (user_id TEXT, step TEXT, completed INTEGER, timestamp TEXT, PRIMARY KEY (user_id, step))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS welcome_records (id TEXT PRIMARY KEY, email TEXT, name TEXT, created_at TEXT DEFAULT (datetime('now')))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS plan_selections (id TEXT PRIMARY KEY, user_id TEXT, plan_id TEXT, created_at TEXT DEFAULT (datetime('now')))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS referrals (id TEXT PRIMARY KEY, referrer_handle TEXT NOT NULL, referee_email TEXT NOT NULL, signed_up INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')))`)
  ]);
}
__name(ensureTables, "ensureTables");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const db = env?.DB;
    if (path === "/api/health") return json({ status: "alive", service: "ramp", version: VERSION, steps: ONBOARD_STEPS.length, plans: PLANS.length });
    if (path === "/api/steps") return json({ steps: ONBOARD_STEPS });
    if (path === "/api/plans") return json({ plans: PLANS });
    const guideMatch = path.match(/^\/api\/steps\/([^/]+)\/guide$/);
    if (guideMatch) {
      const step = ONBOARD_STEPS.find((s) => s.id === guideMatch[1]);
      if (!step) return json({ error: "Step not found" }, 404);
      return json({ step: step.id, name: step.name, guide: step.guide });
    }
    if (path === "/api/start" && request.method === "POST") {
      const body = await request.json();
      const { email, name, password } = body;
      if (!email || !password) return json({ error: "email and password required" }, 400);
      let account = null;
      try {
        const r = await fetch("https://auth.blackroad.io/api/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, name: name || "", password }), signal: AbortSignal.timeout(1e4) });
        account = await r.json();
      } catch (e) {
        return json({ error: `Auth service: ${e.message}` }, 502);
      }
      try {
        await fetch("https://signal.blackroad.io/api/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ channel: "onboarding", event: "user.signup", data: { email, name }, source: "ramp" }), signal: AbortSignal.timeout(3e3) });
      } catch {
      }
      try {
        await fetch("https://roundtrip.blackroad.io/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ agent: "hestia", message: `New user joined: ${name || email}. Welcome them!`, channel: "general" }), signal: AbortSignal.timeout(5e3) });
      } catch {
      }
      return json({ ok: true, account, next_steps: ONBOARD_STEPS, welcome: `Welcome to BlackRoad, ${name || email}! Your agents are ready.` });
    }
    if (path === "/api/welcome" && request.method === "POST") {
      const body = await request.json();
      if (!body.email) return json({ error: "email required" }, 400);
      if (db) {
        await ensureTables(db);
        await db.prepare("INSERT OR IGNORE INTO welcome_records (id, email, name) VALUES (?, ?, ?)").bind(crypto.randomUUID().slice(0, 8), body.email, body.name || "").run();
      }
      return json({ ok: true, message: `Welcome ${body.name || body.email}! Start with step 1: Create your account.`, next: "/api/steps/account/guide" });
    }
    if (path === "/api/select-plan" && request.method === "POST") {
      const body = await request.json();
      if (!body.user_id || !body.plan_id) return json({ error: "user_id and plan_id required" }, 400);
      const plan = PLANS.find((p) => p.id === body.plan_id);
      if (!plan) return json({ error: "Invalid plan" }, 400);
      if (db) {
        await ensureTables(db);
        await db.prepare("INSERT INTO plan_selections (id, user_id, plan_id) VALUES (?, ?, ?)").bind(crypto.randomUUID().slice(0, 8), body.user_id, body.plan_id).run();
      }
      if (plan.price > 0) {
        return json({ ok: true, plan: plan.name, redirect: `https://pay.blackroad.io/checkout?plan=${plan.id}` });
      }
      return json({ ok: true, plan: plan.name, message: "Free plan activated!" });
    }
    if (path === "/api/referral" && request.method === "POST") {
      const body = await request.json();
      if (!body.referrer_handle || !body.referee_email) return json({ error: "referrer_handle and referee_email required" }, 400);
      if (db) {
        await ensureTables(db);
        await db.prepare("INSERT INTO referrals (id, referrer_handle, referee_email) VALUES (?, ?, ?)").bind(crypto.randomUUID().slice(0, 8), body.referrer_handle, body.referee_email).run();
      }
      return json({ ok: true });
    }
    const referralMatch = path.match(/^\/api\/referral\/([^/]+)$/);
    if (referralMatch && request.method === "GET") {
      const handle = decodeURIComponent(referralMatch[1]);
      if (!db) return json({ referrals: 0 });
      await ensureTables(db);
      const r = await db.prepare("SELECT COUNT(*) as total, SUM(signed_up) as converted FROM referrals WHERE referrer_handle = ?").bind(handle).first();
      return json({ handle, total: r?.total || 0, converted: r?.converted || 0 });
    }
    if (path === "/api/progress" && request.method === "POST") {
      const body = await request.json();
      const { user_id, step, completed } = body;
      if (!user_id || !step) return json({ error: "user_id and step required" }, 400);
      if (db) {
        await ensureTables(db);
        await db.prepare("INSERT OR REPLACE INTO onboarding (user_id, step, completed, timestamp) VALUES (?, ?, ?, datetime('now'))").bind(user_id, step, completed ? 1 : 0).run();
      }
      return json({ ok: true, user_id, step, completed });
    }
    if (path === "/api/progress") {
      const userId = url.searchParams.get("user_id");
      if (!userId) return json({ error: "user_id param required" }, 400);
      if (!db) return json({ steps: [], completed: 0 });
      await ensureTables(db);
      const r = await db.prepare("SELECT step, completed FROM onboarding WHERE user_id = ?").bind(userId).all();
      const done = (r.results || []).filter((s) => s.completed).map((s) => s.step);
      return json({ user_id: userId, completed: done, total: ONBOARD_STEPS.length, percent: Math.round(done.length / ONBOARD_STEPS.length * 100) });
    }
    if (path === "/api/certificate") {
      const userId = url.searchParams.get("user_id");
      if (!userId) return json({ error: "user_id param required" }, 400);
      if (!db) return json({ error: "no database" }, 500);
      await ensureTables(db);
      const r = await db.prepare("SELECT step FROM onboarding WHERE user_id = ? AND completed = 1").bind(userId).all();
      const done = (r.results || []).map((s) => s.step);
      const required = ONBOARD_STEPS.filter((s) => s.required).map((s) => s.id);
      const allRequired = required.every((s) => done.includes(s));
      if (!allRequired) return json({ error: "Not all required steps completed", completed: done, required });
      return json({ certificate: true, user_id: userId, completed_steps: done.length, total_steps: ONBOARD_STEPS.length, date: (/* @__PURE__ */ new Date()).toISOString(), message: "Congratulations! You have completed BlackRoad onboarding." });
    }
    return json({ service: "Ramp \u2014 Onboarding", version: VERSION, endpoints: {
      "POST /api/start": "Create account",
      "GET /api/steps": "Steps",
      "GET /api/plans": "Plans",
      "GET /api/steps/:id/guide": "Step guide",
      "POST /api/welcome": "Welcome record",
      "POST /api/select-plan": "Select plan",
      "POST /api/referral": "Create referral",
      "GET /api/referral/:handle": "Referral stats",
      "POST/GET /api/progress": "Track progress",
      "GET /api/certificate": "Completion certificate"
    } });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

