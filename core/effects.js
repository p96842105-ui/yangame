// ============================================================================
// Yangame Win / Lose Visual Effects (Confetti, Shimmer, Screen Shake & Emojis)
// Lightweight, zero-dependency, pointer-events:none overlay!
// ============================================================================

let lastWinAt = 0;
let lastLoseAt = 0;

function ensureLayer() {
  let el = document.getElementById('yangame-fx-layer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'yangame-fx-layer';
    el.className = 'yg-fx-layer';
    document.body.appendChild(el);
  }
  return el;
}

export function triggerWinFX() {
  const now = performance.now();
  if (now - lastWinAt < 650) return;
  lastWinAt = now;

  const layer = ensureLayer();

  // Golden shimmer flash
  const flash = document.createElement('div');
  flash.className = 'yg-fx-flash-win';
  layer.appendChild(flash);
  setTimeout(() => flash.remove(), 650);

  // Confetti burst from center-top
  const colors = ['#FF7A59', '#FFD166', '#38C6A0', '#5AB9EA', '#FF8FAB', '#B8A2F2'];
  const count = 34;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'yg-fx-confetti';
    const angle = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
    const dist = 120 + Math.random() * 240;
    const dx = Math.cos(angle) * dist * (Math.random() < 0.5 ? 1 : -1) * 0.9;
    const dy = Math.sin(angle) * dist - 40;
    const rot = (Math.random() - 0.5) * 720;
    p.style.left = `${45 + Math.random() * 10}%`;
    p.style.top = `${38 + Math.random() * 12}%`;
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', `${dx}px`);
    p.style.setProperty('--dy', `${dy}px`);
    p.style.setProperty('--rot', `${rot}deg`);
    p.style.animationDelay = `${Math.random() * 0.08}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1250);
  }

  // Big joyful center emoji pop
  const badge = document.createElement('div');
  badge.className = 'yg-fx-emoji-pop is-win';
  badge.textContent = ['🎉', '🏆', '✨', '🎊'][Math.floor(Math.random() * 4)];
  layer.appendChild(badge);
  setTimeout(() => badge.remove(), 1050);
}

export function triggerLoseFX() {
  const now = performance.now();
  if (now - lastLoseAt < 650) return;
  lastLoseAt = now;

  const layer = ensureLayer();

  // Gentle screen shake on stage view (only while playing)
  const stage = document.getElementById('stage-view');
  if (stage && !stage.classList.contains('hidden')) {
    stage.classList.remove('yg-shake');
    void stage.offsetWidth; // restart animation
    stage.classList.add('yg-shake');
    setTimeout(() => stage.classList.remove('yg-shake'), 480);
  }

  // Soft coral vignette pulse
  const vig = document.createElement('div');
  vig.className = 'yg-fx-flash-lose';
  layer.appendChild(vig);
  setTimeout(() => vig.remove(), 560);

  // Teasing / encouraging floating emoji pop
  const badge = document.createElement('div');
  badge.className = 'yg-fx-emoji-pop is-lose';
  badge.textContent = ['💥', '😅', '💫', '🙈'][Math.floor(Math.random() * 4)];
  layer.appendChild(badge);
  setTimeout(() => badge.remove(), 900);
}

// Grand multi-burst fireworks celebration for hitting Local Top 3!
let lastFireworkAt = 0;
export function triggerFireworksFX() {
  const now = performance.now();
  if (now - lastFireworkAt < 900) return;
  lastFireworkAt = now;

  const layer = ensureLayer();
  const palettes = [
    ['#FFD166', '#FF7A59', '#FFFFFF'],
    ['#38C6A0', '#5AB9EA', '#FFF59D'],
    ['#FF7597', '#FFD166', '#C7CEEA'],
    ['#FF9EB8', '#4AA86B', '#FFFFFF']
  ];
  const centers = [
    { x: 24, y: 32, delay: 0 },
    { x: 76, y: 28, delay: 220 },
    { x: 50, y: 24, delay: 440 },
    { x: 34, y: 44, delay: 680 },
    { x: 68, y: 42, delay: 900 }
  ];

  centers.forEach((c, idx) => {
    setTimeout(() => {
      const colors = palettes[idx % palettes.length];
      // Bright flash ring at burst center
      const ring = document.createElement('div');
      ring.className = 'yg-fw-ring';
      ring.style.left = `${c.x}%`;
      ring.style.top = `${c.y}%`;
      ring.style.borderColor = colors[0];
      layer.appendChild(ring);
      setTimeout(() => ring.remove(), 750);

      // Radial firework sparks
      const sparks = 22;
      for (let i = 0; i < sparks; i++) {
        const s = document.createElement('span');
        s.className = 'yg-fw-spark';
        const angle = (i / sparks) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const dist = 75 + Math.random() * 115;
        s.style.left = `${c.x}%`;
        s.style.top = `${c.y}%`;
        s.style.background = colors[i % colors.length];
        s.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
        s.style.setProperty('--fx', `${Math.cos(angle) * dist}px`);
        s.style.setProperty('--fy', `${Math.sin(angle) * dist}px`);
        layer.appendChild(s);
        setTimeout(() => s.remove(), 1100);
      }
    }, c.delay);
  });

  // Top-3 celebratory badge pop
  const banner = document.createElement('div');
  banner.className = 'yg-fx-emoji-pop is-win';
  banner.textContent = '🎆';
  layer.appendChild(banner);
  setTimeout(() => banner.remove(), 1200);
}

// Huge bouncy cartoon score pop (e.g. "+60 分！", "0 分 😅")
export function showScorePop(text, opts = {}) {
  const { sub = '', theme = 'coral', duration = 1200 } = opts;
  const layer = ensureLayer();

  const el = document.createElement('div');
  el.className = `yg-score-pop is-${theme}`;
  el.style.animationDuration = `${duration}ms`;
  el.innerHTML = `<div class="yg-score-main"></div>${sub ? `<div class="yg-score-sub"></div>` : ''}`;
  el.querySelector('.yg-score-main').textContent = text;
  if (sub) el.querySelector('.yg-score-sub').textContent = sub;

  layer.appendChild(el);
  setTimeout(() => el.remove(), duration + 80);
}
