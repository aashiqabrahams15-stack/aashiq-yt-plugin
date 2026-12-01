import * as THREE from "./vendor/three.module.min.js";

const $ = (s) => document.querySelector(s);
let ws, config = {}, state = "idle", level = 0, pendingApproval = null, partialEl = null;

// ---------------- WebSocket ----------------
function connect() {
  ws = new WebSocket(`ws://${location.host}/ws`);
  ws.onopen = () => setChip("#chip-mic", config.mic || "connected", "ok");
  ws.onclose = () => { setState("offline"); setTimeout(connect, 1500); };
  ws.onmessage = (e) => handle(JSON.parse(e.data));
}
const send = (o) => ws?.readyState === 1 && ws.send(JSON.stringify(o));

function handle(m) {
  switch (m.type) {
    case "hello":
      applyConfig(m.config);
      $("#transcript").innerHTML = "";
      m.history.forEach((h) => addMsg(h.role === "user" ? "user" : "jarvis", h.content));
      m.events.forEach(addEvent);
      break;
    case "config": applyConfig(m); refreshStatus(); break;
    case "status": setState(m.state); break;
    case "level": level = m.value; break;
    case "user": addMsg("user", m.text); addEvent(m); break;
    case "partial":
      if (!partialEl) partialEl = addMsg("jarvis", "");
      partialEl.textContent += (partialEl.textContent ? " " : "") + m.text;
      break;
    case "assistant":
      if (m.streamed && partialEl) { partialEl.textContent = m.text; partialEl = null; }
      else if (m.text) addMsg(m.level === "error" ? "jarvis error" : "jarvis", m.text);
      addEvent({ ...m, text: "JARVIS: " + m.text });
      break;
    case "step": case "error": addEvent(m); break;
    case "tool": addEvent({ ...m, text: toolText(m) }); if (m.status !== "running") refreshStatus(); break;
    case "approval": showApproval(m); break;
    case "approval_done": if (pendingApproval === m.id) { $("#approval").close(); pendingApproval = null; } break;
    case "galaxy": galaxy.highlight(m.paths || []); break;
    case "memory": showMemory(m.facts); break;
    case "clear": $("#transcript").innerHTML = ""; break;
    case "audio": playAudio(m.wav); break;
    case "stop_audio": stopAudio(); break;
  }
}

function toolText(m) {
  const name = m.name.replace(/_/g, " ");
  if (m.status === "running") return `⚙ ${name} ${m.args && Object.keys(m.args).length ? JSON.stringify(m.args) : ""}`;
  if (m.status === "declined") return `✕ ${name}: declined`;
  return `${m.status === "ok" ? "✓" : "⚠"} ${name}${m.result ? ": " + m.result.slice(0, 140) : ""}`;
}

// ---------------- UI pieces ----------------
function addMsg(cls, text) {
  const d = document.createElement("div");
  d.className = "msg " + cls;
  d.textContent = text;
  $("#transcript").append(d);
  $("#transcript").scrollTop = 1e9;
  return d;
}
function addEvent(m) {
  const li = document.createElement("li");
  li.className = m.type === "tool" ? "tool" : (m.level || m.type || "");
  li.innerHTML = `<time>${m.time || ""}</time>`;
  li.append(document.createTextNode(m.type === "user" ? `You: ${m.text}` : m.text || ""));
  $("#events").prepend(li);
  while ($("#events").children.length > 120) $("#events").lastChild.remove();
}
function setChip(sel, text, cls) {
  const c = $(sel);
  c.className = "chip " + (cls || "");
  c.querySelector("span").textContent = text;
}
function applyConfig(c) {
  config = c;
  setChip("#chip-brain", c.brain + (c.brain_kind === "gemini" && !c.gemini_key ? " (no key → local)" : ""),
    c.brain_kind === "gemini" && c.gemini_key ? "ok" : "warn");
  setChip("#chip-voice", (c.voice || "").replace("bm_", "").replace(/^./, (x) => x.toUpperCase()) + " · British", c.voice_ok ? "ok" : "bad");
  setChip("#chip-mic", c.mic, c.mic === "on" ? "ok" : "bad");
}
const STATE_LABEL = { idle: "ONLINE", listening: "LISTENING", thinking: "THINKING", speaking: "SPEAKING", follow_up: "GO AHEAD, SIR", offline: "RECONNECTING" };
function setState(s) { state = s; $("#state").textContent = STATE_LABEL[s] || s.toUpperCase(); }
function showMemory(facts) {
  const ul = $("#memory");
  ul.innerHTML = facts.length ? "" : '<li class="muted">Nothing stored.</li>';
  facts.forEach((f) => { const li = document.createElement("li"); li.textContent = `#${f.id} ${f.text}`; ul.append(li); });
}
function showApproval(m) {
  pendingApproval = m.id;
  $("#approval-text").textContent = m.text;
  if (!$("#approval").open) $("#approval").showModal();
}
$("#approve-yes").onclick = () => { send({ type: "approve", id: pendingApproval, ok: true }); $("#approval").close(); };
$("#approve-no").onclick = () => { send({ type: "approve", id: pendingApproval, ok: false }); $("#approval").close(); };
$("#approval").addEventListener("cancel", () => send({ type: "approve", id: pendingApproval, ok: false }));

async function refreshStatus() {
  try {
    const s = await (await fetch("/api/status")).json();
    $("#systems").innerHTML = "";
    for (const [k, v] of Object.entries(s)) {
      const li = document.createElement("li");
      const bad = /not running|no key|off|failed|no microphone|not set up/i.test(v);
      li.className = bad ? (/Google|Gemini/.test(k) ? "warn" : "bad") : "ok";
      li.innerHTML = `<b></b><span></span>`;
      li.querySelector("b").textContent = k;
      li.querySelector("span").textContent = v;
      $("#systems").append(li);
    }
  } catch { /* server restarting */ }
}
setInterval(refreshStatus, 15000);
setInterval(() => ($("#clock").textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })), 1000);

// ---------------- browser audio (only used when the PC has no speakers JARVIS can use directly) ----------------
let audioEl = null;
function playAudio(b64) {
  stopAudio();
  audioEl = new Audio("data:audio/wav;base64," + b64);
  audioEl.play().catch(() => addEvent({ type: "step", level: "warn", text: "Click anywhere on the page so the browser lets JARVIS speak." }));
}
function stopAudio() { if (audioEl) { audioEl.pause(); audioEl = null; } }

// ---------------- input, slash commands, push-to-talk ----------------
const SLASH = [["/new", "start a fresh conversation"], ["/brain", "switch brain (gemini · local · gemma)"], ["/voice", "switch voice (george · daniel · lewis · fable)"],
  ["/memory", "show what JARVIS remembers"], ["/brief", "morning brief now"]];
let slashSel = 0;
function renderSlash() {
  const v = $("#text").value, ul = $("#slash");
  const items = v.startsWith("/") && !v.includes(" ") ? SLASH.filter(([c]) => c.startsWith(v)) : [];
  ul.hidden = !items.length;
  slashSel = Math.min(slashSel, Math.max(0, items.length - 1));
  ul.innerHTML = "";
  items.forEach(([c, d], i) => {
    const li = document.createElement("li");
    li.className = i === slashSel ? "sel" : "";
    li.innerHTML = `<b>${c}</b>${d}`;
    li.onmousedown = (e) => { e.preventDefault(); $("#text").value = c + " "; renderSlash(); $("#text").focus(); };
    ul.append(li);
  });
  return items;
}
$("#text").addEventListener("input", renderSlash);
$("#text").addEventListener("keydown", (e) => {
  const items = renderSlash();
  if (!items.length) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { slashSel = (slashSel + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length; renderSlash(); e.preventDefault(); }
  if (e.key === "Tab") { $("#text").value = items[slashSel][0] + " "; renderSlash(); e.preventDefault(); }
});
$("#input").addEventListener("submit", (e) => {
  e.preventDefault();
  let t = $("#text").value.trim();
  if (!t) return;
  if (t === "/brain") t = config.brain_kind === "gemini" ? "/brain local" : "/brain gemini";
  if (t === "/voice") { openSettings(); $("#text").value = ""; return; }
  send({ type: "text", text: t });
  $("#text").value = "";
  renderSlash();
});
const ptt = $("#ptt");
const pttDown = (e) => { e.preventDefault(); ptt.classList.add("active"); send({ type: "ptt", down: true }); };
const pttUp = () => { if (ptt.classList.contains("active")) { ptt.classList.remove("active"); send({ type: "ptt", down: false }); } };
ptt.addEventListener("pointerdown", pttDown);
["pointerup", "pointerleave"].forEach((ev) => ptt.addEventListener(ev, pttUp));
$("#stop").onclick = () => { send({ type: "stop" }); stopAudio(); };
$("#chip-brain").onclick = () => send({ type: "text", text: config.brain_kind === "gemini" ? "/brain local" : "/brain gemini" });
$("#chip-voice").onclick = () => openSettings();

// ---------------- settings ----------------
const FIELDS = ["humor", "tts_speed", "barge_in", "location", "brief_time", "local_model", "gemma_model", "gemini_model"];
let settings = {};
async function openSettings() {
  settings = await (await fetch("/api/settings")).json();
  FIELDS.forEach((f) => ($("#" + f).value = settings[f] ?? ""));
  $("#folders").value = settings.folders.join("\n");
  $("#feeds").value = settings.feeds.join("\n");
  $("#key-state").textContent = settings.keys.GEMINI_API_KEY ? "✓ key saved (hidden)" : "— not set";
  $("#speed-out").textContent = settings.tts_speed;
  $("#humor-out").textContent = settings.humor;
  const box = $("#voices");
  box.innerHTML = "";
  for (const [name, id] of Object.entries(settings.british_voices)) {
    const l = document.createElement("label");
    l.className = "voice" + (id === settings.voice ? " sel" : "");
    l.innerHTML = `<span><input type="radio" name="voice" value="${id}" ${id === settings.voice ? "checked" : ""}>${name[0].toUpperCase() + name.slice(1)}</span><button type="button">▶ Preview</button>`;
    l.querySelector("input").onchange = () => { box.querySelectorAll(".voice").forEach((v) => v.classList.remove("sel")); l.classList.add("sel"); };
    l.querySelector("button").onclick = async () => {
      const r = await fetch("/api/preview/" + id);
      if (!r.ok) return alert((await r.json()).error);
      stopAudio(); audioEl = new Audio(URL.createObjectURL(await r.blob())); audioEl.play();
    };
    box.append(l);
  }
  $("#saved").textContent = "";
  $("#settings").showModal();
}
$("#open-settings").onclick = openSettings;
$("#tts_speed").oninput = (e) => ($("#speed-out").textContent = e.target.value);
$("#humor").oninput = (e) => ($("#humor-out").textContent = e.target.value);
$("#save-settings").onclick = async () => {
  const body = Object.fromEntries(FIELDS.map((f) => [f, $("#" + f).value]));
  body.voice = document.querySelector("input[name=voice]:checked")?.value || settings.voice;
  body.folders = $("#folders").value.split("\n");
  body.feeds = $("#feeds").value.split("\n");
  const r = await fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  $("#saved").textContent = r.ok ? "Saved ✓" : "Couldn't save: " + (await r.json()).error;
  if (r.ok) galaxy.load();
};
$("#save-key").onclick = async () => {
  const v = $("#gemini-key").value.trim();
  if (!v) return;
  const r = await fetch("/api/key", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "GEMINI_API_KEY", value: v }) });
  $("#gemini-key").value = "";
  $("#key-state").textContent = r.ok ? "✓ key saved (hidden)" : "couldn't save";
  refreshStatus();
};

// ---------------- the glowing core ----------------
const core = $("#core"), cx = core.getContext("2d");
const COLORS = { idle: [79, 216, 255], listening: [93, 255, 176], follow_up: [93, 255, 176], thinking: [255, 181, 71], speaking: [79, 216, 255], offline: [255, 92, 108] };
let t0 = performance.now();
function drawCore(now) {
  const t = (now - t0) / 1000, W = core.width, R = W / 2;
  const [r, g, b] = COLORS[state] || COLORS.idle;
  if (state !== "speaking") level *= 0.9;
  const audioPulse = audioEl && !audioEl.paused ? 0.35 + 0.25 * Math.sin(t * 18) : 0;
  const pulse = state === "speaking" ? Math.max(level, audioPulse) : state === "listening" || state === "follow_up" ? 0.35 + 0.2 * Math.sin(t * 6) : 0.12 + 0.06 * Math.sin(t * 1.6);
  cx.clearRect(0, 0, W, W);
  const glow = cx.createRadialGradient(R, R, 10, R, R, R);
  glow.addColorStop(0, `rgba(${r},${g},${b},${0.55 + pulse * 0.4})`);
  glow.addColorStop(0.25, `rgba(${r},${g},${b},${0.18 + pulse * 0.25})`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  cx.fillStyle = glow; cx.beginPath(); cx.arc(R, R, R, 0, Math.PI * 2); cx.fill();
  cx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const rad = 46 + i * 22 + pulse * 18 * (i + 1) / 2, spin = t * (i % 2 ? -0.6 : 0.4) * (state === "thinking" ? 3 : 1);
    cx.strokeStyle = `rgba(${r},${g},${b},${0.75 - i * 0.15})`;
    for (let k = 0; k < 3; k++) {
      cx.beginPath();
      cx.arc(R, R, rad, spin + (k * Math.PI * 2) / 3, spin + (k * Math.PI * 2) / 3 + Math.PI / (2 + i));
      cx.stroke();
    }
  }
  cx.fillStyle = `rgba(230,250,255,${0.85})`;
  cx.beginPath(); cx.arc(R, R, 16 + pulse * 14, 0, Math.PI * 2); cx.fill();
  requestAnimationFrame(drawCore);
}
requestAnimationFrame(drawCore);

// ---------------- 3D brain galaxy (Three.js, ~600 nodes, 2 draw calls: light enough for a GTX 1650) ----------------
const galaxy = (() => {
  const canvas = $("#galaxy");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 1, 2000);
  camera.position.set(0, 60, 330);
  const group = new THREE.Group(); scene.add(group);
  let points, lines, nodes = [], index = new Map(), colors, sizes, lit = new Map();
  const base = new THREE.Color(0x45c4f5), dirC = new THREE.Color(0xa8f2ff), hot = new THREE.Color(0xffc86b);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: "attribute float size; varying vec3 vC; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*(300./-mv.z); gl_Position=projectionMatrix*mv; }",
    fragmentShader: "varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor=vec4(vC, pow(1.-d*2.,1.8)); }",
  });

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);

  async function load() {
    let data;
    try { data = await (await fetch("/api/galaxy")).json(); } catch { return; }
    group.clear(); nodes = data.nodes; index = new Map(nodes.map((n, i) => [n.id, i]));
    const pos = new Float32Array(nodes.length * 3);
    colors = new Float32Array(nodes.length * 3); sizes = new Float32Array(nodes.length);
    const parentOf = new Map(data.links.map(([a, b]) => [b, a]));
    const roots = nodes.filter((n) => n.depth === 0);
    const scale = Math.min(1, 0.45 + nodes.length / 500), ringR = 120 * scale;  // few files: tighter, closer cluster
    camera.position.set(0, 60 * scale, 330 * scale + 60);
    nodes.forEach((n, i) => {
      let p;
      if (n.depth === 0) {  // folders you allowed: spread on a ring
        const a = (roots.indexOf(n) / roots.length) * Math.PI * 2;
        p = new THREE.Vector3(Math.cos(a) * ringR, 0, Math.sin(a) * ringR);
      } else {
        const parent = index.get(parentOf.get(n.id));
        const pp = parent !== undefined ? new THREE.Vector3().fromArray(pos, parent * 3) : new THREE.Vector3();
        const spread = (70 * scale) / (n.depth + 0.6);
        p = pp.add(new THREE.Vector3().randomDirection().multiplyScalar(spread * (0.5 + Math.random() * 0.6)));
      }
      p.toArray(pos, i * 3);
      (n.dir ? dirC : base).toArray(colors, i * 3);
      sizes[i] = n.depth === 0 ? 18 : n.dir ? 10 : 6;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    points = new THREE.Points(g, mat); group.add(points);
    const lp = [];
    data.links.forEach(([a, b]) => { const i = index.get(a), j = index.get(b); if (i !== undefined && j !== undefined) lp.push(...pos.slice(i * 3, i * 3 + 3), ...pos.slice(j * 3, j * 3 + 3)); });
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x2f8fbf, transparent: true, opacity: 0.35 }));
    group.add(lines);
    resize();
  }

  function highlight(paths) {
    const until = performance.now() + 7000, names = [];
    paths.forEach((p) => {
      let id = p;
      while (id && !index.has(id)) id = id.replace(/[\\/][^\\/]*$/, "");  // fall back to the nearest known folder
      for (let cur = id, guard = 0; cur && index.has(cur) && guard < 6; guard++) {  // light the file and its parent folders
        lit.set(index.get(cur), until);
        cur = cur.replace(/[\\/][^\\/]*$/, "");
      }
      names.push(p.split(/[\\/]/).pop());
    });
    $("#galaxy-label").textContent = names.length ? "Reading: " + names.slice(0, 5).join(", ") + (names.length > 5 ? "…" : "") : "";
    setTimeout(() => ($("#galaxy-label").textContent = ""), 7000);
  }

  function frame(now) {
    group.rotation.y += state === "thinking" ? 0.004 : 0.0012;
    if (points && lit.size) {
      for (const [i, until] of lit) {
        const k = until < now ? 0 : 0.5 + 0.5 * Math.sin(now / 120);
        const c = (nodes[i].dir ? dirC : base).clone().lerp(hot, k);
        c.toArray(colors, i * 3);
        sizes[i] = (nodes[i].depth === 0 ? 18 : nodes[i].dir ? 10 : 6) * (1 + k * 1.8);
        if (until < now) lit.delete(i);
      }
      points.geometry.attributes.color.needsUpdate = points.geometry.attributes.size.needsUpdate = true;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  load(); requestAnimationFrame(frame);
  return { load, highlight };
})();

connect();
refreshStatus();
