var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/dashboard.ts
function dashboardHTML(giteaUrl) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad Platform</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e0e0e0;font-family:-apple-system,system-ui,sans-serif;min-height:100vh}
.header{background:linear-gradient(135deg,#1a1a2e,#16213e);border-bottom:2px solid #FF1D6C;padding:1.5rem 2rem;display:flex;justify-content:space-between;align-items:center}
.header h1{font-size:1.5rem;background:linear-gradient(90deg,#FF1D6C,#F5A623);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.header .links a{color:#2979FF;text-decoration:none;margin-left:1.5rem;font-size:.9rem}
.header .links a:hover{color:#FF1D6C}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;padding:2rem;max-width:1400px;margin:0 auto}
.card{background:#111;border:1px solid #222;border-radius:12px;padding:1.5rem;transition:border-color .2s}
.card:hover{border-color:#FF1D6C}
.card h2{font-size:1.1rem;color:#F5A623;margin-bottom:1rem;display:flex;align-items:center;gap:.5rem}
.card.full{grid-column:1/-1}
.repo{display:flex;justify-content:space-between;align-items:center;padding:.6rem .8rem;border-radius:8px;margin-bottom:.4rem;background:#0d0d0d;border:1px solid #1a1a1a}
.repo:hover{border-color:#333}
.repo .name{font-weight:600;color:#e0e0e0;font-size:.9rem}
.repo .meta{font-size:.75rem;color:#666;display:flex;gap:.8rem}
.repo .lang{color:#2979FF}
.deploy{padding:.5rem .8rem;border-radius:6px;margin-bottom:.3rem;font-size:.85rem;background:#0d0d0d;border-left:3px solid #22c55e}
.deploy.deploying{border-left-color:#F5A623}
.deploy.failed{border-left-color:#ef4444}
.chat-box{background:#0d0d0d;border:1px solid #222;border-radius:8px;padding:1rem;min-height:200px;max-height:400px;overflow-y:auto;margin-bottom:1rem;font-size:.9rem}
.chat-box .msg{margin-bottom:.8rem;line-height:1.4}
.chat-box .user{color:#2979FF}
.chat-box .ai{color:#9C27B0}
.chat-input{display:flex;gap:.5rem}
.chat-input input{flex:1;background:#111;border:1px solid #333;border-radius:8px;padding:.7rem 1rem;color:#e0e0e0;font-size:.9rem}
.chat-input input:focus{outline:none;border-color:#FF1D6C}
.chat-input button{background:linear-gradient(135deg,#FF1D6C,#F5A623);border:none;border-radius:8px;padding:.7rem 1.5rem;color:#000;font-weight:700;cursor:pointer}
.stat{text-align:center;padding:1rem}
.stat .num{font-size:2.5rem;font-weight:800;background:linear-gradient(90deg,#FF1D6C,#F5A623);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.stat .label{font-size:.8rem;color:#666;margin-top:.3rem}
.stats-row{display:flex;justify-content:space-around}
.mirror-btn{background:#1a1a2e;border:1px solid #333;border-radius:8px;padding:.5rem 1rem;color:#2979FF;cursor:pointer;font-size:.85rem;margin-top:.5rem}
.mirror-btn:hover{border-color:#2979FF}
#loading{color:#666;text-align:center;padding:2rem}
</style>
</head>
<body>
<div class="header">
  <h1>\u26A1 BlackRoad Platform</h1>
  <div class="links">
    <a href="${giteaUrl}" target="_blank">Gitea</a>
    <a href="/api/health">API</a>
    <a href="/api/repos">Repos</a>
    <a href="/api/deploys">Deploys</a>
  </div>
</div>

<div class="grid">
  <div class="card">
    <h2>\u{1F4CA} Overview</h2>
    <div class="stats-row">
      <div class="stat"><div class="num" id="repo-count">-</div><div class="label">Repos</div></div>
      <div class="stat"><div class="num" id="deploy-count">-</div><div class="label">Deploys</div></div>
      <div class="stat"><div class="num" id="mirror-count">-</div><div class="label">Mirrors</div></div>
    </div>
  </div>

  <div class="card">
    <h2>\u{1F916} AI Chat</h2>
    <div class="chat-box" id="chat-box"></div>
    <div class="chat-input">
      <input type="text" id="chat-input" placeholder="Ask about any repo..." onkeydown="if(event.key==='Enter')sendChat()">
      <button onclick="sendChat()">Send</button>
    </div>
  </div>

  <div class="card">
    <h2>\u{1F4E6} Repositories</h2>
    <div id="repos"><div id="loading">Loading...</div></div>
  </div>

  <div class="card">
    <h2>\u{1F680} Recent Deploys</h2>
    <div id="deploys"><div id="loading">Loading...</div></div>
  </div>

  <div class="card full">
    <h2>\u{1F517} Mirror GitHub Repo</h2>
    <div class="chat-input">
      <input type="text" id="mirror-input" placeholder="owner/repo (e.g. blackboxprogramming/blackroad)">
      <button onclick="mirrorRepo()">Mirror to Gitea</button>
    </div>
    <div id="mirror-status" style="margin-top:.5rem;font-size:.85rem;color:#666"></div>
  </div>
</div>

<script>
const API = window.location.origin;

async function loadRepos() {
  try {
    const res = await fetch(API + '/api/repos');
    const data = await res.json();
    document.getElementById('repo-count').textContent = data.count || 0;
    document.getElementById('mirror-count').textContent = (data.repos||[]).filter(r=>r.mirror).length;
    const el = document.getElementById('repos');
    el.innerHTML = (data.repos||[]).map(r => \`
      <div class="repo">
        <div>
          <div class="name">\${r.name}</div>
          <div class="meta"><span class="lang">\${r.language||'\u2014'}</span><span>\${new Date(r.updated).toLocaleDateString()}</span>\${r.mirror?'<span>\u{1F517} mirror</span>':''}</div>
        </div>
      </div>
    \`).join('') || '<div style="color:#666">No repos yet</div>';
  } catch(e) { document.getElementById('repos').innerHTML = '<div style="color:#ef4444">Failed to load</div>'; }
}

async function loadDeploys() {
  try {
    const res = await fetch(API + '/api/deploys');
    const data = await res.json();
    document.getElementById('deploy-count').textContent = (data.deploys||[]).length;
    const el = document.getElementById('deploys');
    el.innerHTML = (data.deploys||[]).map(d => \`
      <div class="deploy \${d.status}">
        <strong>\${d.repo}</strong> \u2192 \${d.status} (\${d.commits} commits) <span style="color:#666;float:right">\${new Date(d.timestamp).toLocaleString()}</span>
      </div>
    \`).join('') || '<div style="color:#666">No deploys yet</div>';
  } catch(e) { document.getElementById('deploys').innerHTML = '<div style="color:#ef4444">Failed to load</div>'; }
}

async function sendChat() {
  const input = document.getElementById('chat-input');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  const box = document.getElementById('chat-box');
  box.innerHTML += '<div class="msg"><span class="user">You:</span> ' + msg + '</div>';
  box.scrollTop = box.scrollHeight;
  try {
    const res = await fetch(API + '/api/chat', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:msg})});
    const data = await res.json();
    box.innerHTML += '<div class="msg"><span class="ai">BlackRoad AI:</span> ' + (data.response||'No response').replace(/\\n/g,'<br>') + '</div>';
  } catch(e) { box.innerHTML += '<div class="msg" style="color:#ef4444">Error: ' + e.message + '</div>'; }
  box.scrollTop = box.scrollHeight;
}

async function mirrorRepo() {
  const input = document.getElementById('mirror-input');
  const repo = input.value.trim();
  if (!repo) return;
  document.getElementById('mirror-status').textContent = 'Mirroring...';
  try {
    const res = await fetch(API + '/api/mirror', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({github_repo:repo})});
    const data = await res.json();
    document.getElementById('mirror-status').textContent = data.mirrored ? '\u2705 Mirrored: ' + data.gitea_repo : '\u274C ' + (data.error||'Failed');
    loadRepos();
  } catch(e) { document.getElementById('mirror-status').textContent = '\u274C ' + e.message; }
}

loadRepos();
loadDeploys();
<\/script>
</body>
</html>`;
}
__name(dashboardHTML, "dashboardHTML");

// src/index.ts
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }
    try {
      if (url.pathname === "/dashboard") {
        return new Response(dashboardHTML(env.GITEA_URL), {
          headers: { "Content-Type": "text/html", ...corsHeaders }
        });
      }
      if (url.pathname === "/" || url.pathname === "/api/health") {
        return json({ status: "ok", service: "BlackRoad Gitea AI Platform", version: "1.0.0", dashboard: "/dashboard" }, corsHeaders);
      }
      if (url.pathname === "/api/repos" && request.method === "GET") {
        return await handleListRepos(env, corsHeaders);
      }
      if (url.pathname === "/api/deploys" && request.method === "GET") {
        return await handleListDeploys(env, corsHeaders);
      }
      if (url.pathname === "/webhook/push" && request.method === "POST") {
        return await handlePush(request, env, corsHeaders);
      }
      if (url.pathname === "/webhook/pr" && request.method === "POST") {
        return await handlePullRequest(request, env, corsHeaders);
      }
      if (url.pathname === "/webhook/issue" && request.method === "POST") {
        return await handleIssue(request, env, corsHeaders);
      }
      if (url.pathname === "/api/chat" && request.method === "POST") {
        return await handleChat(request, env, corsHeaders);
      }
      if (url.pathname === "/api/mirror" && request.method === "POST") {
        return await handleMirror(request, env, corsHeaders);
      }
      return json({ error: "Not found" }, corsHeaders, 404);
    } catch (err) {
      return json({ error: err.message }, corsHeaders, 500);
    }
  }
};
function json(data, headers, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", ...headers }
  });
}
__name(json, "json");
async function giteaApi(env, path, method = "GET", body) {
  const res = await fetch(`${env.GITEA_URL}/api/v1${path}`, {
    method,
    headers: {
      Authorization: `token ${env.GITEA_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : void 0
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gitea API ${res.status}: ${text}`);
  }
  return res.json();
}
__name(giteaApi, "giteaApi");
async function claudeReview(env, prompt) {
  if (env.ANTHROPIC_API_KEY) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        messages: [{ role: "user", content: prompt }]
      })
    });
    if (res.ok) {
      const data = await res.json();
      return data.content[0].text;
    }
  }
  const result = await env.AI.run("@cf/meta/llama-3.1-70b-instruct", {
    messages: [{ role: "user", content: prompt }],
    max_tokens: 2048
  });
  return result.response || "AI review unavailable";
}
__name(claudeReview, "claudeReview");
async function handlePush(request, env, headers) {
  const payload = await request.json();
  const repo = payload.repository?.full_name;
  const branch = payload.ref?.replace("refs/heads/", "");
  const commits = payload.commits || [];
  if (branch !== "main" && branch !== "master") {
    return json({ skipped: true, reason: "not default branch" }, headers);
  }
  const deployId = crypto.randomUUID();
  const deployRecord = {
    id: deployId,
    repo,
    branch,
    commits: commits.length,
    status: "deploying",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    commit_messages: commits.map((c) => c.message).slice(0, 5)
  };
  await env.DEPLOY_LOG.put(`deploy:${deployId}`, JSON.stringify(deployRecord), { expirationTtl: 86400 * 30 });
  await env.DEPLOY_LOG.put(`latest:${repo}`, JSON.stringify(deployRecord));
  let deployTarget = "cloudflare";
  try {
    const files = await giteaApi(env, `/repos/${repo}/contents/`);
    const fileNames = files.map((f) => f.name);
    if (fileNames.includes("Dockerfile") || fileNames.includes("railway.json")) {
      deployTarget = "railway";
    } else if (fileNames.includes("wrangler.toml")) {
      deployTarget = "cloudflare-worker";
    }
  } catch {
  }
  let deployResult;
  if (deployTarget === "railway" && env.RAILWAY_TOKEN) {
    deployResult = await deployToRailway(env, repo);
  } else {
    deployResult = `Queued for ${deployTarget} deploy`;
  }
  deployRecord.status = "deployed";
  await env.DEPLOY_LOG.put(`deploy:${deployId}`, JSON.stringify(deployRecord), { expirationTtl: 86400 * 30 });
  await env.DEPLOY_LOG.put(`latest:${repo}`, JSON.stringify(deployRecord));
  if (commits.length > 0) {
    const lastCommit = commits[commits.length - 1];
    try {
      await giteaApi(env, `/repos/${repo}/git/commits/${lastCommit.id}/statuses`, "POST", {
        state: "success",
        target_url: `https://platform.blackroad.io/deploys/${deployId}`,
        description: `Deployed to ${deployTarget}`,
        context: "blackroad/deploy"
      });
    } catch {
    }
  }
  return json({ deployed: true, id: deployId, target: deployTarget, result: deployResult }, headers);
}
__name(handlePush, "handlePush");
async function deployToRailway(env, repo) {
  const projectName = repo.split("/").pop();
  const res = await fetch("https://backboard.railway.app/graphql/v2", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RAILWAY_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      query: `mutation { deploymentTriggerCreate(input: { projectId: "${projectName}" }) { id } }`
    })
  });
  return res.ok ? "Railway deploy triggered" : "Railway deploy failed";
}
__name(deployToRailway, "deployToRailway");
async function handlePullRequest(request, env, headers) {
  const payload = await request.json();
  const action = payload.action;
  const pr = payload.pull_request;
  const repo = payload.repository?.full_name;
  if (action !== "opened" && action !== "synchronized") {
    return json({ skipped: true, reason: `action=${action}` }, headers);
  }
  const diffRes = await fetch(`${env.GITEA_URL}/api/v1/repos/${repo}/pulls/${pr.number}.diff`, {
    headers: { Authorization: `token ${env.GITEA_TOKEN}` }
  });
  const diff = await diffRes.text();
  const truncatedDiff = diff.length > 12e3 ? diff.substring(0, 12e3) + "\n... (truncated)" : diff;
  const review = await claudeReview(env, `You are a senior code reviewer for BlackRoad OS. Review this pull request diff concisely. Focus on:
1. Bugs or security issues (critical)
2. Performance concerns
3. One brief positive note

PR Title: ${pr.title}
PR Description: ${pr.body || "None"}

Diff:
\`\`\`
${truncatedDiff}
\`\`\`

Keep your review under 500 words. Use markdown. Start with a severity emoji: \u2705 (looks good), \u26A0\uFE0F (minor issues), \u{1F6A8} (critical issues).`);
  await giteaApi(env, `/repos/${repo}/issues/${pr.number}/comments`, "POST", {
    body: `## \u{1F916} BlackRoad AI Review

${review}

---
*Reviewed by Claude \u2014 [BlackRoad AI Platform](https://platform.blackroad.io)*`
  });
  if (review.startsWith("\u2705")) {
    await giteaApi(env, `/repos/${repo}/pulls/${pr.number}/reviews`, "POST", {
      event: "APPROVED",
      body: "Auto-approved by BlackRoad AI \u2014 no issues found."
    });
  }
  return json({ reviewed: true, repo, pr: pr.number }, headers);
}
__name(handlePullRequest, "handlePullRequest");
async function handleIssue(request, env, headers) {
  const payload = await request.json();
  const action = payload.action;
  const issue = payload.issue;
  const repo = payload.repository?.full_name;
  if (action !== "opened") {
    return json({ skipped: true }, headers);
  }
  const triage = await claudeReview(env, `You are an issue triage bot for BlackRoad OS. Categorize this issue and suggest labels.

Title: ${issue.title}
Body: ${issue.body || "No description"}
Repo: ${repo}

Respond with JSON only:
{
  "labels": ["bug"|"feature"|"docs"|"question"|"enhancement"],
  "priority": "low"|"medium"|"high"|"critical",
  "summary": "one line summary",
  "suggested_assignee": null
}`);
  try {
    const parsed = JSON.parse(triage);
    if (parsed.labels?.length) {
      await giteaApi(env, `/repos/${repo}/issues/${issue.number}/labels`, "POST", {
        labels: parsed.labels
      });
    }
    await giteaApi(env, `/repos/${repo}/issues/${issue.number}/comments`, "POST", {
      body: `## \u{1F3F7}\uFE0F AI Triage

**Priority:** ${parsed.priority}
**Summary:** ${parsed.summary}
**Labels:** ${(parsed.labels || []).join(", ")}

---
*Triaged by BlackRoad AI*`
    });
  } catch {
    await giteaApi(env, `/repos/${repo}/issues/${issue.number}/comments`, "POST", {
      body: `## \u{1F3F7}\uFE0F AI Triage

${triage}

---
*Triaged by BlackRoad AI*`
    });
  }
  return json({ triaged: true, repo, issue: issue.number }, headers);
}
__name(handleIssue, "handleIssue");
async function handleChat(request, env, headers) {
  const { message, repo } = await request.json();
  let context = "";
  if (repo) {
    try {
      const repoInfo = await giteaApi(env, `/repos/${repo}`);
      const readme = await giteaApi(env, `/repos/${repo}/raw/README.md`).catch(() => "No README");
      context = `Repo: ${repoInfo.full_name}
Description: ${repoInfo.description}
Language: ${repoInfo.language}
Stars: ${repoInfo.stars_count}

README:
${typeof readme === "string" ? readme.substring(0, 3e3) : "N/A"}`;
    } catch {
    }
  }
  const response = await claudeReview(env, `You are BlackRoad AI, an assistant for the BlackRoad OS platform. You help with code, repos, and infrastructure.

${context ? `Context about the repo:
${context}

` : ""}User: ${message}`);
  return json({ response }, headers);
}
__name(handleChat, "handleChat");
async function handleMirror(request, env, headers) {
  const { github_repo, org } = await request.json();
  const targetOrg = org || "blackroad";
  const result = await giteaApi(env, `/repos/migrate`, "POST", {
    clone_addr: `https://github.com/${github_repo}.git`,
    repo_name: github_repo.split("/").pop(),
    repo_owner: targetOrg,
    service: "github",
    mirror: true,
    description: `Mirror of github.com/${github_repo}`
  });
  return json({ mirrored: true, gitea_repo: result.full_name, github_repo }, headers);
}
__name(handleMirror, "handleMirror");
async function handleListRepos(env, headers) {
  const repos = await giteaApi(env, `/repos/search?limit=50&sort=updated`);
  const simplified = (repos.data || repos).map((r) => ({
    name: r.full_name,
    description: r.description,
    language: r.language,
    stars: r.stars_count,
    updated: r.updated_at,
    mirror: r.mirror,
    url: r.html_url
  }));
  return json({ repos: simplified, count: simplified.length }, headers);
}
__name(handleListRepos, "handleListRepos");
async function handleListDeploys(env, headers) {
  const list = await env.DEPLOY_LOG.list({ prefix: "deploy:" });
  const deploys = await Promise.all(
    list.keys.slice(0, 20).map(async (k) => {
      const val = await env.DEPLOY_LOG.get(k.name);
      return val ? JSON.parse(val) : null;
    })
  );
  return json({ deploys: deploys.filter(Boolean) }, headers);
}
__name(handleListDeploys, "handleListDeploys");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

