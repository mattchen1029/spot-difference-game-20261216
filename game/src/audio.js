// audio.js — tiny WebAudio bleeps, synthesised on the fly (no sound files).
// The context is created lazily on the first user gesture, as browsers require.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }

/** Bright two-note chime; pitch climbs with the current streak. */
export function playFound(streak = 0) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.16, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.24, "sine", 0.18);
  tone(base * 2, 0.14, 0.3, "triangle", 0.1);
}

/** Low buzz for a wrong click. */
export function playWrong() {
  tone(150, 0, 0.22, "sawtooth", 0.07);
  tone(118, 0.05, 0.26, "sawtooth", 0.07);
}

/** Soft sparkle when a hint rings a hiding place. */
export function playHint() {
  tone(1180, 0, 0.14, "triangle", 0.12);
  tone(1560, 0.09, 0.2, "triangle", 0.12);
}

/** Little fanfare for closing a case. */
export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.16));
  tone(1318, 0.46, 0.5, "sine", 0.14);
}

/** Gentle descending notes when time runs out. */
export function playTimeout() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, "triangle", 0.13));
}

export function playClick() { tone(880, 0, 0.07, "triangle", 0.07); }
