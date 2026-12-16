// game.js — Double Take Detective: state, input, timer, scoring and the
// overlay art (found rings, hint pulses, sparkles) drawn over the pictures
// painted by draw.js. Mouse and keyboard both play the whole game.

import { SCENES, PICTURE_W, PICTURE_H, findDifferenceAt, isAlreadyFound } from "./scenes.js";
import { paintScene } from "./draw.js";
import {
  playFound, playWrong, playHint, playWin, playTimeout, playClick,
  setSoundEnabled, soundEnabled,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvases = [$("canvas-left"), $("canvas-right")];
const contexts = canvases.map((c) => c.getContext("2d"));
const panels = [$("panel-left"), $("panel-right")];

const state = {
  level: 0,
  found: new Set(),
  foundAt: new Map(),      // diff id -> timestamp, for the ring pop
  score: 0,
  levelScore: 0,
  mistakes: 0,
  streak: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 120,
  playing: true,
  paused: false,
  finished: false,
  hintPulse: null,         // {x, y, until}
  wrongMarks: [],          // {side, x, y, until}
  particles: [],
  floaters: [],            // {side, x, y, text, born}
  stars: SCENES.map(() => 0),
  shotMode: false,
};
const cursor = { side: 0, x: PICTURE_W / 2, y: PICTURE_H / 2, visible: false, keyboard: false };
let pictureCache = [null, null];

function scene() { return SCENES[state.level]; }
function remaining() { return scene().diffs.length - state.found.size; }

function cachePictures() {
  pictureCache = [0, 1].map((side) => {
    const off = document.createElement("canvas");
    off.width = PICTURE_W; off.height = PICTURE_H;
    paintScene(off.getContext("2d"), scene().id, side === 1);
    return off;
  });
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function setMessage(text) { $("message").textContent = text; }

function refreshHud() {
  $("level-name").textContent = scene().name;
  $("remaining-count").textContent = String(remaining());
  $("found-count").textContent = `${state.found.size} / ${scene().diffs.length}`;
  $("score-count").textContent = String(state.score);
  $("time-count").textContent = formatTime(state.timeLeft);
  $("hint-count").textContent = String(state.hintsLeft);
  $("btn-hint").disabled = state.hintsLeft <= 0 || state.finished || state.paused;
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene().seconds));
  const fill = $("timer-fill");
  fill.style.width = `${frac * 100}%`;
  fill.classList.toggle("low", state.timeLeft <= 20 && !state.finished);
  $("hud-time").classList.toggle("danger", state.timeLeft <= 20 && !state.finished);
  document.querySelectorAll(".level-btn").forEach((btn, i) => {
    btn.classList.toggle("current", i === state.level);
    btn.querySelector(".stars").innerHTML =
      "★".repeat(state.stars[i]) +
      `<span class="stars-empty">${"★".repeat(3 - state.stars[i])}</span>`;
  });
}

function buildLevelPicker() {
  const picker = $("level-picker");
  SCENES.forEach((sc, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-btn";
    btn.setAttribute("aria-label", `Case ${sc.name}: ${sc.diffs.length} differences`);
    btn.innerHTML = `<span>${sc.short}</span><span class="stars" aria-hidden="true"></span>`;
    btn.addEventListener("click", () => { playClick(); startLevel(i); });
    picker.appendChild(btn);
  });
}

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.mistakes = 0;
  state.streak = 0;
  state.hintsLeft = scene().hints;
  state.hintsUsed = 0;
  state.timeLeft = scene().seconds;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintPulse = null;
  state.wrongMarks = [];
  state.particles = [];
  state.floaters = [];
  if (!keepScore) state.score = 0;
  state.levelScore = 0;
  cursor.x = PICTURE_W / 2; cursor.y = PICTURE_H / 2;
  cachePictures();
  hideOverlay();
  $("btn-pause").textContent = "Pause";
  setMessage(`${scene().blurb} Find all ${scene().diffs.length} differences.`);
  refreshHud();
}

function burst(side, x, y) {
  const colours = ["#ffc94d", "#4dd8c2", "#ff7ab8", "#ffffff", "#6fa8ff"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 55 + Math.random() * 120;
    state.particles.push({
      side, x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
      born: performance.now(), life: 620 + Math.random() * 380,
      r: 2.4 + Math.random() * 3.4,
      colour: colours[i % colours.length],
    });
  }
}

function markAt(side, x, y) {
  if (!state.playing || state.paused || state.finished) return;
  const now = performance.now();
  const diff = findDifferenceAt(scene(), state.found, x, y);
  if (diff) {
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now);
    state.streak += 1;
    const points = 100 + (state.streak - 1) * 25;
    state.score += points;
    state.levelScore += points;
    burst(0, diff.x, diff.y);
    burst(1, diff.x, diff.y);
    state.floaters.push({ side, x: diff.x, y: diff.y - diff.r - 8, text: `+${points}`, born: now });
    playFound(state.streak);
    if (remaining() === 0) {
      finishLevel();
    } else {
      setMessage(`Found it! ${diff.label}. ${remaining()} still hiding…`);
    }
  } else if (isAlreadyFound(scene(), state.found, x, y)) {
    setMessage("That one is already ringed — keep hunting.");
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ side, x, y, until: now + 650 });
    panels[side].classList.remove("shake");
    void panels[side].offsetWidth; // restart the shake animation
    panels[side].classList.add("shake");
    playWrong();
    setMessage("No difference there — that costs 5 seconds.");
    if (state.timeLeft <= 0) timeoutLevel();
  }
  refreshHud();
}

function useHint() {
  if (!state.playing || state.paused || state.finished || state.hintsLeft <= 0) return;
  const hidden = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  const diff = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  state.hintPulse = { x: diff.x, y: diff.y, r: diff.r, until: performance.now() + 2400 };
  playHint();
  setMessage("A hint ring pulses around one hiding place on both pictures (−40 points).");
  refreshHud();
}

function starsForLevel() {
  let stars = 3;
  if (state.mistakes >= 2 || state.hintsUsed >= 1) stars = 2;
  if (state.mistakes >= 5 || state.hintsUsed >= 3) stars = 1;
  return stars;
}

function finishLevel() {
  state.finished = true;
  state.playing = false;
  const timeBonus = Math.ceil(state.timeLeft) * 5;
  state.score += timeBonus;
  state.levelScore += timeBonus;
  const stars = starsForLevel();
  state.stars[state.level] = Math.max(state.stars[state.level], stars);
  playWin();
  for (let i = 0; i < 5; i++) {
    burst(i % 2, 90 + i * 115, 120 + (i % 3) * 90);
  }
  const last = state.level === SCENES.length - 1;
  showOverlay({
    kicker: last ? "All cases closed" : "Case closed",
    title: last ? "Master detective!" : "Every difference found!",
    body: `${scene().name} solved with ${formatTime(state.timeLeft)} to spare ` +
      `(+${timeBonus} time bonus), ${state.mistakes} wrong click${state.mistakes === 1 ? "" : "s"}` +
      `${state.hintsUsed ? `, ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}` : ", no hints"}. ` +
      `Case score ${state.levelScore} · total ${state.score}.`,
    stars,
    primary: last ? "Play again from case 1" : "Next case",
    onPrimary: () => startLevel(last ? 0 : state.level + 1, !last),
    secondary: "Replay this case",
    onSecondary: () => startLevel(state.level),
  });
  setMessage(last ? "You solved every case. The pictures can rest now." : "Case closed — nicely spotted!");
  refreshHud();
}

function timeoutLevel() {
  if (state.finished) return;
  state.playing = false;
  playTimeout();
  showOverlay({
    kicker: "Time's up",
    title: `${remaining()} still hiding…`,
    body: `The clock beat you on ${scene().name}, but a good detective never ` +
      `leaves a picture unsolved. Take 30 more seconds (for −100 points) or restart the case.`,
    stars: 0,
    primary: "Add 30 seconds",
    onPrimary: () => {
      state.score = Math.max(0, state.score - 100);
      state.timeLeft = 30;
      state.playing = true;
      hideOverlay();
      setMessage("Thirty more seconds — eyes sharp!");
      refreshHud();
    },
    secondary: "Restart case",
    onSecondary: () => startLevel(state.level),
  });
  refreshHud();
}

let overlayHandlers = { primary: null, secondary: null };
function showOverlay({ kicker, title, body, stars, primary, onPrimary, secondary, onSecondary }) {
  $("overlay-kicker").textContent = kicker;
  $("overlay-title").textContent = title;
  $("overlay-body").textContent = body;
  $("overlay-stars").innerHTML =
    "★".repeat(stars) + `<span class="dim">${"★".repeat(3 - stars)}</span>`;
  $("overlay-primary").textContent = primary;
  $("overlay-secondary").textContent = secondary;
  overlayHandlers = { primary: onPrimary, secondary: onSecondary };
  $("overlay").hidden = false;
  $("overlay-primary").focus({ preventScroll: true });
}
function hideOverlay() { $("overlay").hidden = true; }

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  $("btn-pause").textContent = state.paused ? "Resume" : "Pause";
  if (state.paused) {
    showOverlay({
      kicker: "Paused",
      title: "Tea break",
      body: "The pictures are covered while you rest your eyes. The clock is stopped.",
      stars: 0,
      primary: "Resume",
      onPrimary: togglePause,
      secondary: "Restart case",
      onSecondary: () => startLevel(state.level),
    });
  } else {
    hideOverlay();
  }
  refreshHud();
}

/* ---------------- drawing the overlays ---------------- */
function drawPanel(side, now) {
  const g = contexts[side];
  g.drawImage(pictureCache[side], 0, 0);
  if (state.paused) {
    g.fillStyle = "rgba(16,14,40,0.82)";
    g.fillRect(0, 0, PICTURE_W, PICTURE_H);
    g.fillStyle = "#ffe9b8";
    g.font = "700 34px 'Trebuchet MS', sans-serif";
    g.textAlign = "center";
    g.fillText("Paused", PICTURE_W / 2, PICTURE_H / 2);
    return;
  }
  // hint pulse on both panels
  if (state.hintPulse && now < state.hintPulse.until) {
    const { x, y, r } = state.hintPulse;
    const phase = ((now % 800) / 800);
    g.strokeStyle = `rgba(255,201,77,${0.95 - phase * 0.6})`;
    g.lineWidth = 5;
    g.beginPath(); g.arc(x, y, r * (0.75 + phase * 0.55), 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 2.4;
    g.setLineDash([8, 7]);
    g.beginPath(); g.arc(x, y, r * 0.92, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);
  }
  // found rings, with a pop when fresh
  for (const diff of scene().diffs) {
    if (!state.found.has(diff.id)) continue;
    const age = now - (state.foundAt.get(diff.id) || 0);
    const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.22 : 1;
    const r = diff.r * 0.86 * pop;
    g.strokeStyle = "rgba(20,60,40,0.55)";
    g.lineWidth = 8;
    g.beginPath(); g.arc(diff.x, diff.y, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#22c55e";
    g.lineWidth = 5;
    g.beginPath(); g.arc(diff.x, diff.y, r, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 2;
    g.beginPath(); g.arc(diff.x, diff.y, r - 4.5, 0, Math.PI * 2); g.stroke();
    // check badge
    g.fillStyle = "#22c55e";
    g.beginPath(); g.arc(diff.x + r * 0.72, diff.y - r * 0.72, 12, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#ffffff"; g.lineWidth = 3.4; g.lineCap = "round";
    const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
    g.beginPath();
    g.moveTo(bx - 5.5, by); g.lineTo(bx - 1.5, by + 4.5); g.lineTo(bx + 6, by - 4.5);
    g.stroke();
  }
  // wrong-click crosses
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  for (const mark of state.wrongMarks) {
    if (mark.side !== side) continue;
    const fade = Math.max(0, (mark.until - now) / 650);
    g.strokeStyle = `rgba(255,61,94,${fade})`;
    g.lineWidth = 6; g.lineCap = "round";
    g.beginPath();
    g.moveTo(mark.x - 14, mark.y - 14); g.lineTo(mark.x + 14, mark.y + 14);
    g.moveTo(mark.x + 14, mark.y - 14); g.lineTo(mark.x - 14, mark.y + 14);
    g.stroke();
  }
  // sparkles
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    if (p.side !== side) continue;
    const t = (now - p.born) / 1000;
    const alpha = 1 - (now - p.born) / p.life;
    g.globalAlpha = Math.max(0, alpha);
    g.fillStyle = p.colour;
    g.beginPath();
    g.arc(p.x + p.vx * t, p.y + p.vy * t + 130 * t * t, p.r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  // floating score text
  state.floaters = state.floaters.filter((f) => now - f.born < 1100);
  for (const f of state.floaters) {
    if (f.side !== side) continue;
    const t = (now - f.born) / 1100;
    g.globalAlpha = 1 - t;
    g.font = "800 27px 'Trebuchet MS', sans-serif";
    g.textAlign = "center";
    g.lineWidth = 5; g.strokeStyle = "rgba(40,26,0,0.75)";
    g.strokeText(f.text, f.x, f.y - t * 46);
    g.fillStyle = "#ffd94d";
    g.fillText(f.text, f.x, f.y - t * 46);
  }
  g.globalAlpha = 1;
  // magnifier cursor (mouse hover or keyboard)
  if (cursor.visible && cursor.side === side && state.playing && !state.finished) {
    g.strokeStyle = "rgba(255,255,255,0.95)";
    g.lineWidth = 3;
    g.beginPath(); g.arc(cursor.x, cursor.y, 26, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(30,30,60,0.8)";
    g.lineWidth = 1.6;
    g.beginPath(); g.arc(cursor.x, cursor.y, 29.5, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,201,77,0.95)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(cursor.x - 9, cursor.y); g.lineTo(cursor.x + 9, cursor.y);
    g.moveTo(cursor.x, cursor.y - 9); g.lineTo(cursor.x, cursor.y + 9);
    g.stroke();
    if (cursor.keyboard) {
      g.strokeStyle = "#ffc94d"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath();
      g.moveTo(cursor.x + 19, cursor.y + 19); g.lineTo(cursor.x + 34, cursor.y + 34);
      g.stroke();
    }
  }
}

/* ---------------- main loop ---------------- */
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused && !state.finished && !state.shotMode) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      timeoutLevel();
    }
    refreshHud();
  }
  drawPanel(0, now);
  drawPanel(1, now);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function canvasPoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * PICTURE_W,
    y: ((event.clientY - box.top) / box.height) * PICTURE_H,
  };
}
canvases.forEach((canvas, side) => {
  canvas.addEventListener("pointermove", (event) => {
    const p = canvasPoint(canvas, event);
    cursor.side = side; cursor.x = p.x; cursor.y = p.y;
    cursor.visible = true; cursor.keyboard = false;
  });
  canvas.addEventListener("pointerleave", () => { cursor.visible = false; });
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(canvas, event);
    cursor.side = side; cursor.x = p.x; cursor.y = p.y; cursor.visible = true;
    markAt(side, p.x, p.y);
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 42 : 16;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    cursor.x = Math.max(8, Math.min(PICTURE_W - 8, cursor.x + moves[key][0]));
    cursor.y = Math.max(8, Math.min(PICTURE_H - 8, cursor.y + moves[key][1]));
    cursor.visible = true; cursor.keyboard = true;
  } else if (key === "enter" || key === " ") {
    if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
    event.preventDefault();
    cursor.visible = true; cursor.keyboard = true;
    markAt(cursor.side, cursor.x, cursor.y);
  } else if (key === "q") {
    cursor.side = 0; cursor.visible = true; cursor.keyboard = true;
  } else if (key === "e") {
    cursor.side = 1; cursor.visible = true; cursor.keyboard = true;
  } else if (key === "h") {
    useHint();
  } else if (key === "p" || key === "escape") {
    togglePause();
  } else if (key === "r") {
    startLevel(state.level);
  } else if (key === "m") {
    toggleSound();
  } else if (/^[1-6]$/.test(key)) {
    startLevel(Number(key) - 1);
  }
});

function toggleSound() {
  const on = !soundEnabled();
  setSoundEnabled(on);
  $("btn-sound").textContent = on ? "Sound on" : "Sound off";
  $("btn-sound").setAttribute("aria-pressed", String(on));
  if (on) playClick();
}
$("btn-hint").addEventListener("click", useHint);
$("btn-pause").addEventListener("click", togglePause);
$("btn-restart").addEventListener("click", () => { playClick(); startLevel(state.level); });
$("btn-sound").addEventListener("click", toggleSound);
$("overlay-primary").addEventListener("click", () => { playClick(); overlayHandlers.primary?.(); });
$("overlay-secondary").addEventListener("click", () => { playClick(); overlayHandlers.secondary?.(); });

/* ---------------- screenshot poses (?shot=…) ----------------
   Deterministic mid-game poses so the entry screenshots show real gameplay:
   rings on found differences, several still hiding, counter on show. */
function applyShot(pose) {
  state.shotMode = true;
  const poses = {
    cover: { level: 0, found: 2, score: 350, time: 84, message: "Found it! The lighthouse stripes changed colour. 3 still hiding…" },
    market: { level: 3, found: 3, score: 975, time: 72, message: "Found it! One lantern turned green. 3 still hiding…" },
    orbit: { level: 4, found: 3, score: 1425, time: 96, message: "Found it! The planet lost its ring. 4 still hiding…" },
    garden: { level: 1, found: 1, score: 100, time: 103, message: "Found it! The teapot turned purple. 4 still hiding…" },
    kitchen: { level: 2, found: 2, score: 625, time: 88, message: "Found it! The clock jumped an hour ahead. 4 still hiding…" },
    snow: { level: 5, found: 3, score: 1910, time: 101, message: "Found it! The snowman's scarf changed colour. 4 still hiding…" },
  };
  if (pose === "win") {
    startLevel(5);
    state.score = 2380;
    state.levelScore = 825;
    scene().diffs.forEach((d, i) => {
      state.found.add(d.id);
      state.foundAt.set(d.id, performance.now() - 2000 - i);
    });
    state.timeLeft = 58;
    state.stars = [3, 3, 2, 3, 2, 3];
    finishLevel();
    state.shotMode = true;
    refreshHud();
    return;
  }
  const cfg = poses[pose] || poses.cover;
  startLevel(cfg.level);
  state.score = cfg.score;
  state.timeLeft = cfg.time;
  scene().diffs.slice(0, cfg.found).forEach((d, i) => {
    state.found.add(d.id);
    state.foundAt.set(d.id, performance.now() - 2000 - i);
  });
  state.stars = [3, 2, 0, 0, 0, 0].map((s, i) => (i < cfg.level ? Math.max(s, 2) : s));
  cursor.side = 1;
  cursor.x = PICTURE_W * 0.58;
  cursor.y = PICTURE_H * 0.34;
  cursor.visible = true;
  cursor.keyboard = true;
  setMessage(cfg.message);
  refreshHud();
}

buildLevelPicker();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(shot);
else startLevel(0);
requestAnimationFrame(frame);
