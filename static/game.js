const W = 400, H = 640;
const ROAD_L = 40, ROAD_R = 360;
const LANE_X = [80, 160, 240, 320];
const PW = 44, PH = 80, PY = H - 110;
const CAR_TYPES = [
  { color: "#e63946", w: 44, h: 80 },
  { color: "#2a9d8f", w: 44, h: 80 },
  { color: "#f4a261", w: 46, h: 88 },
  { color: "#8e44ad", w: 42, h: 76 },
  { color: "#f1c40f", w: 40, h: 74 }
];
const BASS = [110, 110, 147, 110, 131, 131, 165, 131];
const KEYS = { arrowleft: "L", a: "L", arrowright: "R", d: "R", " ": "P", enter: "E" };

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);

let state = "idle", player, enemies = [], score = 0, speed = 280, roadOff = 0;
let spawnT = 0.8, last = 0, playerName = "Racer", best = 0, muted = false;
let musicTimer = null, musicStep = 0, swipeX = null;

// ---------- Audio (Web Audio API, no external files) ----------
let AC = null;
function audio() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === "suspended") AC.resume();
  return AC;
}
function tone(freq, dur, type = "square", vol = 0.12) {
  if (muted) return;
  const a = audio(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
function sfx(name) {
  if (name === "crash") { tone(120, 0.4, "sawtooth", 0.3); tone(60, 0.6, "square", 0.3); }
  if (name === "point") tone(880, 0.08, "triangle", 0.15);
  if (name === "move") tone(300, 0.04, "triangle", 0.05);
}
function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (state === "playing" && !muted) tone(BASS[musicStep++ % BASS.length], 0.18, "triangle", 0.08);
  }, 220);
}
function toggleMute() {
  muted = !muted;
  document.querySelectorAll(".mute-btn").forEach(b => {
    const compact = b.dataset.compact === "1";
    b.textContent = muted ? "🔇" + (compact ? "" : " Sound Off") : "🔊" + (compact ? "" : " Sound On");
  });
}

// ---------- Screens ----------
function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  $("pause").classList.add("hidden");
}

// ---------- Game flow ----------
function startGame() {
  audio(); startMusic();
  player = { lane: 1, x: LANE_X[1] };
  enemies = []; score = 0; speed = 280; roadOff = 0; spawnT = 0.8;
  state = "playing";
  show("game-screen");
  updateHUD();
}
function togglePause() {
  if (state === "playing") { state = "paused"; $("pause").classList.remove("hidden"); }
  else if (state === "paused") resume();
}
function resume() {
  state = "playing";
  $("pause").classList.add("hidden");
}
function gameOver() {
  state = "over";
  sfx("crash");
  best = Math.max(best, score);
  $("final-score").textContent = score;
  show("over-screen");
  fetch("/api/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: playerName, score })
  }).then(() => refreshBest()).catch(() => {});
}
function goMenu() {
  state = "idle";
  show("welcome-screen");
}
function move(dir) {
  if (state !== "playing") return;
  const n = Math.min(3, Math.max(0, player.lane + dir));
  if (n !== player.lane) { player.lane = n; sfx("move"); }
}

// ---------- Update ----------
function update(dt) {
  speed = Math.min(720, 280 + score * 4);
  roadOff = (roadOff + speed * dt) % 80;
  player.x += (LANE_X[player.lane] - player.x) * Math.min(1, dt * 14);

  spawnT -= dt;
  if (spawnT <= 0) {
    spawnT = Math.max(0.4, 1.1 - score / 150) * (0.6 + Math.random() * 0.8);
    const lane = Math.floor(Math.random() * 4);
    const busy = enemies.some(e => e.lane === lane && e.y < 160);
    if (!busy) {
      const t = CAR_TYPES[Math.floor(Math.random() * CAR_TYPES.length)];
      enemies.push({ lane, x: LANE_X[lane], y: -100, w: t.w, h: t.h, color: t.color,
        vy: Math.random() * 60, passed: false });
    }
  }

  for (const e of enemies) {
    e.y += speed * 0.55 * dt + e.vy * dt;
    if (!e.passed && e.y > PY + 60) {
      e.passed = true;
      score += 10;
      sfx("point");
    }
    if (Math.abs(e.x - player.x) < (e.w + PW) / 2 - 6 &&
        Math.abs(e.y - PY) < (e.h + PH) / 2 - 6) {
      gameOver();
      return;
    }
  }
  enemies = enemies.filter(e => e.y < H + 120);
}

// ---------- Draw ----------
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawCar(x, y, w, h, color, isPlayer) {
  const l = x - w / 2, t = y - h / 2;
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.fillRect(l + 3, t + 6, w, h);
  ctx.fillStyle = color;
  roundRect(l, t, w, h, 8); ctx.fill();
  ctx.fillStyle = "#1b1b24";
  ctx.fillRect(l + 6, t + 14, w - 12, 16);
  ctx.fillRect(l + 6, t + h - 30, w - 12, 12);
  ctx.fillStyle = "#222";
  [[l - 3, t + 10], [l + w - 5, t + 10], [l - 3, t + h - 22], [l + w - 5, t + h - 22]]
    .forEach(([wx, wy]) => ctx.fillRect(wx, wy, 8, 12));
  ctx.fillStyle = isPlayer ? "#ffe066" : "#ff5a5a";
  const ly = isPlayer ? t + 2 : t + h - 5;
  ctx.fillRect(l + 4, ly, 8, 4);
  ctx.fillRect(l + w - 12, ly, 8, 4);
}
function draw() {
  ctx.fillStyle = "#0b3d1e";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#0e4a24";
  for (let y = -80 + roadOff; y < H; y += 80) {
    ctx.fillRect(0, y, 30, 40);
    ctx.fillRect(W - 30, y, 30, 40);
  }
  ctx.fillStyle = "#2b2d33";
  ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H);
  ctx.fillStyle = "#fff";
  ctx.fillRect(ROAD_L, 0, 4, H);
  ctx.fillRect(ROAD_R - 4, 0, 4, H);
  for (let i = 1; i < 4; i++) {
    const x = ROAD_L + i * 80;
    for (let y = -80 + roadOff; y < H; y += 80) ctx.fillRect(x - 2, y, 4, 40);
  }
  for (const e of enemies) drawCar(e.x, e.y, e.w, e.h, e.color, false);
  if (player) drawCar(player.x, PY, PW, PH, "#ff2d75", true);
}

function updateHUD() {
  $("score").textContent = score;
  $("best").textContent = Math.max(best, score);
  $("speed").textContent = Math.round(speed / 3);
}

// ---------- Loop ----------
function frame(ts) {
  const dt = Math.min(0.05, (ts - (last || ts)) / 1000);
  last = ts;
  if (state === "playing") { update(dt); updateHUD(); }
  draw();
  requestAnimationFrame(frame);
}

// ---------- Leaderboard ----------
async function fetchScores() {
  const res = await fetch("/api/scores");
  if (!res.ok) throw new Error("Failed to load scores");
  return res.json();
}
async function refreshBest() {
  try {
    const rows = await fetchScores();
    best = Math.max(best, rows[0] ? rows[0].score : 0);
  } catch (e) { /* keep local best */ }
}
async function loadBoard() {
  const body = $("board-body");
  body.textContent = "";
  try {
    const rows = await fetchScores();
    if (!rows.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 4; td.textContent = "No scores yet. Be the first!";
      tr.appendChild(td); body.appendChild(tr);
    }
    rows.forEach((r, i) => {
      const tr = document.createElement("tr");
      [i + 1, r.player_name, r.score, r.created_at].forEach(v => {
        const td = document.createElement("td");
        td.textContent = v;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  } catch (e) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4; td.textContent = "Could not load leaderboard.";
    tr.appendChild(td); body.appendChild(tr);
  }
}

// ---------- Buttons ----------
$("btn-play").onclick = () => show("start-screen");
$("btn-start-back").onclick = goMenu;
$("btn-start").onclick = () => {
  playerName = $("name").value.trim().slice(0, 15) || "Racer";
  startGame();
};
$("name").addEventListener("keydown", e => { if (e.key === "Enter") $("btn-start").click(); });
$("btn-board").onclick = () => { show("board-screen"); loadBoard(); };
$("btn-over-board").onclick = () => { show("board-screen"); loadBoard(); };
$("btn-board-back").onclick = goMenu;
$("btn-pause").onclick = togglePause;
$("btn-resume").onclick = resume;
$("btn-restart-p").onclick = startGame;
$("btn-menu-p").onclick = goMenu;
$("btn-again").onclick = startGame;
$("btn-over-menu").onclick = goMenu;
document.querySelectorAll(".mute-btn").forEach(b => b.addEventListener("click", toggleMute));

// ---------- Keyboard ----------
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  const action = KEYS[e.key.toLowerCase()];
  if (!action) return;
  if (action === "L") { e.preventDefault(); move(-1); }
  else if (action === "R") { e.preventDefault(); move(1); }
  else if (action === "P" && (state === "playing" || state === "paused")) { e.preventDefault(); togglePause(); }
  else if (action === "E" && (state === "playing" || state === "paused" || state === "over")) {
    e.preventDefault(); startGame();
  }
});

// ---------- Touch ----------
$("tl").addEventListener("pointerdown", e => { e.preventDefault(); move(-1); });
$("tr").addEventListener("pointerdown", e => { e.preventDefault(); move(1); });
canvas.addEventListener("touchstart", e => { swipeX = e.touches[0].clientX; }, { passive: true });
canvas.addEventListener("touchend", e => {
  if (swipeX === null) return;
  const dx = e.changedTouches[0].clientX - swipeX;
  if (Math.abs(dx) > 30) move(dx > 0 ? 1 : -1);
  swipeX = null;
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") togglePause();
});

// ---------- Init ----------
player = { lane: 1, x: LANE_X[1] };
refreshBest();
requestAnimationFrame(frame);
