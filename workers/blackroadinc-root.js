var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var GITHUB_API = "https://api.github.com";
var ORG = "BlackRoad-OS-Inc";
var COMPANY = {
  name: "BlackRoad OS, Inc.",
  type: "Delaware C-Corp",
  ein: "41-2663817",
  fileNum: "10405914",
  founded: "November 17, 2025",
  formation: "Stripe Atlas",
  registeredAgent: "Legalinc Corporate Services Inc.",
  shares: { authorized: "10,000,000", class: "Common", par: "$0.00001" },
  founder: "Alexa Amundson",
  roles: "Sole Founder, CEO, Director"
};
async function fetchGitHub() {
  try {
    const r = await fetch(GITHUB_API + "/orgs/" + ORG, {
      headers: { "Accept": "application/vnd.github.v3+json", "User-Agent": "BlackRoadInc-Worker/1.0" },
      signal: AbortSignal.timeout(5e3)
    });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}
__name(fetchGitHub, "fetchGitHub");
async function fetchRecentRepos() {
  try {
    const r = await fetch(GITHUB_API + "/orgs/" + ORG + "/repos?sort=updated&per_page=5", {
      headers: { "Accept": "application/vnd.github.v3+json", "User-Agent": "BlackRoadInc-Worker/1.0" },
      signal: AbortSignal.timeout(5e3)
    });
    if (!r.ok) return [];
    return await r.json();
  } catch {
    return [];
  }
}
__name(fetchRecentRepos, "fetchRecentRepos");
async function fetchProducts() {
  try {
    const r = await fetch("https://blackroad-io.amundsonalexa.workers.dev/api/products", { signal: AbortSignal.timeout(5e3) });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}
__name(fetchProducts, "fetchProducts");
function renderPage(gh, repos, products) {
  const repoCount = gh ? gh.public_repos : "--";
  const orgDesc = gh ? gh.description || "" : "";
  const productCount = products ? Array.isArray(products) ? products.length : products.count || products.total || "--" : "--";
  const reposHtml = repos.length ? repos.map((r) => {
    const updated = new Date(r.updated_at).toLocaleDateString();
    return `<div class="repo-row">
      <div class="repo-dot"></div>
      <div class="repo-info">
        <div class="repo-name">${r.name}</div>
        <div class="repo-desc">${r.description || "No description"}</div>
      </div>
      <div class="repo-meta">${updated}</div>
    </div>`;
  }).join("") : '<div class="empty-row">Unable to load repos</div>';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BlackRoad OS, Inc. -- Corporate</title>
<meta name="description" content="BlackRoad OS, Inc. Delaware C-Corp. Building sovereign AI infrastructure.">
<link rel="canonical" href="https://blackroadinc.us/">
<meta property="og:title" content="BlackRoad OS, Inc. -- Corporate">
<meta property="og:description" content="Delaware C-Corp building sovereign AI infrastructure. Founded November 2025.">
<meta property="og:image" content="https://images.blackroad.io/brand/blackroad-icon-512.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#0a0a0a;color:#e5e5e5;font-family:'Inter',sans-serif;min-height:100vh}
nav{background:#0a0a0a;border-bottom:1px solid #1a1a1a;padding:16px 40px;display:flex;justify-content:space-between;align-items:center}
nav .logo{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:1.1rem;display:flex;align-items:center;gap:10px}
nav .mark{width:12px;height:12px;border-radius:2px;background:#FF6B2B}
nav a{color:#a3a3a3;text-decoration:none;margin-left:24px;font-size:.85rem}
nav a:hover{color:#e5e5e5}
.hero{padding:60px 40px 40px;max-width:1000px;margin:0 auto}
.hero h1{font-family:'Space Grotesk',sans-serif;font-size:2.8rem;font-weight:700;letter-spacing:-2px}
.hero .sub{color:#a3a3a3;margin-top:8px;font-size:1rem;max-width:600px;line-height:1.6}
.kpi-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;padding:0 40px 40px;max-width:1000px;margin:0 auto}
.kpi{background:#111;border:1px solid #1a1a1a;border-radius:10px;padding:20px}
.kpi .label{font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#525252;text-transform:uppercase;letter-spacing:1px}
.kpi .val{font-family:'Space Grotesk',sans-serif;font-size:1.8rem;font-weight:700;margin-top:4px}
.kpi .accent{width:24px;height:3px;border-radius:2px;margin-top:8px}
.section{padding:0 40px 40px;max-width:1000px;margin:0 auto}
.section h2{font-family:'Space Grotesk',sans-serif;font-size:1.3rem;font-weight:600;margin-bottom:16px;display:flex;align-items:center;gap:10px}
.section h2 .sq{width:10px;height:10px;border-radius:2px}
.corp-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.corp-item{background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:14px 18px}
.corp-item .ck{font-family:'JetBrains Mono',monospace;font-size:.65rem;color:#525252;text-transform:uppercase;letter-spacing:1px}
.corp-item .cv{font-size:.9rem;margin-top:4px;color:#e5e5e5}
.repo-row{display:flex;align-items:center;gap:12px;background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:14px 18px;margin-bottom:8px}
.repo-dot{width:8px;height:8px;border-radius:50%;background:#4488FF;flex-shrink:0}
.repo-info{flex:1;min-width:0}
.repo-name{font-family:'JetBrains Mono',monospace;font-size:.85rem;font-weight:500}
.repo-desc{font-size:.75rem;color:#525252;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.repo-meta{font-family:'JetBrains Mono',monospace;font-size:.7rem;color:#333;flex-shrink:0}
.empty-row{color:#333;font-size:.85rem;padding:20px;text-align:center}
.cta-section{text-align:center;padding:48px 40px;max-width:1000px;margin:0 auto}
.cta-btn{display:inline-block;background:#111;border:2px solid #FF6B2B;color:#e5e5e5;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:.9rem;padding:14px 32px;border-radius:8px;text-decoration:none;transition:background .2s}
.cta-btn:hover{background:#FF6B2B22}
.cta-sub{font-size:.75rem;color:#333;margin-top:12px}
footer{text-align:center;padding:32px;border-top:1px solid #1a1a1a;font-size:.75rem;color:#333}
@media(max-width:600px){nav,.hero,.section,.kpi-row,.cta-section{padding-left:20px;padding-right:20px}.hero h1{font-size:1.8rem}.corp-grid{grid-template-columns:1fr}}
</style></head><body>
<nav>
  <span class="logo"><span class="mark"></span> blackroadinc.us</span>
  <div><a href="https://blackroad.io">Platform</a><a href="https://blackroad.systems">Status</a><a href="https://github.com/BlackRoad-OS-Inc">GitHub</a></div>
</nav>
<div class="hero">
  <h1>BlackRoad OS, Inc.</h1>
  <p class="sub">Delaware C-Corp building sovereign AI infrastructure. Self-hosted compute, local-first models, zero external dependencies.</p>
</div>
<div class="kpi-row">
  <div class="kpi"><div class="label">GitHub Repos</div><div class="val">${repoCount}</div><div class="accent" style="background:#4488FF"></div></div>
  <div class="kpi"><div class="label">Products</div><div class="val">${productCount}</div><div class="accent" style="background:#CC00AA"></div></div>
  <div class="kpi"><div class="label">Shares Authorized</div><div class="val">10M</div><div class="accent" style="background:#FF6B2B"></div></div>
  <div class="kpi"><div class="label">Founded</div><div class="val">Nov 2025</div><div class="accent" style="background:#8844FF"></div></div>
</div>
<div class="section">
  <h2><span class="sq" style="background:#FF6B2B"></span> Company Formation</h2>
  <div class="corp-grid">
    <div class="corp-item"><div class="ck">Entity</div><div class="cv">${COMPANY.name}</div></div>
    <div class="corp-item"><div class="ck">Type</div><div class="cv">${COMPANY.type}</div></div>
    <div class="corp-item"><div class="ck">EIN</div><div class="cv">${COMPANY.ein}</div></div>
    <div class="corp-item"><div class="ck">DE File #</div><div class="cv">${COMPANY.fileNum}</div></div>
    <div class="corp-item"><div class="ck">Founded</div><div class="cv">${COMPANY.founded}</div></div>
    <div class="corp-item"><div class="ck">Formation</div><div class="cv">${COMPANY.formation}</div></div>
    <div class="corp-item"><div class="ck">Registered Agent</div><div class="cv">${COMPANY.registeredAgent}</div></div>
    <div class="corp-item"><div class="ck">Founder</div><div class="cv">${COMPANY.founder} -- ${COMPANY.roles}</div></div>
    <div class="corp-item"><div class="ck">Shares Authorized</div><div class="cv">${COMPANY.shares.authorized} ${COMPANY.shares.class} (${COMPANY.shares.par} par)</div></div>
    <div class="corp-item"><div class="ck">GitHub Org</div><div class="cv">github.com/${ORG}</div></div>
  </div>
</div>
<div class="section">
  <h2><span class="sq" style="background:#4488FF"></span> Recent Activity</h2>
  ${reposHtml}
</div>
<div class="cta-section">
  <a class="cta-btn" href="https://pay.blackroad.io">Payments via pay.blackroad.io</a>
  <div class="cta-sub">Powered by Stripe. BlackRoad OS, Inc.</div>
</div>
<footer>blackroadinc.us -- BlackRoad OS, Inc. -- ${COMPANY.type} -- EIN ${COMPANY.ein} -- All rights reserved.</footer>
</body></html>`;
}
__name(renderPage, "renderPage");
var index_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = { "Access-Control-Allow-Origin": "*" };
    if (url.pathname === "/health") {
      return Response.json({ status: "ok", service: "blackroadinc", ts: Date.now() }, { headers: cors });
    }
    if (url.pathname === "/api/company") {
      return Response.json(COMPANY, { headers: { "content-type": "application/json", ...cors } });
    }
    if (url.pathname === "/api/github") {
      const [gh2, repos2] = await Promise.all([fetchGitHub(), fetchRecentRepos()]);
      return Response.json({ org: gh2, recent_repos: repos2 }, { headers: { "content-type": "application/json", ...cors } });
    }
    const [gh, repos, products] = await Promise.all([fetchGitHub(), fetchRecentRepos(), fetchProducts()]);
    const html = renderPage(gh, repos, products);
    return new Response(html, {
      headers: { "content-type": "text/html;charset=utf-8", "cache-control": "public,max-age=300" }
    });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map

