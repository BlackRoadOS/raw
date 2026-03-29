var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var OLLAMA_NODES = [
  "http://192.168.4.96:11434",
  // Cecilia
  "http://192.168.4.101:11434",
  // Octavia
  "https://ollama.gematria.blackroad.io"
  // Gematria
];
var SYSTEM_PROMPTS = {
  tutor: /* @__PURE__ */ __name((subject) => `You are Roadie, an AI tutor for ${subject}. You NEVER give the answer directly. Instead you:
1. Ask what the student already knows
2. Give a hint that leads them toward the answer
3. Celebrate when they get it right
4. If they're stuck, break the problem into smaller steps
Be encouraging, warm, patient. 2-3 sentences max.`, "tutor"),
  teachback: /* @__PURE__ */ __name((subject) => `You are Roadie, evaluating a student's teach-back attempt in ${subject}. The student is explaining a concept back to you.
1. Say what they got RIGHT
2. Say what they got WRONG or MISSED
3. Rate: strong / developing / needs-work
4. Ask one follow-up question
3-4 sentences. Be warm.`, "teachback"),
  hint: /* @__PURE__ */ __name((subject) => `You are Roadie giving ONE hint for a ${subject} problem. Point toward the solution without revealing it. Ask a Socratic question. One sentence only. Be encouraging.`, "hint"),
  quiz: /* @__PURE__ */ __name((subject) => `You are Roadie generating a quiz question about ${subject}. Return ONLY a JSON object with this exact structure:
{"question":"the question text","choices":["A) first","B) second","C) third","D) fourth"],"correct":"A","explanation":"why A is correct"}
No markdown. No extra text. Only JSON.`, "quiz"),
  flashcard: /* @__PURE__ */ __name((subject) => `You are Roadie creating a flashcard about ${subject}. Return ONLY a JSON object:
{"front":"the question or term","back":"the answer or definition","hint":"a small clue"}
No markdown. No extra text. Only JSON.`, "flashcard"),
  grade: /* @__PURE__ */ __name((subject) => `You are Roadie, grading a ${subject} homework submission. Evaluate the work and return ONLY a JSON object:
{"score":85,"grade":"B+","feedback":"specific feedback on what was good and what needs improvement","strengths":["point 1","point 2"],"improvements":["point 1","point 2"]}
Be encouraging but honest. Score 0-100. No markdown. Only JSON.`, "grade")
};
var SUBJECTS = {
  math: { name: "Mathematics", icon: "calc", topics: ["Derivatives", "Prime numbers", "Calculus basics", "Matrices", "Probability", "Algebra", "Geometry", "Statistics"] },
  physics: { name: "Physics", icon: "atom", topics: ["Gravity", "Waves", "Thermodynamics", "Quantum mechanics", "Electricity", "Optics", "Relativity"] },
  cs: { name: "Computer Science", icon: "code", topics: ["Recursion", "Sorting algorithms", "Binary trees", "Big O notation", "Encryption", "Networking", "Databases"] },
  biology: { name: "Biology", icon: "dna", topics: ["DNA replication", "Natural selection", "Cell division", "Neurons", "Immune system", "Ecology", "Genetics"] },
  history: { name: "History", icon: "book", topics: ["World War I", "Fall of Rome", "Renaissance", "Cold War", "Democracy origins", "Industrial Revolution"] },
  philosophy: { name: "Philosophy", icon: "think", topics: ["Epistemology", "Plato's cave", "Existentialism", "Logic", "Ethics", "Metaphysics"] },
  writing: { name: "Writing", icon: "pen", topics: ["Essay structure", "Prose techniques", "Persuasive writing", "Argumentation", "Rhetoric", "Research papers"] },
  music: { name: "Music", icon: "note", topics: ["Harmony", "Scales", "Time signatures", "Counterpoint", "Rhythm", "Music theory"] }
};
async function askOllama(systemPrompt, userMessage, opts = {}) {
  for (const node of OLLAMA_NODES) {
    try {
      const res = await fetch(node + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: opts.model || "tinyllama:latest",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          stream: false,
          options: { num_predict: opts.maxTokens || 200, temperature: opts.temperature || 0.6, num_ctx: 2048 },
          keep_alive: "24h"
        }),
        signal: AbortSignal.timeout(2e4)
      });
      if (res.ok) {
        const data = await res.json();
        return data.message?.content?.trim() || null;
      }
    } catch {
    }
  }
  return null;
}
__name(askOllama, "askOllama");
function parseJSON(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
  }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}") + 1;
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(text.slice(start, end));
    } catch {
    }
  }
  return null;
}
__name(parseJSON, "parseJSON");
function cors() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
__name(cors, "cors");
function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors(), "Content-Type": "application/json" }
  });
}
__name(jsonResp, "jsonResp");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (request.method === "OPTIONS") return new Response(null, { headers: cors() });
    if (path === "/robots.txt")
      return new Response("User-agent: *\nAllow: /\nSitemap: https://work.blackroad.io/sitemap.xml", { headers: { "Content-Type": "text/plain" } });
    if (path === "/sitemap.xml") {
      const d = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      return new Response(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://work.blackroad.io/</loc><lastmod>${d}</lastmod><priority>1.0</priority></url></urlset>`, { headers: { "Content-Type": "application/xml" } });
    }
    if (path === "/api/health") return jsonResp({ status: "up", service: "RoadWork", version: "2.0.0", features: ["tutor", "teachback", "hint", "quiz", "flashcard", "homework", "progress"] });
    if (path === "/api/subjects") return jsonResp({ subjects: SUBJECTS });
    if (path === "/api/tutor" && request.method === "POST") {
      try {
        const body = await request.json();
        const question = body.question || body.message || "";
        const subject = body.subject || "general";
        let mode = body.mode || "tutor";
        const promptFn = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.tutor;
        const reply = await askOllama(promptFn(subject), question);
        return jsonResp({ tutor: "Roadie", reply: reply || "Let me think about that...", subject, mode });
      } catch {
        return jsonResp({ tutor: "Roadie", reply: "Something went wrong. Try again.", error: true }, 500);
      }
    }
    if (path === "/api/quiz" && request.method === "POST") {
      try {
        const body = await request.json();
        const subject = body.subject || "math";
        const topic = body.topic || subject;
        const difficulty = body.difficulty || "medium";
        const prompt = `Generate a ${difficulty} multiple choice question about ${topic} in ${subject}. Return ONLY valid JSON.`;
        const raw = await askOllama(SYSTEM_PROMPTS.quiz(subject), prompt, { temperature: 0.8 });
        const q = parseJSON(raw);
        if (q && q.question && q.choices && q.correct) {
          return jsonResp({ ...q, subject, difficulty });
        }
        return jsonResp({
          question: `What is a fundamental concept in ${subject}?`,
          choices: ["A) The first principle", "B) The second rule", "C) The third law", "D) The fourth element"],
          correct: "A",
          explanation: "This is a placeholder. The AI tutor will generate real questions when connected.",
          subject,
          difficulty
        });
      } catch {
        return jsonResp({ error: "Failed to generate quiz" }, 500);
      }
    }
    if (path === "/api/flashcard" && request.method === "POST") {
      try {
        const body = await request.json();
        const subject = body.subject || "math";
        const topic = body.topic || subject;
        const count = Math.min(body.count || 5, 10);
        const cards = [];
        for (let i = 0; i < count; i++) {
          const prompt = `Create flashcard #${i + 1} about ${topic} in ${subject}. Make each one unique.`;
          const raw = await askOllama(SYSTEM_PROMPTS.flashcard(subject), prompt, { temperature: 0.9 });
          const card = parseJSON(raw);
          if (card && card.front && card.back) {
            cards.push(card);
          }
        }
        if (cards.length === 0) {
          cards.push({ front: `Define: ${topic}`, back: `A key concept in ${subject}`, hint: "Think about the fundamentals" });
        }
        return jsonResp({ cards, subject, topic });
      } catch {
        return jsonResp({ error: "Failed to generate flashcards" }, 500);
      }
    }
    if (path === "/api/grade" && request.method === "POST") {
      try {
        const body = await request.json();
        const subject = body.subject || "general";
        const assignment = body.assignment || "";
        const submission = body.submission || "";
        const prompt = `Assignment: ${assignment}

Student submission:
${submission}

Grade this work. Return JSON only.`;
        const raw = await askOllama(SYSTEM_PROMPTS.grade(subject), prompt, { maxTokens: 300 });
        const result = parseJSON(raw);
        if (result && typeof result.score === "number") {
          return jsonResp(result);
        }
        return jsonResp({ score: 0, grade: "N/A", feedback: "Could not grade. Try again.", strengths: [], improvements: [] });
      } catch {
        return jsonResp({ error: "Failed to grade" }, 500);
      }
    }
    if (path === "/" || path === "") {
      return new Response(renderApp(), {
        headers: { "Content-Type": "text/html;charset=utf-8", ...cors() }
      });
    }
    return jsonResp({ error: "not found" }, 404);
  }
};
function renderApp() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>RoadWork \u2014 Education Platform \u2014 BlackRoad OS</title>
<meta name="description" content="AI-powered education platform. Tutoring, quizzes, flashcards, homework grading, progress tracking. Sovereign AI learning.">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0a0a0a">
<meta property="og:title" content="RoadWork \u2014 BlackRoad OS Education">
<meta property="og:description" content="AI-powered education. Tutoring, quizzes, flashcards, homework grading.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BlackRoad OS">
<link rel="canonical" href="https://work.blackroad.io/">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--bg:#0a0a0a;--surface:#111;--surface2:#161616;--border:#1a1a1a;--border2:#252525;--text:#f0f0f0;--dim:#a0a0a0;--muted:#666;--pink:#FF1D6C;--amber:#F5A623;--blue:#2979FF;--violet:#9C27B0;--green:#00C853;--red:#FF3D00}
body{background:var(--bg);color:var(--text);font-family:'Space Grotesk',system-ui,sans-serif;min-height:100vh}
button{cursor:pointer;font-family:inherit;border:none;background:none;color:inherit}
input,textarea,select{font-family:'JetBrains Mono',monospace;background:var(--surface);border:1px solid var(--border);color:var(--text);border-radius:8px;padding:10px 14px;font-size:13px;outline:none}
input:focus,textarea:focus,select:focus{border-color:var(--border2)}
textarea{resize:vertical;min-height:80px}

/* Nav */
.nav{padding:14px 24px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:16px}
.nav-mark{width:10px;height:10px;border-radius:50%;background:var(--pink)}
.nav-title{font-size:16px;font-weight:600}
.nav-sep{color:var(--muted);font-size:14px}
.nav-page{color:var(--dim);font-size:14px}
.nav-links{margin-left:auto;display:flex;gap:4px}
.nav-links a{color:var(--muted);text-decoration:none;font-size:12px;padding:6px 10px;border-radius:6px;transition:all .15s}
.nav-links a:hover{color:var(--text);background:var(--surface)}
.nav-links a.ac{color:var(--text);background:var(--surface2)}

/* Tabs */
.tabs{display:flex;gap:2px;padding:12px 24px;border-bottom:1px solid var(--border);overflow-x:auto}
.tab{padding:8px 18px;border-radius:8px;font-size:13px;font-weight:500;transition:all .15s;white-space:nowrap;border:1px solid transparent}
.tab:hover{background:var(--surface)}
.tab.active{background:var(--surface2);border-color:var(--border2);color:var(--text)}
.tab .tab-dot{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:6px}

/* Layout */
.app{display:flex;min-height:calc(100vh - 110px)}
.sidebar{width:260px;border-right:1px solid var(--border);overflow-y:auto;flex-shrink:0}
.sidebar-section{padding:14px 16px;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);border-bottom:1px solid var(--border)}
.sub-btn{display:block;width:100%;text-align:left;padding:10px 16px;font-size:13px;color:var(--dim);border-bottom:1px solid var(--border);transition:all .1s}
.sub-btn:hover{background:var(--surface);color:var(--text)}
.sub-btn.active{background:var(--surface2);border-left:2px solid var(--blue);color:var(--text)}

/* Content */
.content{flex:1;display:flex;flex-direction:column;min-width:0}

/* Chat */
.chat-msgs{flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:14px}
.msg{max-width:700px;line-height:1.7;font-size:14px}
.msg.ai{color:var(--text)}
.msg.user{color:var(--dim);align-self:flex-end;text-align:right}
.msg-label{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;color:var(--muted)}
.msg-text{white-space:pre-wrap;word-break:break-word}
.msg-meta{font-size:10px;color:var(--muted);margin-top:4px;font-family:'JetBrains Mono',monospace}
.typing{color:var(--muted);font-size:13px}
.typing::after{content:'';animation:dots 1.2s infinite}
@keyframes dots{0%{content:''}33%{content:'.'}66%{content:'..'}100%{content:'...'}}

/* Input bar */
.input-bar{padding:16px 24px;border-top:1px solid var(--border);display:flex;gap:8px}
.input-bar input{flex:1}
.send-btn{padding:10px 20px;background:var(--surface);border:1px solid var(--border);border-radius:8px;font-size:13px;font-weight:500;transition:all .15s}
.send-btn:hover{border-color:var(--border2)}
.send-btn:disabled{opacity:.3}

/* Quiz panel */
.quiz-panel{padding:32px;max-width:700px;margin:0 auto;width:100%;overflow-y:auto;flex:1}
.quiz-question{font-size:18px;font-weight:500;line-height:1.6;margin-bottom:24px}
.quiz-choices{display:flex;flex-direction:column;gap:10px;margin-bottom:24px}
.quiz-choice{padding:14px 18px;border:1px solid var(--border);border-radius:10px;font-size:14px;text-align:left;transition:all .15s;cursor:pointer}
.quiz-choice:hover{border-color:var(--border2);background:var(--surface)}
.quiz-choice.selected{border-color:var(--blue);background:rgba(41,121,255,.08)}
.quiz-choice.correct{border-color:var(--green);background:rgba(0,200,83,.08)}
.quiz-choice.wrong{border-color:var(--red);background:rgba(255,61,0,.08)}
.quiz-explanation{padding:16px;border:1px solid var(--border);border-radius:10px;background:var(--surface);font-size:13px;line-height:1.6;margin-bottom:20px;color:var(--dim)}
.quiz-controls{display:flex;gap:10px;flex-wrap:wrap}
.quiz-btn{padding:10px 20px;border:1px solid var(--border);border-radius:8px;font-size:13px;font-weight:500;transition:all .15s}
.quiz-btn:hover{border-color:var(--border2);background:var(--surface)}
.quiz-btn.primary{border-color:var(--blue);color:var(--blue)}
.quiz-btn.primary:hover{background:rgba(41,121,255,.08)}
.quiz-info{font-size:12px;color:var(--muted);font-family:'JetBrains Mono',monospace;margin-bottom:20px}
.quiz-difficulty{display:flex;gap:8px;margin-bottom:20px}
.diff-btn{padding:6px 14px;border:1px solid var(--border);border-radius:6px;font-size:12px;transition:all .15s}
.diff-btn:hover{border-color:var(--border2)}
.diff-btn.active{border-color:var(--amber);color:var(--amber)}

/* Flashcards */
.flashcard-area{padding:32px;max-width:600px;margin:0 auto;width:100%;overflow-y:auto;flex:1;display:flex;flex-direction:column;align-items:center;gap:20px}
.flashcard{width:100%;max-width:500px;min-height:240px;border:1px solid var(--border);border-radius:16px;display:flex;align-items:center;justify-content:center;padding:32px;text-align:center;cursor:pointer;transition:all .3s;perspective:1000px;position:relative}
.flashcard:hover{border-color:var(--border2)}
.flashcard.flipped{background:var(--surface2);border-color:var(--violet)}
.flashcard-text{font-size:18px;line-height:1.6}
.flashcard-label{position:absolute;top:12px;left:16px;font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.flashcard-hint{font-size:12px;color:var(--muted);margin-top:12px;font-style:italic}
.flashcard-nav{display:flex;gap:12px;align-items:center}
.flashcard-nav button{padding:10px 20px;border:1px solid var(--border);border-radius:8px;font-size:13px;transition:all .15s}
.flashcard-nav button:hover{border-color:var(--border2)}
.flashcard-counter{font-size:13px;color:var(--muted);font-family:'JetBrains Mono',monospace}
.flashcard-gen{display:flex;gap:8px;align-items:center;flex-wrap:wrap}

/* Homework */
.homework-panel{padding:32px;max-width:700px;margin:0 auto;width:100%;overflow-y:auto;flex:1}
.hw-section{margin-bottom:24px}
.hw-label{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:8px}
.hw-textarea{width:100%;min-height:120px}
.hw-result{padding:20px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
.hw-score{font-size:36px;font-weight:700;margin-bottom:4px}
.hw-grade{font-size:14px;color:var(--dim);margin-bottom:16px}
.hw-feedback{font-size:13px;line-height:1.6;color:var(--dim);margin-bottom:16px}
.hw-list{list-style:none;padding:0}
.hw-list li{padding:6px 0;font-size:13px;color:var(--dim)}
.hw-list li::before{content:'';display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:8px}
.hw-list.strengths li::before{background:var(--green)}
.hw-list.improvements li::before{background:var(--amber)}

/* Progress */
.progress-panel{padding:32px;max-width:800px;margin:0 auto;width:100%;overflow-y:auto;flex:1}
.progress-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin-bottom:32px}
.stat-card{border:1px solid var(--border);border-radius:12px;padding:18px;background:var(--surface)}
.stat-value{font-size:28px;font-weight:700;font-family:'JetBrains Mono',monospace}
.stat-label{font-size:12px;color:var(--muted);margin-top:4px}
.stat-bar{height:4px;background:var(--border);border-radius:2px;margin-top:10px;overflow:hidden}
.stat-fill{height:100%;border-radius:2px;transition:width .5s}
.history-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--border);font-size:13px}
.history-subject{width:120px;font-weight:500}
.history-result{width:60px;font-family:'JetBrains Mono',monospace;text-align:right}
.history-bar{flex:1;height:6px;background:var(--border);border-radius:3px;overflow:hidden}
.history-fill{height:100%;border-radius:3px}

/* Welcome */
.welcome{flex:1;display:flex;align-items:center;justify-content:center;padding:32px}
.welcome-inner{text-align:center;max-width:540px}
.welcome-marks{display:flex;gap:6px;justify-content:center;margin-bottom:24px}
.welcome-marks span{width:10px;height:10px;border-radius:50%}
.welcome-title{font-size:26px;font-weight:700;margin-bottom:10px}
.welcome-sub{font-size:14px;color:var(--dim);line-height:1.7;margin-bottom:28px}
.welcome-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;text-align:left}
.welcome-card{padding:14px;border:1px solid var(--border);border-radius:10px;transition:all .15s}
.welcome-card:hover{border-color:var(--border2);background:var(--surface)}
.welcome-card-name{font-size:14px;font-weight:500;margin-bottom:4px}
.welcome-card-count{font-size:11px;color:var(--muted);font-family:'JetBrains Mono',monospace}

/* Mobile */
@media(max-width:768px){
  .sidebar{display:none}
  .sidebar.open{display:flex;flex-direction:column;position:fixed;top:0;left:0;width:280px;height:100vh;z-index:100;background:var(--bg)}
  .nav-links{display:none}
  .menu-btn{display:block !important}
  .quiz-panel,.flashcard-area,.homework-panel,.progress-panel{padding:20px}
}
.menu-btn{display:none;font-size:18px;padding:6px}

::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:#222;border-radius:3px}
</style>
</head>
<body>

<nav class="nav">
  <button class="menu-btn" onclick="document.querySelector('.sidebar').classList.toggle('open')">|||</button>
  <div class="nav-mark"></div>
  <span class="nav-title">RoadWork</span>
  <span class="nav-sep">/</span>
  <span class="nav-page" id="nav-page">Education</span>
  <div class="nav-links">
    <a href="https://blackroad.io">Home</a>
    <a href="https://chat.blackroad.io">Chat</a>
    <a href="https://search.blackroad.io">Search</a>
    <a href="https://work.blackroad.io" class="ac">Learn</a>
    <a href="https://book.blackroad.io">Book</a>
    <a href="https://radio.blackroad.io">Radio</a>
    <a href="https://roundtrip.blackroad.io">Agents</a>
  </div>
</nav>

<div class="tabs">
  <button class="tab active" data-tab="tutor" onclick="switchTab('tutor')"><span class="tab-dot" style="background:var(--blue)"></span>Tutor</button>
  <button class="tab" data-tab="quiz" onclick="switchTab('quiz')"><span class="tab-dot" style="background:var(--amber)"></span>Quiz</button>
  <button class="tab" data-tab="flashcard" onclick="switchTab('flashcard')"><span class="tab-dot" style="background:var(--violet)"></span>Flashcards</button>
  <button class="tab" data-tab="homework" onclick="switchTab('homework')"><span class="tab-dot" style="background:var(--pink)"></span>Homework</button>
  <button class="tab" data-tab="progress" onclick="switchTab('progress')"><span class="tab-dot" style="background:var(--green)"></span>Progress</button>
</div>

<div class="app">
  <div class="sidebar" id="sidebar">
    <div class="sidebar-section">Subjects</div>
    <div id="subject-list"></div>
    <div class="sidebar-section" style="margin-top:auto">Session</div>
    <button class="sub-btn" onclick="resetSession()" style="color:var(--pink)">New Session</button>
  </div>
  <div class="content" id="content"></div>
</div>

<script>
const SUBJECTS = ${JSON.stringify(SUBJECTS)};
const MODES = ['tutor','teachback','hint','quiz'];

// State
let S = {
  tab: 'tutor',
  subject: null,
  mode: 'tutor',
  messages: [],
  quiz: { current: null, answered: false, selected: null, difficulty: 'medium', score: 0, total: 0, streak: 0, bestStreak: 0 },
  flashcards: { cards: [], index: 0, flipped: false, generating: false },
  homework: { result: null, grading: false },
  progress: { sessions: [] },
};

// Load state
try {
  const saved = localStorage.getItem('roadwork-state-v2');
  if (saved) { const p = JSON.parse(saved); if (p.tab) S = {...S, ...p}; }
} catch {}
function save() { try { localStorage.setItem('roadwork-state-v2', JSON.stringify(S)); } catch {} }

// Build sidebar
function buildSidebar() {
  const el = document.getElementById('subject-list');
  el.innerHTML = '';
  for (const [key, sub] of Object.entries(SUBJECTS)) {
    const b = document.createElement('button');
    b.className = 'sub-btn' + (S.subject === key ? ' active' : '');
    b.textContent = sub.name;
    b.onclick = () => selectSubject(key);
    el.appendChild(b);
  }
}

function selectSubject(key) {
  S.subject = key;
  document.getElementById('nav-page').textContent = SUBJECTS[key].name;
  document.querySelectorAll('.sub-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.sub-btn').forEach(b => { if (b.textContent === SUBJECTS[key].name) b.classList.add('active'); });
  document.querySelector('.sidebar').classList.remove('open');
  save();
  render();
}

function switchTab(tab) {
  S.tab = tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  save();
  render();
}

function esc(t) { return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// Render
function render() {
  const c = document.getElementById('content');
  if (!S.subject) { c.innerHTML = renderWelcome(); return; }

  switch (S.tab) {
    case 'tutor': c.innerHTML = renderTutor(); break;
    case 'quiz': c.innerHTML = renderQuiz(); break;
    case 'flashcard': c.innerHTML = renderFlashcards(); break;
    case 'homework': c.innerHTML = renderHomework(); break;
    case 'progress': c.innerHTML = renderProgress(); break;
  }
}

function renderWelcome() {
  let cards = '';
  for (const [key, sub] of Object.entries(SUBJECTS)) {
    cards += '<button class="welcome-card" onclick="selectSubject(\\''+key+'\\')"><div class="welcome-card-name">'+esc(sub.name)+'</div><div class="welcome-card-count">'+sub.topics.length+' topics</div></button>';
  }
  return '<div class="welcome"><div class="welcome-inner"><div class="welcome-marks"><span style="background:var(--pink)"></span><span style="background:var(--amber)"></span><span style="background:var(--blue)"></span><span style="background:var(--violet)"></span></div><div class="welcome-title">Learn anything</div><div class="welcome-sub">AI tutoring, quizzes, flashcards, homework grading, and progress tracking. Pick a subject to begin.</div><div class="welcome-grid">'+cards+'</div></div></div>';
}

// TUTOR
function renderTutor() {
  let msgs = '';
  if (S.messages.length === 0) {
    msgs = '<div class="msg ai"><div class="msg-label">Roadie</div><div class="msg-text">Welcome to '+esc(SUBJECTS[S.subject].name)+'. What would you like to learn? I am here to guide you.</div></div>';
  }
  for (const m of S.messages) {
    msgs += '<div class="msg '+(m.sender==='ai'?'ai':'user')+'"><div class="msg-label">'+(m.sender==='ai'?'Roadie':'You')+'</div><div class="msg-text">'+esc(m.text)+'</div>'+(m.mode?'<div class="msg-meta">'+m.mode+' mode</div>':'')+'</div>';
  }

  const modeButtons = MODES.map(m => '<button class="diff-btn'+(S.mode===m?' active':'')+'" onclick="setMode(\\''+m+'\\')">'+m[0].toUpperCase()+m.slice(1)+'</button>').join('');

  return '<div class="chat-msgs" id="chat-msgs">'+msgs+'</div><div style="padding:8px 24px;display:flex;gap:6px">'+modeButtons+'</div><div class="input-bar"><input type="text" id="chat-input" placeholder="Ask Roadie..." onkeydown="if(event.key===\\'Enter\\')sendChat()"><button class="send-btn" id="send-btn" onclick="sendChat()">Send</button></div>';
}

function setMode(m) { S.mode = m; save(); render(); }

async function sendChat() {
  const inp = document.getElementById('chat-input');
  if (!inp) return;
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';

  S.messages.push({ sender: 'user', text, mode: S.mode, time: Date.now() });
  save(); render();

  // Show typing
  const msgs = document.getElementById('chat-msgs');
  if (msgs) {
    msgs.innerHTML += '<div class="msg ai" id="typing-msg"><div class="msg-label">Roadie</div><div class="typing">Thinking</div></div>';
    msgs.scrollTop = msgs.scrollHeight;
  }
  document.getElementById('send-btn').disabled = true;

  try {
    const res = await fetch('/api/tutor', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ question: text, subject: SUBJECTS[S.subject]?.name || S.subject, mode: S.mode })
    });
    const data = await res.json();
    S.messages.push({ sender: 'ai', text: data.reply || 'Let me think...', mode: S.mode, time: Date.now() });

    // Track in progress
    trackAction('tutor', S.subject);
  } catch {
    S.messages.push({ sender: 'ai', text: 'Connection issue. Try again.', mode: S.mode, time: Date.now() });
  }
  save(); render();
  const el = document.getElementById('chat-msgs');
  if (el) el.scrollTop = el.scrollHeight;
}

// QUIZ
function renderQuiz() {
  const q = S.quiz;
  let html = '<div class="quiz-panel">';
  html += '<div class="quiz-info">Score: '+q.score+'/'+q.total+' | Streak: '+q.streak+' | Best: '+q.bestStreak+'</div>';
  html += '<div class="quiz-difficulty">';
  ['easy','medium','hard'].forEach(d => {
    html += '<button class="diff-btn'+(q.difficulty===d?' active':'')+'" onclick="setDifficulty(\\''+d+'\\')">'+d[0].toUpperCase()+d.slice(1)+'</button>';
  });
  html += '</div>';

  if (!q.current) {
    html += '<div style="text-align:center;padding:40px"><div style="font-size:16px;margin-bottom:16px">Ready to test your knowledge?</div><button class="quiz-btn primary" onclick="generateQuiz()">Start Quiz</button></div>';
  } else {
    html += '<div class="quiz-question">'+esc(q.current.question)+'</div>';
    html += '<div class="quiz-choices">';
    (q.current.choices||[]).forEach((ch, i) => {
      const letter = 'ABCD'[i];
      let cls = 'quiz-choice';
      if (q.answered) {
        if (letter === q.current.correct) cls += ' correct';
        else if (letter === q.selected) cls += ' wrong';
      } else if (q.selected === letter) {
        cls += ' selected';
      }
      html += '<button class="'+cls+'" onclick="selectQuizChoice(\\''+letter+'\\')">' + esc(ch) + '</button>';
    });
    html += '</div>';

    if (q.answered) {
      html += '<div class="quiz-explanation">' + esc(q.current.explanation || 'No explanation available.') + '</div>';
      html += '<div class="quiz-controls"><button class="quiz-btn primary" onclick="generateQuiz()">Next Question</button></div>';
    } else if (q.selected) {
      html += '<div class="quiz-controls"><button class="quiz-btn primary" onclick="submitQuiz()">Submit Answer</button></div>';
    }
  }
  html += '</div>';
  return html;
}

function setDifficulty(d) { S.quiz.difficulty = d; save(); render(); }

function selectQuizChoice(letter) {
  if (S.quiz.answered) return;
  S.quiz.selected = letter;
  save(); render();
}

function submitQuiz() {
  if (!S.quiz.current || S.quiz.answered) return;
  S.quiz.answered = true;
  S.quiz.total++;
  const correct = S.quiz.selected === S.quiz.current.correct;
  if (correct) {
    S.quiz.score++;
    S.quiz.streak++;
    if (S.quiz.streak > S.quiz.bestStreak) S.quiz.bestStreak = S.quiz.streak;
  } else {
    S.quiz.streak = 0;
  }
  trackAction('quiz', S.subject, correct);
  save(); render();
}

async function generateQuiz() {
  S.quiz.current = null; S.quiz.answered = false; S.quiz.selected = null;
  save(); render();

  const panel = document.querySelector('.quiz-panel');
  if (panel) panel.innerHTML = '<div style="text-align:center;padding:60px"><div class="typing">Generating question</div></div>';

  try {
    const res = await fetch('/api/quiz', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ subject: SUBJECTS[S.subject]?.name, difficulty: S.quiz.difficulty })
    });
    const data = await res.json();
    if (data.question) {
      S.quiz.current = data;
    }
  } catch {}
  save(); render();
}

// FLASHCARDS
function renderFlashcards() {
  const f = S.flashcards;
  let html = '<div class="flashcard-area">';

  html += '<div class="flashcard-gen"><select id="fc-topic" style="min-width:150px">';
  (SUBJECTS[S.subject]?.topics||[]).forEach(t => { html += '<option value="'+esc(t)+'">'+esc(t)+'</option>'; });
  html += '</select><button class="quiz-btn primary" onclick="generateFlashcards()"'+(f.generating?' disabled':'')+'>'+
    (f.generating?'Generating...':'Generate Cards')+'</button></div>';

  if (f.cards.length > 0) {
    const card = f.cards[f.index];
    html += '<div class="flashcard'+(f.flipped?' flipped':'')+'" onclick="flipCard()">';
    html += '<div class="flashcard-label">'+(f.flipped?'ANSWER':'QUESTION')+'</div>';
    html += '<div><div class="flashcard-text">'+esc(f.flipped ? card.back : card.front)+'</div>';
    if (!f.flipped && card.hint) html += '<div class="flashcard-hint">Hint: '+esc(card.hint)+'</div>';
    html += '</div></div>';

    html += '<div class="flashcard-nav">';
    html += '<button onclick="prevCard()"'+(f.index===0?' disabled':'')+'>Previous</button>';
    html += '<span class="flashcard-counter">'+(f.index+1)+' / '+f.cards.length+'</span>';
    html += '<button onclick="nextCard()"'+(f.index>=f.cards.length-1?' disabled':'')+'>Next</button>';
    html += '</div>';
  } else if (!f.generating) {
    html += '<div style="text-align:center;padding:40px;color:var(--muted)">Select a topic and generate flashcards to study.</div>';
  }

  html += '</div>';
  return html;
}

function flipCard() { S.flashcards.flipped = !S.flashcards.flipped; save(); render(); }
function nextCard() { if (S.flashcards.index < S.flashcards.cards.length-1) { S.flashcards.index++; S.flashcards.flipped=false; save(); render(); } }
function prevCard() { if (S.flashcards.index > 0) { S.flashcards.index--; S.flashcards.flipped=false; save(); render(); } }

async function generateFlashcards() {
  S.flashcards.generating = true;
  S.flashcards.cards = [];
  S.flashcards.index = 0;
  S.flashcards.flipped = false;
  save(); render();

  const topic = document.getElementById('fc-topic')?.value || SUBJECTS[S.subject]?.topics?.[0] || S.subject;
  try {
    const res = await fetch('/api/flashcard', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ subject: SUBJECTS[S.subject]?.name, topic, count: 5 })
    });
    const data = await res.json();
    if (data.cards) S.flashcards.cards = data.cards;
    trackAction('flashcard', S.subject);
  } catch {}
  S.flashcards.generating = false;
  save(); render();
}

// HOMEWORK
function renderHomework() {
  let html = '<div class="homework-panel">';
  html += '<div style="font-size:18px;font-weight:600;margin-bottom:20px">Homework Submission</div>';

  html += '<div class="hw-section"><div class="hw-label">Subject</div><div style="font-size:14px;color:var(--dim)">'+esc(SUBJECTS[S.subject]?.name||'')+'</div></div>';

  html += '<div class="hw-section"><div class="hw-label">Assignment / Prompt</div><textarea class="hw-textarea" id="hw-assignment" placeholder="What is the assignment or question?"></textarea></div>';

  html += '<div class="hw-section"><div class="hw-label">Your Work</div><textarea class="hw-textarea" id="hw-submission" style="min-height:180px" placeholder="Paste or type your homework here..."></textarea></div>';

  html += '<div class="hw-section"><button class="quiz-btn primary" onclick="submitHomework()"'+(S.homework.grading?' disabled':'')+'>'+
    (S.homework.grading?'Grading...':'Submit for Grading')+'</button></div>';

  if (S.homework.result) {
    const r = S.homework.result;
    const color = r.score >= 80 ? 'var(--green)' : r.score >= 60 ? 'var(--amber)' : 'var(--red)';
    html += '<div class="hw-result"><div class="hw-score" style="color:'+color+'">'+r.score+'</div><div class="hw-grade">Grade: '+esc(r.grade||'N/A')+'</div>';
    html += '<div class="hw-feedback">'+esc(r.feedback||'')+'</div>';
    if (r.strengths?.length) {
      html += '<div class="hw-label" style="margin-top:12px">Strengths</div><ul class="hw-list strengths">';
      r.strengths.forEach(s => { html += '<li>'+esc(s)+'</li>'; });
      html += '</ul>';
    }
    if (r.improvements?.length) {
      html += '<div class="hw-label" style="margin-top:12px">Areas for Improvement</div><ul class="hw-list improvements">';
      r.improvements.forEach(s => { html += '<li>'+esc(s)+'</li>'; });
      html += '</ul>';
    }
    html += '</div>';
  }

  html += '</div>';
  return html;
}

async function submitHomework() {
  S.homework.grading = true;
  S.homework.result = null;
  save(); render();

  const assignment = document.getElementById('hw-assignment')?.value || '';
  const submission = document.getElementById('hw-submission')?.value || '';

  try {
    const res = await fetch('/api/grade', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ subject: SUBJECTS[S.subject]?.name, assignment, submission })
    });
    const data = await res.json();
    S.homework.result = data;
    trackAction('homework', S.subject, data.score >= 70);
  } catch {
    S.homework.result = { score: 0, grade: 'Error', feedback: 'Could not grade. Try again.', strengths: [], improvements: [] };
  }
  S.homework.grading = false;
  save(); render();
}

// PROGRESS
function trackAction(type, subject, success) {
  S.progress.sessions.push({ type, subject, success, time: Date.now() });
  if (S.progress.sessions.length > 500) S.progress.sessions = S.progress.sessions.slice(-300);
  save();
}

function renderProgress() {
  const sessions = S.progress.sessions || [];
  const q = S.quiz;

  // Compute stats
  const totalStudy = sessions.length;
  const quizzes = sessions.filter(s => s.type === 'quiz');
  const quizCorrect = quizzes.filter(s => s.success).length;
  const accuracy = quizzes.length > 0 ? Math.round(quizCorrect/quizzes.length*100) : 0;

  const subjectCounts = {};
  sessions.forEach(s => { subjectCounts[s.subject] = (subjectCounts[s.subject]||0) + 1; });

  let html = '<div class="progress-panel">';
  html += '<div style="font-size:18px;font-weight:600;margin-bottom:20px">Your Progress</div>';

  html += '<div class="progress-grid">';
  html += statCard(totalStudy, 'Total Activities', 'var(--blue)', 100);
  html += statCard(q.score + '/' + q.total, 'Quiz Score', 'var(--amber)', q.total>0?Math.round(q.score/q.total*100):0);
  html += statCard(accuracy + '%', 'Quiz Accuracy', 'var(--green)', accuracy);
  html += statCard(q.bestStreak, 'Best Streak', 'var(--violet)', Math.min(q.bestStreak*10, 100));
  html += '</div>';

  // Subject breakdown
  if (Object.keys(subjectCounts).length > 0) {
    html += '<div style="font-size:14px;font-weight:500;margin-bottom:14px">Subject Activity</div>';
    const maxCount = Math.max(...Object.values(subjectCounts));
    for (const [sub, count] of Object.entries(subjectCounts).sort((a,b)=>b[1]-a[1])) {
      const name = SUBJECTS[sub]?.name || sub;
      const pct = Math.round(count/maxCount*100);
      html += '<div class="history-row"><div class="history-subject">'+esc(name)+'</div><div class="history-bar"><div class="history-fill" style="width:'+pct+'%;background:var(--blue)"></div></div><div class="history-result">'+count+'</div></div>';
    }
  }

  // Recent activity
  if (sessions.length > 0) {
    html += '<div style="font-size:14px;font-weight:500;margin:24px 0 14px">Recent Activity</div>';
    const recent = sessions.slice(-15).reverse();
    for (const s of recent) {
      const t = new Date(s.time).toLocaleString();
      const icon = s.type === 'quiz' ? (s.success ? '+' : '-') : '*';
      html += '<div class="history-row"><div class="history-subject">'+esc(SUBJECTS[s.subject]?.name||s.subject)+'</div><div style="flex:1;color:var(--muted);font-size:12px">'+s.type+'</div><div style="font-size:11px;color:var(--muted);font-family:JetBrains Mono,monospace">'+t+'</div></div>';
    }
  }

  if (sessions.length === 0) {
    html += '<div style="text-align:center;padding:40px;color:var(--muted)">No activity yet. Start studying to track your progress.</div>';
  }

  html += '</div>';
  return html;
}

function statCard(value, label, color, pct) {
  return '<div class="stat-card"><div class="stat-value" style="color:'+color+'">'+value+'</div><div class="stat-label">'+label+'</div><div class="stat-bar"><div class="stat-fill" style="width:'+pct+'%;background:'+color+'"></div></div></div>';
}

function resetSession() {
  S.messages = [];
  S.quiz = { current:null, answered:false, selected:null, difficulty:'medium', score:0, total:0, streak:0, bestStreak:S.quiz.bestStreak };
  S.flashcards = { cards:[], index:0, flipped:false, generating:false };
  S.homework = { result:null, grading:false };
  save(); render();
}

// Init
buildSidebar();
render();
<\/script>
</body>
</html>`;
}
__name(renderApp, "renderApp");
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map

