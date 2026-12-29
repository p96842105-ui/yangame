// ============================================================================
// 比大小抽蛋糕 (Cake Draw) — 1–4 Player Pure Luck & Laughter Party Game!
// Tap one of 4 mystery cake domes! Golden strawberry +100, Wasabi cake 0!
// ============================================================================
import { createPartyController } from '../../core/party.js?v=44';

const CAKES = [
  { emoji: '🍓', label: '黃金草莓！', pts: 100, bg: '#FFF4B8', border: '#F2B705' },
  { emoji: '🎂', label: '雙層奶油！', pts: 65, bg: '#FFE8F0', border: '#FF8FAB' },
  { emoji: '🧁', label: '甜甜杯子！', pts: 40, bg: '#E3F9F1', border: '#38C6A0' },
  { emoji: '🤢', label: '哇～芥末蛋糕！', pts: 0, bg: '#E8F5E0', border: '#7CB342' }
];

export function mount(container, ctx) {
  container.innerHTML = `
    <div id="ck-wrap" style="position:relative;width:100%;height:100dvh;overflow:hidden;background:#FFF4E6;touch-action:manipulation;user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:64px 16px 56px;">
      <div id="ck-hud" style="position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,0.92);backdrop-filter:blur(8px);border:2px solid var(--border-strong);box-shadow:0 3px 10px rgba(46,64,46,0.12);font-family:var(--font-display);font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap;">
        🍰 比大小抽蛋糕
      </div>

      <div id="ck-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:14px;width:100%;max-width:420px;"></div>

      <div id="ck-tip" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:45;pointer-events:none;padding:7px 16px;border-radius:999px;background:rgba(255,255,255,0.92);border:2px solid var(--border);font-size:12.5px;font-weight:700;color:var(--ink);white-space:nowrap;">
        點開一個神秘蛋糕蓋！小心抽到芥末蛋糕！
      </div>
    </div>
  `;

  const wrap = container.querySelector('#ck-wrap');
  const gridEl = container.querySelector('#ck-grid');
  const hudEl = container.querySelector('#ck-hud');
  const tipEl = container.querySelector('#ck-tip');

  let deck = [];
  let locked = true;
  let nextTimer = null;

  function shuffleDeck() {
    deck = [...CAKES].sort(() => Math.random() - 0.5);
  }

  function renderDomes(revealedIdx = -1) {
    gridEl.innerHTML = '';
    deck.forEach((cake, i) => {
      const open = revealedIdx !== -1;
      const isPick = i === revealedIdx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `aspect-ratio:1/1;border-radius:26px;border:3.5px solid ${
        open ? cake.border : '#E2CBB0'
      };background:${
        open ? cake.bg : '#FFFDF7'
      };box-shadow:0 8px 0 rgba(74,55,40,0.08);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;opacity:${
        open && !isPick ? 0.55 : 1
      };transform:${isPick ? 'scale(1.05)' : 'scale(1)'};transition:transform 0.16s,opacity 0.2s;touch-action:manipulation;`;
      btn.innerHTML = open
        ? `<span style="font-size:52px;line-height:1;">${cake.emoji}</span><strong style="font-size:14px;color:var(--ink);">${cake.label}</strong><span style="font-family:var(--font-display);font-size:18px;font-weight:700;color:var(--coral-shadow);">+${cake.pts}</span>`
        : `<span style="font-size:54px;line-height:1;">🍽️</span><strong style="font-size:14px;color:var(--ink-muted);">點我掀開！</strong>`;

      btn.addEventListener('click', () => {
        if (locked) return;
        locked = true;
        renderDomes(i);
        const p = party.currentPlayer();
        if (cake.pts >= 100) ctx.sound.win();
        else if (cake.pts === 0) ctx.sound.gameOver();
        else ctx.sound.bigEat();
        tipEl.textContent = cake.pts === 0
          ? `🤢 哈哈！${p.short} 抽到芥末蛋糕（0 分）！`
          : `${cake.emoji} ${p.short} 抽到「${cake.label}」+${cake.pts} 分！`;
        clearTimeout(nextTimer);
        nextTimer = setTimeout(() => {
          party.finishTurn(cake.pts, `${cake.emoji} ${p.emoji} ${p.short} 抽到${cake.label}（+${cake.pts} 分）`);
          hudEl.textContent = party.getHUDText();
        }, 1250);
      });
      gridEl.appendChild(btn);
    });
  }

  const party = createPartyController(wrap, ctx, {
    title: '比大小抽蛋糕',
    emoji: '🍰',
    description: '純運氣超嗨！4 選 1 掀開蛋糕蓋：🍓+100、🎂+65、🧁+40，抽到 🤢芥末蛋糕直接 0 分！',
    defaultPlayers: 4,
    defaultRounds: 5,
    onStartTurn(player) {
      shuffleDeck();
      locked = false;
      renderDomes(-1);
      hudEl.textContent = party.getHUDText();
      tipEl.textContent = `${player.emoji} ${player.name}：快選一個蛋糕蓋掀開吧！`;
    }
  });

  party.showSetup();
  return () => clearTimeout(nextTimer);
}
