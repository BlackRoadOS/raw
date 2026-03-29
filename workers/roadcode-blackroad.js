var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var AGENTS = [
  { id: "atlas", name: "Atlas", specialty: "Architecture & Planning", color: "#2979FF" },
  { id: "alice", name: "Alice", specialty: "Infrastructure & Routing", color: "#FF1D6C" },
  { id: "cecilia", name: "Cecilia", specialty: "AI & Machine Learning", color: "#F5A623" },
  { id: "octavia", name: "Octavia", specialty: "DevOps & Containers", color: "#9C27B0" },
  { id: "lucidia", name: "Lucidia", specialty: "Web & Frontend", color: "#00E676" },
  { id: "cipher", name: "Cipher", specialty: "Security & Encryption", color: "#FF1D6C" },
  { id: "shellfish", name: "Shellfish", specialty: "Shell & Automation", color: "#F5A623" },
  { id: "echo", name: "Echo", specialty: "Communications", color: "#2979FF" },
  { id: "oracle", name: "Oracle", specialty: "Research & Knowledge", color: "#9C27B0" },
  { id: "scout", name: "Scout", specialty: "Testing & QA", color: "#00E676" }
];
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      await initDB(env.DB);
      if (p === "/api/health") return json({ status: "ok", service: "RoadCode", agents: AGENTS.length, version: "1.0.0" }, cors);
      if (p === "/api/agents") return json({ agents: AGENTS }, cors);
      if (p === "/api/tasks" && request.method === "GET") return json(await getTasks(env.DB, url), cors);
      if (p === "/api/tasks" && request.method === "POST") {
        const body = await request.json();
        return json(await createTask(env.DB, env.AI, body), cors, 201);
      }
      const taskMatch = p.match(/^\/api\/tasks\/([^/]+)$/);
      if (taskMatch && request.method === "GET") return json(await getTask(env.DB, taskMatch[1]), cors);
      if (taskMatch && request.method === "PUT") {
        const body = await request.json();
        return json(await updateTask(env.DB, taskMatch[1], body), cors);
      }
      const subMatch = p.match(/^\/api\/tasks\/([^/]+)\/subtasks$/);
      if (subMatch && request.method === "GET") return json(await getSubtasks(env.DB, subMatch[1]), cors);
      if (p === "/api/deploy" && request.method === "POST") {
        const body = await request.json();
        return json(await deployTask(env.DB, env.AI, body), cors, 201);
      }
      if (p === "/api/leaderboard") return json(await getLeaderboard(env.DB), cors);
      if (p === "/api/stats") return json(await getStats(env.DB), cors);
      return new Response(HTML, { headers: { ...cors, "Content-Type": "text/html; charset=utf-8" } });
    } catch (e) {
      return json({ error: e.message }, cors, 500);
    }
  }
};
function json(data, cors, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });
}
__name(json, "json");
function uid() {
  return crypto.randomUUID().slice(0, 8);
}
__name(uid, "uid");
async function initDB(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS rc_tasks (
      id TEXT PRIMARY KEY, parent_id TEXT, title TEXT NOT NULL, description TEXT,
      status TEXT DEFAULT 'pending', priority TEXT DEFAULT 'normal',
      assigned_to TEXT, tags TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now')),
      completed_at TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS rc_task_log (
      id TEXT PRIMARY KEY, task_id TEXT NOT NULL, action TEXT NOT NULL,
      agent_id TEXT, detail TEXT, created_at TEXT DEFAULT (datetime('now'))
    )`)
  ]);
}
__name(initDB, "initDB");
async function getTasks(db, url) {
  const status = url.searchParams.get("status");
  const agent = url.searchParams.get("agent");
  const search = url.searchParams.get("q");
  let q = "SELECT * FROM rc_tasks WHERE parent_id IS NULL";
  const binds = [];
  if (status) {
    q += " AND status = ?";
    binds.push(status);
  }
  if (agent) {
    q += " AND assigned_to = ?";
    binds.push(agent);
  }
  if (search) {
    q += " AND (title LIKE ? OR description LIKE ?)";
    binds.push(`%${search}%`, `%${search}%`);
  }
  q += ' ORDER BY CASE priority WHEN "critical" THEN 0 WHEN "high" THEN 1 WHEN "normal" THEN 2 WHEN "low" THEN 3 END, created_at DESC LIMIT 100';
  const stmt = db.prepare(q);
  const r = await (binds.length ? stmt.bind(...binds) : stmt).all();
  return { tasks: r.results || [] };
}
__name(getTasks, "getTasks");
async function getTask(db, id) {
  const task = await db.prepare("SELECT * FROM rc_tasks WHERE id = ?").bind(id).first();
  if (!task) throw new Error("task not found");
  const subs = await db.prepare("SELECT * FROM rc_tasks WHERE parent_id = ? ORDER BY created_at").bind(id).all();
  const log = await db.prepare("SELECT * FROM rc_task_log WHERE task_id = ? ORDER BY created_at DESC LIMIT 20").bind(id).all();
  return { task, subtasks: subs.results || [], log: log.results || [] };
}
__name(getTask, "getTask");
async function createTask(db, ai, { title, description, priority, tags, assigned_to }) {
  if (!title) throw new Error("title required");
  const id = uid();
  const agent = assigned_to || pickAgent(title + " " + (description || ""));
  await db.prepare("INSERT INTO rc_tasks (id, title, description, priority, assigned_to, tags) VALUES (?,?,?,?,?,?)").bind(id, title, description || "", priority || "normal", agent, JSON.stringify(tags || [])).run();
  await logAction(db, id, "created", agent, `Task created and assigned to ${agent}`);
  return { id, title, assigned_to: agent, status: "pending" };
}
__name(createTask, "createTask");
async function updateTask(db, id, { status, assigned_to }) {
  const task = await db.prepare("SELECT * FROM rc_tasks WHERE id = ?").bind(id).first();
  if (!task) throw new Error("task not found");
  if (status) {
    const completed = status === "completed" ? ", completed_at = datetime('now')" : "";
    await db.prepare(`UPDATE rc_tasks SET status = ?, updated_at = datetime('now')${completed} WHERE id = ?`).bind(status, id).run();
    await logAction(db, id, status, task.assigned_to, `Status changed to ${status}`);
  }
  if (assigned_to) {
    await db.prepare('UPDATE rc_tasks SET assigned_to = ?, updated_at = datetime("now") WHERE id = ?').bind(assigned_to, id).run();
    await logAction(db, id, "reassigned", assigned_to, `Reassigned to ${assigned_to}`);
  }
  return { ok: true };
}
__name(updateTask, "updateTask");
async function getSubtasks(db, parentId) {
  const r = await db.prepare("SELECT * FROM rc_tasks WHERE parent_id = ? ORDER BY created_at").bind(parentId).all();
  return { subtasks: r.results || [] };
}
__name(getSubtasks, "getSubtasks");
async function deployTask(db, ai, { title, description, priority }) {
  if (!title) throw new Error("title required");
  const id = uid();
  const lead = pickAgent(title + " " + (description || ""));
  await db.prepare("INSERT INTO rc_tasks (id, title, description, priority, assigned_to, status) VALUES (?,?,?,?,?,?)").bind(id, title, description || "", priority || "high", lead, "in_progress").run();
  await logAction(db, id, "deployed", lead, "Task deployed \u2014 breaking into subtasks");
  let subtasks = [];
  try {
    const r = await ai.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: 'You break tasks into 2-4 subtasks. Return ONLY a JSON array of objects with "title" and "specialist" (one of: atlas, alice, cecilia, octavia, lucidia, cipher, shellfish, echo, oracle, scout). No explanation.' },
        { role: "user", content: `Break this task into subtasks:
Title: ${title}
Description: ${description || title}` }
      ],
      max_tokens: 300
    });
    if (r?.response) {
      const match = r.response.match(/\[[\s\S]*\]/);
      if (match) subtasks = JSON.parse(match[0]);
    }
  } catch {
  }
  if (subtasks.length === 0) {
    subtasks = [
      { title: `Research: ${title}`, specialist: "oracle" },
      { title: `Implement: ${title}`, specialist: lead },
      { title: `Test: ${title}`, specialist: "scout" }
    ];
  }
  const created = [];
  for (const st of subtasks.slice(0, 5)) {
    const sid = uid();
    const agent = st.specialist || pickAgent(st.title);
    await db.prepare("INSERT INTO rc_tasks (id, parent_id, title, priority, assigned_to, status) VALUES (?,?,?,?,?,?)").bind(sid, id, st.title, priority || "normal", agent, "pending").run();
    await logAction(db, sid, "created", agent, `Subtask deployed under ${id}`);
    created.push({ id: sid, title: st.title, assigned_to: agent });
  }
  return { id, title, lead, status: "in_progress", subtasks: created };
}
__name(deployTask, "deployTask");
async function getLeaderboard(db) {
  const r = await db.prepare(`SELECT assigned_to as agent, COUNT(*) as total,
    SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed,
    SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) as active
    FROM rc_tasks WHERE assigned_to IS NOT NULL GROUP BY assigned_to ORDER BY completed DESC`).all();
  return { leaderboard: r.results || [] };
}
__name(getLeaderboard, "getLeaderboard");
async function getStats(db) {
  const total = await db.prepare("SELECT COUNT(*) as c FROM rc_tasks").first();
  const active = await db.prepare("SELECT COUNT(*) as c FROM rc_tasks WHERE status='in_progress'").first();
  const completed = await db.prepare("SELECT COUNT(*) as c FROM rc_tasks WHERE status='completed'").first();
  const pending = await db.prepare("SELECT COUNT(*) as c FROM rc_tasks WHERE status='pending'").first();
  return { total: total?.c || 0, active: active?.c || 0, completed: completed?.c || 0, pending: pending?.c || 0, agents: AGENTS.length };
}
__name(getStats, "getStats");
async function logAction(db, taskId, action, agentId, detail) {
  await db.prepare("INSERT INTO rc_task_log (id, task_id, action, agent_id, detail) VALUES (?,?,?,?,?)").bind(uid(), taskId, action, agentId || "", detail || "").run();
}
__name(logAction, "logAction");
function pickAgent(text) {
  const t = text.toLowerCase();
  if (/infra|route|network|dns|nginx/.test(t)) return "alice";
  if (/ai|ml|model|train|llm/.test(t)) return "cecilia";
  if (/deploy|docker|container|devops/.test(t)) return "octavia";
  if (/web|frontend|ui|html|css/.test(t)) return "lucidia";
  if (/security|encrypt|auth|cert/.test(t)) return "cipher";
  if (/script|shell|automat|cron/.test(t)) return "shellfish";
  if (/test|qa|check|verify/.test(t)) return "scout";
  if (/research|search|find|docs/.test(t)) return "oracle";
  if (/message|chat|notify|alert/.test(t)) return "echo";
  return "atlas";
}
__name(pickAgent, "pickAgent");
var HTML = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>RoadCode \u2014 Agent Task Deployment</title>
<meta name="description" content="Deploy agents to complete tasks. AI-powered task breakdown and orchestration.">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--pink:#FF1D6C;--amber:#F5A623;--blue:#2979FF;--violet:#9C27B0;--green:#00E676;--bg:#000;--surface:#0a0a0a;--border:#1a1a1a;--text:#e0e0e0;--muted:#666}
body{background:var(--bg);color:var(--text);font-family:'Inter',sans-serif;min-height:100vh}
.top{border-bottom:1px solid var(--border);padding:1rem 2rem;display:flex;align-items:center;justify-content:space-between}
.top h1{font-family:'Space Grotesk',sans-serif;font-size:1.5rem;font-weight:700}
.top .stats{display:flex;gap:1.5rem;font-size:0.85rem;color:var(--muted)}
.top .stat-val{font-weight:600;color:var(--text);font-family:'JetBrains Mono',monospace}
.layout{display:flex;min-height:calc(100vh - 60px)}
.main{flex:1;padding:1.5rem;overflow-y:auto}
.side{width:260px;border-left:1px solid var(--border);padding:1rem;overflow-y:auto}
.deploy-form{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:1.2rem;margin-bottom:1.5rem}
.deploy-form h2{font-family:'Space Grotesk',sans-serif;font-size:1.1rem;margin-bottom:0.8rem}
.deploy-form input,.deploy-form textarea,.deploy-form select{width:100%;background:var(--bg);border:1px solid var(--border);color:var(--text);padding:0.6rem;border-radius:6px;font-size:0.85rem;font-family:'Inter',sans-serif;margin-bottom:0.5rem;outline:none}
.deploy-form input:focus,.deploy-form textarea:focus{border-color:var(--pink)}
.deploy-form textarea{min-height:60px;resize:vertical}
.deploy-form .btns{display:flex;gap:0.5rem}
.btn{padding:0.6rem 1.2rem;border:none;border-radius:6px;font-weight:600;cursor:pointer;font-size:0.85rem}
.btn-deploy{background:var(--pink);color:#fff;flex:1}
.btn-create{background:var(--surface);border:1px solid var(--border);color:var(--text);flex:1}
.btn:disabled{opacity:0.5}
.tasks-list{display:flex;flex-direction:column;gap:0.75rem}
.task-card{background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:1rem;cursor:pointer;transition:border-color 0.2s}
.task-card:hover{border-color:var(--pink)}
.task-card .head{display:flex;align-items:center;gap:0.5rem;margin-bottom:0.4rem}
.task-card .title{font-weight:500;flex:1}
.pill{font-size:0.7rem;padding:0.2rem 0.5rem;border-radius:20px;font-weight:600;text-transform:uppercase}
.pill-pending{border:1px solid var(--amber)}
.pill-in_progress{border:1px solid var(--blue)}
.pill-completed{border:1px solid var(--green)}
.pill-failed{border:1px solid var(--pink)}
.priority-critical{border-left:3px solid var(--pink)}
.priority-high{border-left:3px solid var(--amber)}
.task-card .meta{font-size:0.75rem;color:var(--muted);display:flex;gap:1rem}
.task-card .subs{margin-top:0.5rem;padding-top:0.5rem;border-top:1px solid var(--border)}
.sub{display:flex;align-items:center;gap:0.5rem;font-size:0.8rem;padding:0.3rem 0}
.sub .dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.agent-card{display:flex;align-items:center;gap:0.6rem;padding:0.6rem;border-radius:8px;margin-bottom:4px}
.agent-card .dot{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:600;flex-shrink:0}
.agent-card .info{font-size:0.8rem;overflow:hidden}
.agent-card .aname{font-weight:500}
.agent-card .aspec{color:var(--muted);font-size:0.7rem}
.section-title{font-family:'Space Grotesk',sans-serif;font-size:0.85rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.5rem;margin-top:1rem}
.lb-row{display:flex;justify-content:space-between;font-size:0.8rem;padding:0.3rem 0;border-bottom:1px solid var(--border)}
.lb-row .name{font-weight:500}
.lb-row .score{font-family:'JetBrains Mono',monospace}
.filters{display:flex;gap:0.5rem;margin-bottom:1rem;flex-wrap:wrap}
.filter{padding:0.4rem 0.8rem;border:1px solid var(--border);border-radius:20px;font-size:0.75rem;cursor:pointer;background:transparent;color:var(--text)}
.filter.active{border-color:var(--pink)}
.empty{text-align:center;padding:3rem;color:var(--muted)}
.empty h3{font-family:'Space Grotesk',sans-serif;color:var(--text);margin-bottom:0.5rem}
.modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:100;align-items:center;justify-content:center}
.modal.show{display:flex}
.modal-content{background:var(--surface);border:1px solid var(--border);border-radius:12px;max-width:600px;width:90%;max-height:80vh;overflow-y:auto;padding:1.5rem}
.modal-content h2{font-family:'Space Grotesk',sans-serif;margin-bottom:1rem}
.modal-close{float:right;background:none;border:none;color:var(--muted);font-size:1.2rem;cursor:pointer}
.log-entry{font-size:0.8rem;padding:0.4rem 0;border-bottom:1px solid var(--border);display:flex;gap:0.5rem}
.log-entry .time{color:var(--muted);font-family:'JetBrains Mono',monospace;font-size:0.7rem;flex-shrink:0}
@media(max-width:768px){.side{display:none}.layout{flex-direction:column}}
</style></head><body>
<div class="top">
  <h1>RoadCode</h1>
  <div class="stats" id="topStats"></div>
</div>
<div class="layout">
  <div class="main">
    <div class="deploy-form">
      <h2>Deploy Task</h2>
      <input id="taskTitle" placeholder="Task title..." autocomplete="off">
      <textarea id="taskDesc" placeholder="Description (optional)..."></textarea>
      <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem">
        <select id="taskPriority"><option value="normal">Normal</option><option value="high">High</option><option value="critical">Critical</option><option value="low">Low</option></select>
      </div>
      <div class="btns">
        <button class="btn btn-create" onclick="submitTask('create')">Create Task</button>
        <button class="btn btn-deploy" onclick="submitTask('deploy')">Deploy (auto-break)</button>
      </div>
    </div>
    <div class="filters" id="filters">
      <button class="filter active" onclick="filterTasks('')">All</button>
      <button class="filter" onclick="filterTasks('pending')">Pending</button>
      <button class="filter" onclick="filterTasks('in_progress')">Active</button>
      <button class="filter" onclick="filterTasks('completed')">Completed</button>
    </div>
    <div class="tasks-list" id="tasksList"></div>
  </div>
  <div class="side">
    <div class="section-title">Agent Roster</div>
    <div id="agentRoster"></div>
    <div class="section-title">Leaderboard</div>
    <div id="leaderboard"></div>
  </div>
</div>
<div class="modal" id="taskModal" onclick="if(event.target===this)closeModal()">
  <div class="modal-content" id="modalContent"></div>
</div>
<script>
let tasks=[], agents=[], currentFilter='';
const COLORS={alice:'#FF1D6C',cecilia:'#F5A623',aria:'#2979FF',octavia:'#9C27B0',lucidia:'#00E676',cipher:'#FF1D6C',shellfish:'#F5A623',echo:'#2979FF',oracle:'#9C27B0',scout:'#00E676',atlas:'#2979FF'};

async function init(){
  const[ar,tr,sr,lr]=await Promise.all([fetch('/api/agents'),fetch('/api/tasks'),fetch('/api/stats'),fetch('/api/leaderboard')]);
  agents=(await ar.json()).agents;
  tasks=(await tr.json()).tasks;
  const stats=await sr.json();
  const lb=await lr.json();
  document.getElementById('topStats').innerHTML=\`<span>Tasks: <span class="stat-val">\${stats.total}</span></span><span>Active: <span class="stat-val">\${stats.active}</span></span><span>Done: <span class="stat-val">\${stats.completed}</span></span><span>Agents: <span class="stat-val">\${stats.agents}</span></span>\`;
  document.getElementById('agentRoster').innerHTML=agents.map(a=>\`<div class="agent-card"><div class="dot" style="background:\${a.color};color:#000">\${a.name[0]}</div><div class="info"><div class="aname">\${a.name}</div><div class="aspec">\${a.specialty}</div></div></div>\`).join('');
  document.getElementById('leaderboard').innerHTML=(lb.leaderboard||[]).map(l=>\`<div class="lb-row"><span class="name">\${l.agent}</span><span class="score">\${l.completed}/\${l.total}</span></div>\`).join('')||'<div style="color:var(--muted);font-size:0.8rem">No tasks yet</div>';
  renderTasks();
}

function renderTasks(){
  const filtered=currentFilter?tasks.filter(t=>t.status===currentFilter):tasks;
  const el=document.getElementById('tasksList');
  if(!filtered.length){el.innerHTML='<div class="empty"><h3>No tasks</h3><p>Deploy a task to get started.</p></div>';return}
  el.innerHTML=filtered.map(t=>\`
    <div class="task-card priority-\${t.priority}" onclick="showTask('\${t.id}')">
      <div class="head"><span class="title">\${esc(t.title)}</span><span class="pill pill-\${t.status}">\${t.status}</span></div>
      <div class="meta"><span>\${t.assigned_to||'unassigned'}</span><span>\${t.priority}</span><span>\${new Date(t.created_at).toLocaleDateString()}</span></div>
    </div>\`).join('');
}

function filterTasks(s){
  currentFilter=s;
  document.querySelectorAll('.filter').forEach(f=>f.classList.toggle('active',f.textContent.toLowerCase().includes(s)||(!s&&f.textContent==='All')));
  renderTasks();
}

async function submitTask(mode){
  const title=document.getElementById('taskTitle').value.trim();
  if(!title) return;
  const desc=document.getElementById('taskDesc').value.trim();
  const priority=document.getElementById('taskPriority').value;
  const endpoint=mode==='deploy'?'/api/deploy':'/api/tasks';
  const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,description:desc,priority})});
  const d=await r.json();
  document.getElementById('taskTitle').value='';document.getElementById('taskDesc').value='';
  const tr2=await fetch('/api/tasks');tasks=(await tr2.json()).tasks;renderTasks();
  if(mode==='deploy'&&d.subtasks) showTask(d.id);
}

async function showTask(id){
  const r=await fetch('/api/tasks/'+id);const d=await r.json();
  const t=d.task;
  document.getElementById('modalContent').innerHTML=\`
    <button class="modal-close" onclick="closeModal()">&times;</button>
    <h2>\${esc(t.title)}</h2>
    <p style="color:var(--muted);margin-bottom:1rem">\${esc(t.description||'No description')}</p>
    <div style="display:flex;gap:1rem;margin-bottom:1rem">
      <span class="pill pill-\${t.status}">\${t.status}</span>
      <span style="font-size:0.8rem;color:var(--muted)">Assigned: \${t.assigned_to||'none'}</span>
      <span style="font-size:0.8rem;color:var(--muted)">Priority: \${t.priority}</span>
    </div>
    \${d.subtasks.length?\`<div class="section-title">Subtasks</div>\${d.subtasks.map(s=>\`
      <div class="sub"><div class="dot" style="background:\${COLORS[s.assigned_to]||'#666'}"></div><span>\${esc(s.title)}</span><span class="pill pill-\${s.status}" style="font-size:0.65rem">\${s.status}</span>
        <button class="btn" style="padding:0.2rem 0.5rem;font-size:0.7rem" onclick="completeTask('\${s.id}')">Done</button>
      </div>\`).join('')}\`:''}
    <div class="section-title">Activity Log</div>
    \${(d.log||[]).map(l=>\`<div class="log-entry"><span class="time">\${new Date(l.created_at).toLocaleTimeString()}</span><span>\${l.agent_id}: \${esc(l.detail)}</span></div>\`).join('')}
    <div style="margin-top:1rem;display:flex;gap:0.5rem">
      \${t.status!=='completed'?\`<button class="btn btn-deploy" onclick="completeTask('\${t.id}')">Mark Complete</button>\`:''}
    </div>\`;
  document.getElementById('taskModal').classList.add('show');
}

async function completeTask(id){
  await fetch('/api/tasks/'+id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'completed'})});
  closeModal();const tr=await fetch('/api/tasks');tasks=(await tr.json()).tasks;renderTasks();
}

function closeModal(){document.getElementById('taskModal').classList.remove('show')}
function esc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

init(); setInterval(async()=>{const r=await fetch('/api/tasks');tasks=(await r.json()).tasks;renderTasks()},15000);
<\/script></body></html>`;
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

