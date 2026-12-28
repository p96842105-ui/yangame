// 閃電反應王 — Cute Q-Style Reaction Test Module

export function mount(container, ctx) {
  let phase = 'idle';
  let timerId = null;
  let startTime = 0;
  let history = [];
  let best = ctx.getBest(null);

  container.innerHTML = `
    <div class="game-panel">
      <div class="score-row">
        <div class="score-box"><div class="muted-text">最快紀錄</div><div id="rx-best" class="score-val">${best ? best + ' ms' : '--'}</div></div>
        <div class="score-box"><div class="muted-text">近 5 次平均</div><div id="rx-avg" class="score-val">--</div></div>
      </div>
      <button id="rx-pad" type="button" style="width:100%;height:250px;border-radius:24px;border:3px solid var(--border);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;user-select:none;touch-action:none;padding:20px;box-shadow:var(--shadow-card);transition:background 0.12s;">
        <span id="rx-emoji" style="font-size:40px;line-height:1;">⚡</span>
        <strong id="rx-title" style="font-family:var(--font-display);font-size:22px;">點我開始測試！</strong>
        <span id="rx-sub" style="font-size:13px;opacity:0.85;">變成薄荷綠的瞬間立刻點下去！</span>
      </button>
      <div id="rx-history" class="tags" style="justify-content:center;"></div>
    </div>
  `;

  const pad = container.querySelector('#rx-pad');
  const emojiEl = container.querySelector('#rx-emoji');
  const titleEl = container.querySelector('#rx-title');
  const subEl = container.querySelector('#rx-sub');
  const bestEl = container.querySelector('#rx-best');
  const avgEl = container.querySelector('#rx-avg');
  const histEl = container.querySelector('#rx-history');

  function paint() {
    if (phase === 'idle') {
      pad.style.background = '#FFFFFF';
      pad.style.color = 'var(--ink)';
      emojiEl.textContent = '⚡';
      titleEl.textContent = '點我開始測試！';
      subEl.textContent = '變成薄荷綠的瞬間立刻點下去！';
    } else if (phase === 'waiting') {
      pad.style.background = '#FF7A59';
      pad.style.color = '#FFFFFF';
      emojiEl.textContent = '👀';
      titleEl.textContent = '盯緊螢幕…還沒喔';
      subEl.textContent = '等變綠再點！';
    } else if (phase === 'ready') {
      pad.style.background = '#38C6A0';
      pad.style.color = '#FFFFFF';
      emojiEl.textContent = '💥';
      titleEl.textContent = '就是現在！快點！';
      subEl.textContent = '衝啊！！';
    } else if (phase === 'early') {
      pad.style.background = '#FFD166';
      pad.style.color = 'var(--ink)';
      emojiEl.textContent = '🙈';
      titleEl.textContent = '偷跑啦！太早點了';
      subEl.textContent = '點一下重新開始';
    } else if (phase === 'result') {
      pad.style.background = '#FFFFFF';
      pad.style.color = 'var(--ink)';
    }
  }

  function renderStats() {
    bestEl.textContent = best ? `${best} ms` : '--';
    avgEl.textContent = history.length
      ? `${Math.round(history.reduce((a, b) => a + b, 0) / history.length)} ms`
      : '--';
    histEl.innerHTML = history.map((ms) => `<span class="tag">${ms} ms</span>`).join('');
  }

  pad.addEventListener('pointerdown', () => {
    if (phase === 'idle' || phase === 'result' || phase === 'early') {
      ctx.sound.click();
      phase = 'waiting';
      paint();
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        phase = 'ready';
        startTime = performance.now();
        paint();
      }, 1200 + Math.random() * 2500);
    } else if (phase === 'waiting') {
      clearTimeout(timerId);
      ctx.sound.gameOver();
      phase = 'early';
      paint();
    } else if (phase === 'ready') {
      const ms = Math.round(performance.now() - startTime);
      phase = 'result';
      history = [ms, ...history].slice(0, 5);
      if (!best || ms < best) {
        best = ms;
        ctx.setBest(best);
        ctx.sound.win();
      } else {
        ctx.sound.pop();
      }
      paint();
      ctx.scorePop?.(`${ms} ms！`, { sub: ms < 230 ? '神級反應！' : '很棒喔！', theme: ms < 230 ? 'gold' : 'mint', duration: 900 });
      emojiEl.textContent = ms < 230 ? '🚀' : '✨';
      titleEl.textContent = `${ms} ms`;
      subEl.textContent = ms < 230 ? '神級反應！點一下再測一次' : '很棒喔！點一下再測一次';
      renderStats();
    }
  });

  paint();
  renderStats();

  return () => clearTimeout(timerId);
}
