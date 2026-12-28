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
    tone(380, 0.11, 'triangle', 0.16, 820);
    setTimeout(() => tone(720, 0.13, 'sine', 0.14, 1080), 55);
  },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      setTimeout(() => tone(f, 0.16, i === 4 ? 'sine' : 'triangle', 0.13), i * 70);
    });
  },
  firework() {
    // Whistle up + festive crackle bursts!
    tone(520, 0.18, 'sine', 0.08, 1280);
    [0, 170, 340].forEach((delay, idx) => {
      setTimeout(() => {
        const base = 780 + idx * 140;
        tone(base, 0.16, 'triangle', 0.14, base * 0.45);
        tone(base * 1.5, 0.12, 'sine', 0.09, base * 1.9);
      }, 150 + delay);
    });
  },
  gameOver() {
    // Playful comic wah-wah flop!
    tone(360, 0.16, 'sawtooth', 0.09, 260);
    setTimeout(() => tone(310, 0.16, 'triangle', 0.11, 210), 130);
    setTimeout(() => tone(240, 0.3, 'triangle', 0.12, 115), 260);
  }
};
