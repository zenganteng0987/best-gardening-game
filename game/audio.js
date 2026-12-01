// audio.js — bunyi synth kecil dari WebAudio, tanpa file suara.
// Semua bunyi dibuat di tempat; tidak ada network, tidak ada aset.

let audioCtx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureCtx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    return null;
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = ensureCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freq, start, duration, type, volume) {
  if (muted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.05);
  } catch {
    // Bunyi gagal: game tetap jalan tanpa suara.
  }
}

function noiseBurst(start, duration, volume) {
  if (muted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const len = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = volume || 0.08;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(ctx.currentTime + start);
  } catch {
    // Bunyi gagal: game tetap jalan tanpa suara.
  }
}

export function playPlant() {
  tone(520, 0, 0.12, 'triangle', 0.14);
  tone(780, 0.07, 0.14, 'triangle', 0.1);
}

export function playWater() {
  noiseBurst(0, 0.35, 0.1);
  tone(300, 0.05, 0.2, 'sine', 0.05);
}

export function playHarvest() {
  tone(660, 0, 0.1, 'triangle', 0.14);
  tone(880, 0.08, 0.1, 'triangle', 0.14);
  tone(1320, 0.16, 0.18, 'triangle', 0.12);
}

export function playDay() {
  tone(392, 0, 0.15, 'sine', 0.1);
  tone(523, 0.12, 0.15, 'sine', 0.1);
  tone(659, 0.24, 0.25, 'sine', 0.1);
}

export function playCoin() {
  tone(988, 0, 0.08, 'square', 0.05);
  tone(1319, 0.06, 0.12, 'square', 0.05);
}

export function playError() {
  tone(180, 0, 0.15, 'sawtooth', 0.05);
}
