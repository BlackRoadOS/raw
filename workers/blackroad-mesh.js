var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, Upgrade"
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    try {
      if (path === "/mesh.js" || path === "/m.js") {
        return new Response(MESH_JS, {
          headers: { ...cors, "content-type": "application/javascript", "cache-control": "public, max-age=300" }
        });
      }
      if (path === "/ws/signal") {
        const roomId = url.searchParams.get("room") || "global";
        const id = env.SIGNAL.idFromName(roomId);
        const stub = env.SIGNAL.get(id);
        return stub.fetch(request);
      }
      if (path === "/api/register" && request.method === "POST") {
        return await handleRegister(request, env, cors);
      }
      if (path === "/api/heartbeat" && request.method === "POST") {
        return await handleHeartbeat(request, env, cors);
      }
      if (path === "/api/peers") {
        return await handleGetPeers(url, env, cors);
      }
      if (path === "/api/task" && request.method === "POST") {
        return await handleSubmitTask(request, env, cors);
      }
      if (path.startsWith("/api/task/") && request.method === "GET") {
        const taskId = path.split("/").pop();
        return await handleGetTask(taskId, env, cors);
      }
      if (path === "/api/stats") {
        return await handleMeshStats(env, cors);
      }
      return env.ASSETS.fetch(request);
    } catch (err) {
      return json({ error: err.message }, 500, cors);
    }
  }
};
async function handleRegister(request, env, cors) {
  const data = await request.json();
  const cf = request.cf || {};
  const node = {
    id: data.id || "n_" + randomHex(8),
    type: data.type || "browser",
    // browser, pi, server
    // Capabilities
    webgpu: data.webgpu || false,
    wasm: data.wasm !== false,
    gpu_name: data.gpu_name || "",
    cores: data.cores || navigator?.hardwareConcurrency || 0,
    memory_gb: data.memory_gb || 0,
    tops: data.tops || 0,
    // estimated TOPS
    // Models loaded
    models: data.models || [],
    // Geo
    country: cf.country || "",
    region: cf.region || "",
    city: cf.city || "",
    colo: cf.colo || "",
    // Cloudflare colo (nearest edge)
    // Status
    status: "online",
    capacity: data.capacity || 1,
    // 0-1 available capacity
    last_seen: Date.now()
  };
  await env.MESH_STATE.put(`node:${node.id}`, JSON.stringify(node), { expirationTtl: 300 });
  const meshCount = parseInt(await env.MESH_STATE.get("mesh:node_count") || "0") + 1;
  await env.MESH_STATE.put("mesh:node_count", String(meshCount), { expirationTtl: 600 });
  await env.DB.prepare(`
    INSERT INTO events (type, vid, country, browser, site, ts, props)
    VALUES ('mesh_join', ?, ?, ?, 'mesh', ?, ?)
  `).bind(node.id, node.country, node.type, Date.now(), JSON.stringify({
    webgpu: node.webgpu,
    tops: node.tops,
    gpu: node.gpu_name
  })).run();
  return json({ ok: true, node_id: node.id, mesh_nodes: meshCount }, 200, cors);
}
__name(handleRegister, "handleRegister");
async function handleHeartbeat(request, env, cors) {
  const data = await request.json();
  if (!data.id) return json({ error: "node id required" }, 400, cors);
  const existing = await env.MESH_STATE.get(`node:${data.id}`, "json");
  if (!existing) return json({ error: "node not registered" }, 404, cors);
  existing.last_seen = Date.now();
  existing.capacity = data.capacity ?? existing.capacity;
  existing.status = "online";
  await env.MESH_STATE.put(`node:${data.id}`, JSON.stringify(existing), { expirationTtl: 300 });
  return json({ ok: true }, 200, cors);
}
__name(handleHeartbeat, "handleHeartbeat");
async function handleGetPeers(url, env, cors) {
  const requesterId = url.searchParams.get("id") || "";
  const limit = parseInt(url.searchParams.get("limit") || "10");
  const list = await env.MESH_STATE.list({ prefix: "node:", limit: 50 });
  const peers = [];
  for (const key of list.keys) {
    const node = await env.MESH_STATE.get(key.name, "json");
    if (node && node.id !== requesterId && node.status === "online") {
      peers.push({
        id: node.id,
        type: node.type,
        webgpu: node.webgpu,
        tops: node.tops,
        capacity: node.capacity,
        colo: node.colo,
        country: node.country
      });
    }
    if (peers.length >= limit) break;
  }
  peers.sort((a, b) => b.capacity - a.capacity);
  return json({ peers, total: list.keys.length }, 200, cors);
}
__name(handleGetPeers, "handleGetPeers");
async function handleSubmitTask(request, env, cors) {
  const data = await request.json();
  const taskId = "t_" + randomHex(8);
  const task = {
    id: taskId,
    type: data.type || "inference",
    // inference, embedding, classify
    model: data.model || "default",
    prompt: data.prompt || "",
    params: data.params || {},
    status: "queued",
    assigned_to: null,
    result: null,
    created_at: Date.now(),
    completed_at: null
  };
  await env.MESH_STATE.put(`task:${taskId}`, JSON.stringify(task), { expirationTtl: 3600 });
  const list = await env.MESH_STATE.list({ prefix: "node:", limit: 20 });
  let bestNode = null;
  let bestCapacity = 0;
  for (const key of list.keys) {
    const node = await env.MESH_STATE.get(key.name, "json");
    if (node && node.status === "online" && node.capacity > bestCapacity) {
      if (data.require_webgpu && !node.webgpu) continue;
      bestNode = node;
      bestCapacity = node.capacity;
    }
  }
  if (bestNode) {
    task.status = "assigned";
    task.assigned_to = bestNode.id;
    await env.MESH_STATE.put(`task:${taskId}`, JSON.stringify(task), { expirationTtl: 3600 });
  }
  return json({
    ok: true,
    task_id: taskId,
    status: task.status,
    assigned_to: task.assigned_to,
    poll: `/api/task/${taskId}`
  }, 202, cors);
}
__name(handleSubmitTask, "handleSubmitTask");
async function handleGetTask(taskId, env, cors) {
  const task = await env.MESH_STATE.get(`task:${taskId}`, "json");
  if (!task) return json({ error: "task not found" }, 404, cors);
  return json(task, 200, cors);
}
__name(handleGetTask, "handleGetTask");
async function handleMeshStats(env, cors) {
  const list = await env.MESH_STATE.list({ prefix: "node:", limit: 100 });
  let totalTOPS = 0;
  let browserNodes = 0;
  let piNodes = 0;
  let webgpuNodes = 0;
  const countries = /* @__PURE__ */ new Set();
  for (const key of list.keys) {
    const node = await env.MESH_STATE.get(key.name, "json");
    if (node) {
      totalTOPS += node.tops || 0;
      if (node.type === "browser") browserNodes++;
      if (node.type === "pi") piNodes++;
      if (node.webgpu) webgpuNodes++;
      if (node.country) countries.add(node.country);
    }
  }
  return json({
    total_nodes: list.keys.length,
    browser_nodes: browserNodes,
    pi_nodes: piNodes,
    webgpu_nodes: webgpuNodes,
    total_tops: totalTOPS,
    countries: countries.size,
    country_list: [...countries]
  }, 200, cors);
}
__name(handleMeshStats, "handleMeshStats");
var SignalRoom = class {
  static {
    __name(this, "SignalRoom");
  }
  constructor(state) {
    this.state = state;
    this.sessions = /* @__PURE__ */ new Map();
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const nodeId = url.searchParams.get("id") || "n_" + Math.random().toString(36).slice(2, 10);
    server.accept();
    this.sessions.set(server, { id: nodeId, joinedAt: Date.now() });
    this.broadcast({ type: "peer_joined", id: nodeId, total: this.sessions.size }, server);
    const peers = [];
    for (const [, info] of this.sessions) {
      if (info.id !== nodeId) peers.push(info.id);
    }
    server.send(JSON.stringify({ type: "peers", peers, total: this.sessions.size }));
    server.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (msg.to) {
        for (const [ws, info] of this.sessions) {
          if (info.id === msg.to) {
            ws.send(JSON.stringify({ ...msg, from: nodeId }));
            break;
          }
        }
      }
      if (msg.type === "task_result") {
        this.broadcast({ type: "task_result", task_id: msg.task_id, result: msg.result, from: nodeId });
      }
    });
    server.addEventListener("close", () => {
      this.sessions.delete(server);
      this.broadcast({ type: "peer_left", id: nodeId, total: this.sessions.size });
    });
    server.addEventListener("error", () => {
      this.sessions.delete(server);
    });
    return new Response(null, { status: 101, webSocket: client });
  }
  broadcast(msg, exclude = null) {
    const data = JSON.stringify(msg);
    for (const [ws] of this.sessions) {
      if (ws !== exclude) {
        try {
          ws.send(data);
        } catch {
        }
      }
    }
  }
};
var MESH_JS = `(function(){
'use strict';
var SIGNAL_URL=document.currentScript&&document.currentScript.src?document.currentScript.src.replace(/\\/m(?:esh)?\\.js$/,''):'https://mesh.blackroad.io';
var WS_URL=SIGNAL_URL.replace('https://','wss://').replace('http://','ws://');
var nodeId='n_'+Math.random().toString(36).slice(2,10);
var ws,peers={},capacity=1.0;

// \u2500\u2500\u2500 Detect capabilities \u2500\u2500\u2500
var caps={
  webgpu:!!navigator.gpu,
  wasm:typeof WebAssembly==='object',
  cores:navigator.hardwareConcurrency||1,
  memory_gb:navigator.deviceMemory||0,
  gpu_name:'',
  tops:0
};

// Estimate TOPS based on device
if(caps.webgpu) caps.tops=caps.cores*0.5; // rough: 0.5 TOPS per core with WebGPU
else if(caps.wasm) caps.tops=caps.cores*0.1; // WASM fallback

// \u2500\u2500\u2500 Register with mesh \u2500\u2500\u2500
function register(){
  fetch(SIGNAL_URL+'/api/register',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:nodeId,...caps,type:'browser',capacity:capacity})
  }).catch(function(){});
}

// \u2500\u2500\u2500 Heartbeat (every 60s) \u2500\u2500\u2500
function heartbeat(){
  fetch(SIGNAL_URL+'/api/heartbeat',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:nodeId,capacity:capacity})
  }).catch(function(){});
}

// \u2500\u2500\u2500 WebSocket signaling \u2500\u2500\u2500
function connectSignal(){
  try{
    ws=new WebSocket(WS_URL+'/ws/signal?room=global&id='+nodeId);
  }catch(e){return}

  ws.onopen=function(){
    console.log('[mesh] connected to signal server, node: '+nodeId);
  };

  ws.onmessage=function(e){
    var msg;
    try{msg=JSON.parse(e.data)}catch{return}

    if(msg.type==='peers'){
      // Got peer list \u2014 initiate WebRTC connections
      msg.peers.forEach(function(peerId){
        if(!peers[peerId]) createPeerConnection(peerId,true);
      });
    }
    else if(msg.type==='peer_joined'){
      console.log('[mesh] peer joined: '+msg.id+' (total: '+msg.total+')');
    }
    else if(msg.type==='peer_left'){
      if(peers[msg.id]){
        peers[msg.id].close();
        delete peers[msg.id];
      }
    }
    // WebRTC signaling relay
    else if(msg.type==='offer'){
      handleOffer(msg);
    }
    else if(msg.type==='answer'){
      handleAnswer(msg);
    }
    else if(msg.type==='ice-candidate'){
      handleICE(msg);
    }
    // Task assignment
    else if(msg.type==='task'){
      handleTask(msg);
    }
  };

  ws.onclose=function(){
    setTimeout(connectSignal,5000); // reconnect
  };
}

// \u2500\u2500\u2500 WebRTC peer connections \u2500\u2500\u2500
var rtcConfig={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};

function createPeerConnection(peerId,initiator){
  var pc=new RTCPeerConnection(rtcConfig);
  peers[peerId]={pc:pc,dc:null};

  // Data channel for task relay
  if(initiator){
    var dc=pc.createDataChannel('mesh');
    setupDataChannel(dc,peerId);
    peers[peerId].dc=dc;
  }else{
    pc.ondatachannel=function(e){
      setupDataChannel(e.channel,peerId);
      peers[peerId].dc=e.channel;
    };
  }

  pc.onicecandidate=function(e){
    if(e.candidate&&ws&&ws.readyState===1){
      ws.send(JSON.stringify({type:'ice-candidate',to:peerId,candidate:e.candidate}));
    }
  };

  pc.onconnectionstatechange=function(){
    if(pc.connectionState==='disconnected'||pc.connectionState==='failed'){
      delete peers[peerId];
    }
  };

  if(initiator){
    pc.createOffer().then(function(offer){
      return pc.setLocalDescription(offer);
    }).then(function(){
      if(ws&&ws.readyState===1){
        ws.send(JSON.stringify({type:'offer',to:peerId,sdp:pc.localDescription}));
      }
    });
  }

  return pc;
}

function setupDataChannel(dc,peerId){
  dc.onopen=function(){
    console.log('[mesh] P2P connected to '+peerId);
  };
  dc.onmessage=function(e){
    var msg;
    try{msg=JSON.parse(e.data)}catch{return}
    if(msg.type==='task') handleTask(msg);
    if(msg.type==='task_result'&&window._meshCallbacks&&window._meshCallbacks[msg.task_id]){
      window._meshCallbacks[msg.task_id](msg.result);
      delete window._meshCallbacks[msg.task_id];
    }
  };
}

function handleOffer(msg){
  var pc=createPeerConnection(msg.from,false);
  pc.setRemoteDescription(new RTCSessionDescription(msg.sdp)).then(function(){
    return pc.createAnswer();
  }).then(function(answer){
    return pc.setLocalDescription(answer);
  }).then(function(){
    if(ws&&ws.readyState===1){
      ws.send(JSON.stringify({type:'answer',to:msg.from,sdp:pc.localDescription}));
    }
  });
}

function handleAnswer(msg){
  if(peers[msg.from]){
    peers[msg.from].pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
  }
}

function handleICE(msg){
  if(peers[msg.from]){
    peers[msg.from].pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
  }
}

// \u2500\u2500\u2500 Task execution (WASM inference placeholder) \u2500\u2500\u2500
function handleTask(msg){
  // In v1, tasks are simple text processing
  // In v2, this loads WASM models and runs real inference
  var result={task_id:msg.task_id,status:'completed',output:'[mesh node '+nodeId+'] processed: '+msg.prompt};

  // Return result via data channel or signaling
  if(msg.from&&peers[msg.from]&&peers[msg.from].dc&&peers[msg.from].dc.readyState==='open'){
    peers[msg.from].dc.send(JSON.stringify({type:'task_result',...result}));
  }else if(ws&&ws.readyState===1){
    ws.send(JSON.stringify({type:'task_result',...result}));
  }
}

// \u2500\u2500\u2500 Public API \u2500\u2500\u2500
window.mesh={
  id:nodeId,
  caps:caps,
  peers:function(){return Object.keys(peers)},
  stats:function(){return fetch(SIGNAL_URL+'/api/stats').then(function(r){return r.json()})},
  submit:function(prompt,opts){
    opts=opts||{};
    var taskId='t_'+Math.random().toString(36).slice(2,10);
    return new Promise(function(resolve){
      window._meshCallbacks=window._meshCallbacks||{};
      window._meshCallbacks[taskId]=resolve;
      // Try P2P first
      var sent=false;
      Object.keys(peers).forEach(function(pid){
        if(!sent&&peers[pid].dc&&peers[pid].dc.readyState==='open'){
          peers[pid].dc.send(JSON.stringify({type:'task',task_id:taskId,prompt:prompt,model:opts.model||'default'}));
          sent=true;
        }
      });
      // Fallback to server
      if(!sent){
        fetch(SIGNAL_URL+'/api/task',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({prompt:prompt,model:opts.model||'default'})
        }).then(function(r){return r.json()}).then(function(d){
          resolve({task_id:d.task_id,status:'queued_server'});
        });
      }
      // Timeout after 30s
      setTimeout(function(){
        if(window._meshCallbacks[taskId]){
          resolve({task_id:taskId,status:'timeout'});
          delete window._meshCallbacks[taskId];
        }
      },30000);
    });
  }
};

// \u2500\u2500\u2500 Boot \u2500\u2500\u2500
register();
setInterval(heartbeat,60000);
connectSignal();

console.log('[mesh] BlackRoad Mesh node '+nodeId+' | WebGPU:'+caps.webgpu+' | WASM:'+caps.wasm+' | Cores:'+caps.cores+' | ~'+caps.tops+' TOPS');
})();`;
function randomHex(bytes) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(randomHex, "randomHex");
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "content-type": "application/json" }
  });
}
__name(json, "json");
export {
  SignalRoom,
  index_default as default
};
//# sourceMappingURL=index.js.map

