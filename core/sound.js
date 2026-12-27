// Yangame Cute Q-Style Web Audio Synthesizer (zero external audio files!)
import { loadJSON, saveJSON } from './storage.js';

const MUTE_KEY = 'yangame_muted_v1';
let muted = loadJSON(MUTE_KEY, false);
let audioCtx = null;

function getCtx() {
  if (muted) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, duration = 0.09, type = 'sine', volume = 0.14, slideTo = null) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const sound = {
  isMuted: () => muted,
  toggleMute() {
    muted = !muted;
    saveJSON(MUTE_KEY, muted);
    if (!muted) this.click();
    return muted;
  },
  click() {
    tone(560, 0.06, 'triangle', 0.11, 720);
  },
  pop() {
    tone(420, 0.08, 'sine', 0.13, 680);
  },
  bigEat() {
    tone(360, 0.12, 'triangle', 0.16, 780);
    setTimeout(() => tone(680, 0.12, 'sine', 0.13, 980), 60);
  },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => tone(f, 0.14, 'triangle', 0.13), i * 80);
    });
  },
  gameOver() {
    tone(340, 0.18, 'sawtooth', 0.1, 180);
    setTimeout(() => tone(210, 0.25, 'triangle', 0.12, 130), 140);
  }
};
