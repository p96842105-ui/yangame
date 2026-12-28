// 甜點記憶翻牌 — Cute Q-Style Memory Match Module

export function mount(container, ctx) {
  const SYMS = ['🍓', '🧁', '🍩', '🍮', '🍡', '🍑', '🧋', '🍪'];
  const deck = [...SYMS, ...SYMS].sort(() => Math.random() - 0.5);
  let flipped = [];
  let matched = new Set();
  let moves = 0;
  let locked = false;
  let timer = null;
  let best = ctx.getBest(null);

  container.innerHTML = `
    <div class="game-panel">
      <div class="score-row-3">
        <div class="score-box"><div class="muted-text">步數</div><div id="mem-moves" class="score-val">0</div></div>
        <div class="score-box"><div class="muted-text">已配對</div><div id="mem-pairs" class="score-val">0/8</div></div>
        <div class="score-box"><div class="muted-text">最佳步數</div><div id="mem-best" class="score-val">${best || '--'}</div></div>
      </div>
      <div id="mem-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;touch-action:manipulation;user-select:none;"></div>
      <div id="mem-msg" class="muted-text" style="text-align:center;">翻開兩張相同的甜點就能配對成功！</div>
    </div>
  `;

  const gridEl = container.querySelector('#mem-grid');
  const movesEl = container.querySelector('#mem-moves');
  const pairsEl = container.querySelector('#mem-pairs');
  const bestEl = container.querySelector('#mem-best');
  const msgEl = container.querySelector('#mem-msg');

  function render() {
    movesEl.textContent = moves;
    pairsEl.textContent = `${matched.size / 2}/8`;
    bestEl.textContent = best || '--';
    gridEl.innerHTML = '';

    deck.forEach((sym, i) => {
      const open = flipped.includes(i) || matched.has(i);
      const isMatched = matched.has(i);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = `aspect-ratio:1/1;border-radius:16px;border:2.5px solid ${
        isMatched ? 'var(--mint)' : open ? 'var(--coral)' : 'var(--border)'
      };background:${isMatched ? '#EAFBF5' : open ? '#FFFFFF' : '#FFF3E0'};font-size:${
        open ? '28px' : '18px'
      };font-weight:700;color:var(--ink-muted);cursor:pointer;display:grid;place-items:center;box-shadow:0 3px 0 var(--border);transition:transform 0.12s;`;
      btn.textContent = open ? sym : '?';

      btn.addEventListener('click', () => {
        if (locked || open) return;
        ctx.sound.click();
        flipped.push(i);
        render();

        if (flipped.length === 2) {
          moves += 1;
          const [a, b] = flipped;
          if (deck[a] === deck[b]) {
            matched.add(a);
            matched.add(b);
            flipped = [];
            ctx.sound.bigEat();
            if (matched.size === deck.length) {
              if (!best || moves < best) {
                best = moves;
                ctx.setBest(best);
              }
              ctx.sound.win();
              ctx.scorePop?.(`${moves} 步通關！`, { sub: '全部配對完成！', theme: 'gold', duration: 1100 });
              msgEl.textContent = `🎉 全部配對成功！總共只用了 ${moves} 步！`;
            } else {
              ctx.scorePop?.('配對成功！', { theme: 'mint', duration: 680 });
            }
            render();
          } else {
            locked = true;
            timer = setTimeout(() => {
              flipped = [];
              locked = false;
              render();
            }, 650);
          }
        }
      });
      gridEl.appendChild(btn);
    });
  }

  render();
  return () => clearTimeout(timer);
}
