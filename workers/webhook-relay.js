var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var SLACK_CHANNELS = {
  "ci-cd-alerts": "C0A2X3GVBPE",
  "dev-general": "C0A2X31NGLU",
  "security": "C0A2REP0B2S"
};
function formatGitHubEvent(event, payload) {
  switch (event) {
    case "push": {
      const branch = (payload.ref || "").replace("refs/heads/", "");
      const commits = payload.commits || [];
      const repo = payload.repository?.full_name || "?";
      return {
        channel: "ci-cd-alerts",
        text: `*Push to ${repo}* (${branch})
${commits.length} commit(s) by ${payload.pusher?.name || "?"}
` + commits.slice(0, 3).map((c) => `  \`${c.id?.slice(0, 7)}\` ${c.message?.split("\n")[0]}`).join("\n")
      };
    }
    case "pull_request": {
      const pr = payload.pull_request || {};
      const action = payload.action;
      const repo = payload.repository?.full_name || "?";
      return {
        channel: "ci-cd-alerts",
        text: `*PR ${action}* on ${repo}: <${pr.html_url}|#${pr.number} ${pr.title}>` + (action === "opened" ? `
By ${pr.user?.login} \u2014 ${pr.additions || 0}+ ${pr.deletions || 0}-` : "")
      };
    }
    case "issues": {
      const issue = payload.issue || {};
      const repo = payload.repository?.full_name || "?";
      return {
        channel: "dev-general",
        text: `*Issue ${payload.action}* on ${repo}: <${issue.html_url}|#${issue.number} ${issue.title}>`
      };
    }
    case "create":
    case "delete": {
      const repo = payload.repository?.full_name || "?";
      return {
        channel: "ci-cd-alerts",
        text: `*${event}* ${payload.ref_type} \`${payload.ref}\` on ${repo}`
      };
    }
    case "release": {
      const rel = payload.release || {};
      const repo = payload.repository?.full_name || "?";
      return {
        channel: "ci-cd-alerts",
        text: `*Release ${payload.action}* on ${repo}: <${rel.html_url}|${rel.tag_name}> ${rel.name || ""}`
      };
    }
    case "repository": {
      return {
        channel: "dev-general",
        text: `*Repo ${payload.action}*: <${payload.repository?.html_url}|${payload.repository?.full_name}>${payload.repository?.description ? ` \u2014 ${payload.repository.description}` : ""}`
      };
    }
    case "member":
    case "membership": {
      return {
        channel: "security",
        text: `*${event} ${payload.action}*: ${payload.member?.login || payload.user?.login || "?"} on ${payload.repository?.full_name || payload.organization?.login || "?"}`
      };
    }
    case "secret_scanning_alert": {
      return {
        channel: "security",
        text: `*SECRET DETECTED* on ${payload.repository?.full_name}: ${payload.alert?.secret_type || "unknown type"} \u2014 ${payload.action}`
      };
    }
    default:
      return {
        channel: "ci-cd-alerts",
        text: `*GitHub ${event}*: ${payload.action || "triggered"} on ${payload.repository?.full_name || payload.organization?.login || "?"}`
      };
  }
}
__name(formatGitHubEvent, "formatGitHubEvent");
function formatStripeEvent(payload) {
  const type = payload.type || "unknown";
  const obj = payload.data?.object || {};
  let text = `*Stripe: ${type}*`;
  if (type.startsWith("customer.subscription")) {
    text += `
Customer: ${obj.customer}
Status: ${obj.status}`;
  } else if (type.startsWith("payment_intent")) {
    text += `
Amount: $${(obj.amount || 0) / 100}
Status: ${obj.status}`;
  } else if (type.startsWith("invoice")) {
    text += `
Amount: $${(obj.amount_due || 0) / 100}
Status: ${obj.status}`;
  }
  return { channel: "ci-cd-alerts", text };
}
__name(formatStripeEvent, "formatStripeEvent");
async function postToSlack(env, channel, text) {
  if (!env.SLACK_BOT_TOKEN) return;
  const channelId = SLACK_CHANNELS[channel] || SLACK_CHANNELS["ci-cd-alerts"];
  await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: { "Authorization": `Bearer ${env.SLACK_BOT_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ channel: channelId, text, unfurl_links: false })
  });
}
__name(postToSlack, "postToSlack");
async function logToD1(env, source, event, payload) {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      "INSERT INTO webhook_events (source, event, payload, created_at) VALUES (?, ?, ?, ?)"
    ).bind(source, event, JSON.stringify(payload).slice(0, 1e4), (/* @__PURE__ */ new Date()).toISOString()).run();
  } catch (e) {
    await env.DB.exec(`CREATE TABLE IF NOT EXISTS webhook_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      event TEXT NOT NULL,
      payload TEXT,
      created_at TEXT NOT NULL
    )`);
    await env.DB.prepare(
      "INSERT INTO webhook_events (source, event, payload, created_at) VALUES (?, ?, ?, ?)"
    ).bind(source, event, JSON.stringify(payload).slice(0, 1e4), (/* @__PURE__ */ new Date()).toISOString()).run();
  }
}
__name(logToD1, "logToD1");
async function verifyGitHubSignature(secret, signature, body) {
  if (!secret || !signature) return true;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
  const expected = "sha256=" + Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return expected === signature;
}
__name(verifyGitHubSignature, "verifyGitHubSignature");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "webhook-relay", routes: ["/github", "/stripe", "/clerk", "/generic"] });
    }
    if (url.pathname === "/stats" && env.DB) {
      try {
        const count = await env.DB.prepare("SELECT source, COUNT(*) as cnt FROM webhook_events GROUP BY source").all();
        return Response.json({ events: count.results });
      } catch {
        return Response.json({ events: [] });
      }
    }
    if (request.method !== "POST") {
      return Response.json({ error: "POST only" }, { status: 405 });
    }
    const body = await request.text();
    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      return Response.json({ error: "Invalid JSON" }, { status: 400 });
    }
    if (url.pathname === "/github") {
      const sig = request.headers.get("x-hub-signature-256");
      const valid = await verifyGitHubSignature(env.GITHUB_WEBHOOK_SECRET, sig, body);
      if (!valid) return Response.json({ error: "Invalid signature" }, { status: 403 });
      const event = request.headers.get("x-github-event") || "ping";
      if (event === "ping") return Response.json({ ok: true, msg: "pong" });
      const { channel, text } = formatGitHubEvent(event, payload);
      await Promise.all([
        postToSlack(env, channel, text),
        logToD1(env, "github", event, { repo: payload.repository?.full_name, action: payload.action })
      ]);
      return Response.json({ ok: true, event, channel });
    }
    if (url.pathname === "/stripe") {
      const { channel, text } = formatStripeEvent(payload);
      await Promise.all([
        postToSlack(env, channel, text),
        logToD1(env, "stripe", payload.type || "unknown", { type: payload.type })
      ]);
      return Response.json({ ok: true, type: payload.type });
    }
    if (url.pathname === "/clerk") {
      const event = payload.type || "unknown";
      const text = `*Clerk: ${event}*
User: ${payload.data?.email_addresses?.[0]?.email_address || payload.data?.id || "?"}`;
      await Promise.all([
        postToSlack(env, "security", text),
        logToD1(env, "clerk", event, payload.data)
      ]);
      return Response.json({ ok: true, event });
    }
    if (url.pathname === "/generic") {
      const source = url.searchParams.get("source") || "unknown";
      const text = `*Webhook from ${source}*: ${JSON.stringify(payload).slice(0, 500)}`;
      await Promise.all([
        postToSlack(env, "ci-cd-alerts", text),
        logToD1(env, source, "generic", payload)
      ]);
      return Response.json({ ok: true, source });
    }
    return Response.json({ error: "Unknown route", routes: ["/github", "/stripe", "/clerk", "/generic"] }, { status: 404 });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

