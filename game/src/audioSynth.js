// Emberfall Vale — synthesized sound: no audio files, everything is WebAudio.
let audioCtx = null;
let masterGain = null;
let ambientTimer = 0;

export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.32;
  masterGain.connect(audioCtx.destination);
  return audioCtx;
}

function tone(freq, start, dur, type, vol, slideTo) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain); gain.connect(masterGain);
  osc.start(start); osc.stop(start + dur + 0.05);
}

export function playPickup(kind) {
  if (!ensureAudio()) return;
  const now = audioCtx.currentTime;
  const base = kind === "shard" ? 880 : kind === "petal" ? 659 : 740;
  tone(base, now, 0.22, "sine", 0.24);
  tone(base * 1.5, now + 0.07, 0.3, "sine", 0.2);
  tone(base * 2, now + 0.14, 0.36, "triangle", 0.14);
}

export function playQuestComplete() {
  if (!ensureAudio()) return;
  const now = audioCtx.currentTime;
  [523, 659, 784, 1047].forEach((f, i) => tone(f, now + i * 0.13, 0.5, "triangle", 0.24));
  tone(1319, now + 0.55, 0.9, "sine", 0.18);
}

export function playBell() {
  if (!ensureAudio()) return;
  const now = audioCtx.currentTime;
  for (const [f, v] of [[196, 0.34], [294, 0.22], [392, 0.16], [587, 0.1]]) {
    tone(f, now, 3.4, "sine", v);
  }
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, now + 0.4 + i * 0.22, 1.1, "triangle", 0.13));
}

export function playSwing() {
  if (!ensureAudio()) return;
  tone(620, audioCtx.currentTime, 0.16, "sawtooth", 0.045, 180);
}

export function playThump() {
  if (!ensureAudio()) return;
  tone(130, audioCtx.currentTime, 0.22, "sine", 0.3, 58);
}

export function playCartBell() {
  if (!ensureAudio()) return;
  const now = audioCtx.currentTime;
  tone(1568, now, 0.32, "sine", 0.13);
  tone(2093, now + 0.09, 0.28, "sine", 0.09);
}

export function playDialogueBlip() {
  if (!ensureAudio()) return;
  tone(740 + Math.random() * 160, audioCtx.currentTime, 0.09, "triangle", 0.07);
}

// A gentle pentatonic breeze: occasional plucks while exploring, birdsong by day.
export function updateAmbient(dt, timeOfDay, festival) {
  if (!audioCtx) return;
  ambientTimer -= dt;
  if (ambientTimer > 0) return;
  ambientTimer = festival ? 1.4 + Math.random() * 1.6 : 2.6 + Math.random() * 3.2;
  const now = audioCtx.currentTime;
  const scale = [392, 440, 523, 587, 659, 784];
  const note = scale[Math.floor(Math.random() * scale.length)];
  tone(note, now, 1.6, "triangle", 0.05);
  if (Math.random() > 0.45) tone(note * 1.5, now + 0.34, 1.3, "sine", 0.035);
  const daytime = timeOfDay > 0.22 && timeOfDay < 0.72;
  if (daytime && Math.random() > 0.5) {
    tone(2100 + Math.random() * 700, now + 0.5, 0.14, "sine", 0.028, 2600);
    tone(2400 + Math.random() * 600, now + 0.72, 0.12, "sine", 0.024, 1900);
  }
}
