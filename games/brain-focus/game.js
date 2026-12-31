// 多巴胺 vs 腦內啡：大腦專注力實驗室
// 100% 滑鼠／觸控點擊，適合課堂投影與手機隨手玩！

const COMPARE_ROWS = [
  {
    topic: '怎麼產生？',
    emoji: '🎁',
    dopa: '滑短影音、吃甜食、抽卡、等通知跳出來',
    endo: '專心讀完一段、解出難題、運動流汗、完成目標'
  },
  {
    topic: '快樂來的速度',
    emoji: '⚡',
    dopa: '0.1 秒「秒爽」，完全不用先努力',
    endo: '前幾分鐘有點累，跨過門檻才慢慢湧出來'
  },
  {
    topic: '快樂能撐多久？',
    emoji: '⏳',
    dopa: '一下就退光，而且馬上會想「再來一次」',
    endo: '可以撐很久，心裡會覺得踏實又平靜'
  },
  {
    topic: '長期會怎樣？',
    emoji: '📈',
    dopa: '越滑越麻木、專注時間變短、容易覺得空虛',
    endo: '大腦耐力變強、越做越有自信、情緒更穩'
  },
  {
    topic: '一句話口訣',
    emoji: '💡',
    dopa: '「先快爽，後空虛」',
    endo: '「先小苦，後真爽」'
  }
];

const QUIZ_ITEMS = [
  {
    q: '寫作業寫到第 3 分鐘，突然超想拿手機滑一下短影音，怎麼辦？',
    opts: [
      { label: '📱 只滑 1 分鐘應該沒關係吧', ok: false, pts: 10, msg: '多巴胺會讓你「1 分鐘變 30 分鐘」，越滑越不想寫！' },
      { label: '⏳ 跟自己說：再專心 5 分鐘再看', ok: true, pts: 35, msg: '超棒！跨過開頭那 5 分鐘的門檻，腦內啡就會開始幫忙囉！' },
      { label: '🙈 乾脆把作業關掉先休息', ok: false, pts: 10, msg: '越逃避越容易焦慮，試著把任務切小一點會輕鬆很多！' }
    ]
  },
  {
    q: '為什麼滑手機越滑越空虛，但打完一場球或解完一題卻超有成就感？',
    opts: [
      { label: '⚡ 滑手機是來得快去得快的多巴胺', ok: true, pts: 35, msg: '答對了！短暫刺激會遞減；跨過挑戰後的腦內啡才持久又踏實！' },
      { label: '🔋 因為手機螢幕比較小', ok: false, pts: 10, msg: '不是螢幕大小喔～關鍵是大腦分泌的是快爽多巴胺還是慢爽腦內啡！' },
      { label: '😴 因為運動比較不會想睡覺', ok: false, pts: 15, msg: '運動除了提神，最重要的是會分泌讓人滿足又減壓的腦內啡！' }
    ]
  },
  {
    q: '想把「多巴胺」跟「專注力」配合得更好，哪一個做法最聰明？',
    opts: [
      { label: '🎲 一邊寫作業一邊開短影音', ok: false, pts: 10, msg: '一直切換只會讓專注電量狂掉，兩邊都做不好又超累！' },
      { label: '🚫 永遠不能碰手機跟零食', ok: false, pts: 15, msg: '不用這麼痛苦～適當放鬆很健康，重點是「順序」！' },
      { label: '🏆 先專心完成一小段，再拿來當獎勵', ok: true, pts: 35, msg: '滿分智慧！先享受腦內啡的踏實，再把多巴胺當成完成後的甜點！' }
    ]
  }
];

const INNER_VOICES = [
  '好想滑一下手機喔…',
  '前幾步最容易分心，撐住！',
  '有點無聊…再堅持一下！',
  '快跨過大腦的門檻了！',
  '太棒了！開始進入專注狀態✨',
  '感覺好像沒那麼難了！',
  '頭腦越來越清楚囉！',
  '穩穩來，不要被通知拐走！',
  '只差最後兩顆星星！',
  '最後一顆！準備迎接腦內啡！'
];

const DISTRACTIONS = ['📱 滑短影音', '💬 新訊息', '🎮 再開一局', '🔔 限時通知', '🍿 看一集'];
const PINGS = ['叮咚！有人按讚', '再看 15 秒就好～', '新影片推播！', '同學傳貼圖來了', '限時優惠倒數！'];

export function mount(container, ctx) {
  let step = 'intro'; // 'intro' | 'dopamine' | 'focus' | 'compare' | 'quiz' | 'result'
  let score = 0;

  // Stage 1: Dopamine state
  let dopaClicks = 0;
  let dopaLevel = 0;       // 0..100 current spike
  let focusBattery = 100;  // 0..100 drains per swipe
  let dopaHistory = [0];   // curve samples
  let dopaPeak = 0;
  let dopaTimer = null;
  let dopaPingText = '';

  // Stage 2: Focus challenge state
  let starsDone = 0;
  const STAR_GOAL = 10;
  let streak = 0;
  let distractedCount = 0;
  let focusStartAt = 0;
  let focusElapsed = 0;
  let focusCompleted = false;
  let starPos = { x: 50, y: 52 };
  let activeDistraction = null; // { id, label, x, y }
  let distrTimer = null;
  let distrRemoveTimer = null;
  let nextDistrId = 1;
  let focusFeedback = '';

  // Stage 3: Flip cards state
  let flipped = new Set(); // keys like 'd-0', 'e-0'

  // Stage 4: Quiz state
  let quizIdx = 0;
  let quizPicked = null;
  let quizScore = 0;

  let destroyed = false;

  function clearAllTimers() {
    clearInterval(dopaTimer);
    dopaTimer = null;
    clearTimeout(distrTimer);
    distrTimer = null;
    clearTimeout(distrRemoveTimer);
    distrRemoveTimer = null;
  }

  container.innerHTML = `
    <div id="bf-root">
      <style>
        #bf-root {
          position: relative;
          width: 100%;
          height: 100%;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          background: linear-gradient(180deg, #FFF9F0 0%, #EEF9F3 100%);
          padding: max(68px, calc(env(safe-area-inset-top) + 60px)) 16px 36px;
          box-sizing: border-box;
          font-family: var(--font-body);
          color: #3A322C;
        }
        #bf-root * { box-sizing: border-box; }
        .bf-wrap {
          max-width: 820px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .bf-stepper {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
        }
        .bf-step-pill {
          border: 2px solid #E5D9C5;
          background: rgba(255,255,255,0.88);
          color: #7A6B5C;
          border-radius: 999px;
          padding: 5px 12px;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: transform 0.12s ease, background 0.15s ease;
        }
        .bf-step-pill:active { transform: scale(0.95); }
        .bf-step-pill.is-active {
          background: #FF7F66;
          border-color: #E05A40;
          color: #fff;
          box-shadow: 0 3px 0 #C4462F;
        }
        .bf-step-pill.is-done {
          background: #E4F8EF;
          border-color: #65C9A3;
          color: #1F7A5B;
        }
        .bf-card {
          background: #FFFFFF;
          border: 3px solid #EADCC8;
          border-radius: 26px;
          padding: 22px 20px;
          box-shadow: 0 12px 28px rgba(96, 72, 48, 0.1);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .bf-title {
          margin: 0;
          text-align: center;
          font-family: var(--font-display);
          font-size: clamp(22px, 3.2vw, 30px);
          color: #2E3A32;
          line-height: 1.25;
        }
        .bf-sub {
          margin: 0;
          text-align: center;
          font-size: 15px;
          color: #6E6257;
          line-height: 1.5;
          font-weight: 600;
        }
        .bf-hero-duo {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .bf-duo-box {
          border-radius: 20px;
          padding: 16px 14px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .bf-duo-dopa {
          background: #FFF2EC;
          border: 2.5px solid #FF9E84;
        }
        .bf-duo-endo {
          background: #E9FAF3;
          border: 2.5px solid #6ED4B4;
        }
        .bf-btn-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: center;
        }
        .bf-btn {
          border: none;
          border-radius: 999px;
          padding: 13px 22px;
          font-family: var(--font-body);
          font-size: 16px;
          font-weight: 900;
          cursor: pointer;
          transition: transform 0.1s ease;
        }
        .bf-btn:active { transform: translateY(2px) scale(0.97); }
        .bf-btn-coral {
          background: linear-gradient(180deg, #FF8E72, #EE5A40);
          color: #fff;
          box-shadow: 0 4px 0 #BC3E28;
        }
        .bf-btn-mint {
          background: linear-gradient(180deg, #4FD1A5, #2BA57D);
          color: #fff;
          box-shadow: 0 4px 0 #1F7A5B;
        }
        .bf-btn-cream {
          background: #FFF8EC;
          border: 2.5px solid #E2D1B8;
          color: #5C4E41;
          box-shadow: 0 3px 0 #DECBB2;
        }
        .bf-meters {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .bf-meter-box {
          background: #FCF9F4;
          border: 2px solid #E8DCC9;
          border-radius: 16px;
          padding: 10px 12px;
        }
        .bf-meter-top {
          display: flex;
          justify-content: space-between;
          font-size: 13.5px;
          font-weight: 800;
          margin-bottom: 6px;
        }
        .bf-bar-bg {
          width: 100%;
          height: 16px;
          background: #EFE7DA;
          border-radius: 999px;
          overflow: hidden;
        }
        .bf-bar-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.18s ease;
        }
        .bf-swipe-btn {
          width: 100%;
          max-width: 360px;
          margin: 2px auto 0;
          padding: 16px 20px;
          font-size: 20px;
          font-weight: 900;
          border-radius: 22px;
          border: 3px solid #D94E35;
          background: linear-gradient(180deg, #FF997A, #F0583F);
          color: #fff;
          box-shadow: 0 6px 0 #B83A25;
          cursor: pointer;
          transition: transform 0.08s ease;
        }
        .bf-swipe-btn:active { transform: translateY(4px) scale(0.97); }
        .bf-ping {
          min-height: 28px;
          text-align: center;
          font-size: 14px;
          font-weight: 800;
          color: #C94A2F;
        }
        .bf-chart-box {
          background: #FAF8F3;
          border: 2px solid #E6DAC7;
          border-radius: 16px;
          padding: 10px 12px;
        }
        .bf-arena {
          position: relative;
          width: 100%;
          height: clamp(250px, 42vh, 330px);
          border-radius: 22px;
          background: linear-gradient(180deg, #F0FBF6 0%, #FFF9EC 100%);
          border: 3px solid #9AD8C0;
          overflow: hidden;
          user-select: none;
          touch-action: manipulation;
        }
        .bf-arena.is-shake {
          animation: bfShake 0.28s ease;
        }
        @keyframes bfShake {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-7px); }
          75% { transform: translateX(7px); }
        }
        .bf-star-btn {
          position: absolute;
          transform: translate(-50%, -50%);
          width: 82px;
          height: 82px;
          border-radius: 999px;
          border: 3.5px solid #2BA57D;
          background: radial-gradient(circle at 35% 30%, #FFFDF0, #FFE885);
          box-shadow: 0 6px 0 #C9961A, 0 0 0 6px rgba(79, 209, 165, 0.24);
          font-size: 32px;
          font-weight: 900;
          color: #5E4200;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          line-height: 1;
          cursor: pointer;
          transition: left 0.2s ease, top 0.2s ease, transform 0.1s ease;
        }
        .bf-star-btn:active { transform: translate(-50%, -50%) scale(0.9); }
        .bf-star-sub { font-size: 11.5px; font-weight: 900; margin-top: 2px; color: #7A5400; }
        .bf-distr-btn {
          position: absolute;
          transform: translate(-50%, -50%);
          padding: 9px 14px;
          border-radius: 999px;
          border: 2.5px solid #E85A42;
          background: linear-gradient(180deg, #FF9E82, #F25C43);
          color: #fff;
          font-size: 14px;
          font-weight: 900;
          white-space: nowrap;
          box-shadow: 0 4px 0 #B83A24;
          cursor: pointer;
          animation: bfPop 0.22s ease;
        }
        @keyframes bfPop {
          from { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
          to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        .bf-compare-grid {
          display: grid;
          grid-template-columns: 112px 1fr 1fr;
          gap: 8px;
          align-items: stretch;
        }
        .bf-ch-head {
          padding: 10px 8px;
          border-radius: 14px;
          text-align: center;
          font-size: 15px;
          font-weight: 900;
        }
        .bf-topic-cell {
          background: #F7F2E8;
          border: 2px solid #E5D8C5;
          border-radius: 14px;
          padding: 10px 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-size: 13.5px;
          font-weight: 800;
          color: #4D4237;
          gap: 2px;
        }
        .bf-flip-cell {
          border-radius: 14px;
          padding: 10px 12px;
          font-size: 14px;
          font-weight: 700;
          line-height: 1.4;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 58px;
          cursor: pointer;
          transition: transform 0.12s ease, background 0.15s ease;
        }
        .bf-flip-cell:active { transform: scale(0.97); }
        .bf-flip-dopa.is-hidden {
          background: #FFE5DA;
          border: 2.5px dashed #F08A6C;
          color: #B84228;
        }
        .bf-flip-dopa.is-open {
          background: #FFF6F2;
          border: 2.5px solid #FF9E84;
          color: #5C281B;
        }
        .bf-flip-endo.is-hidden {
          background: #D7F5EA;
          border: 2.5px dashed #55BFA0;
          color: #1A6E53;
        }
        .bf-flip-endo.is-open {
          background: #F1FCF7;
          border: 2.5px solid #6ED4B4;
          color: #1A4E3C;
        }
        .bf-quiz-opt {
          width: 100%;
          text-align: left;
          padding: 13px 16px;
          border-radius: 16px;
          border: 2.5px solid #E2D5C2;
          background: #FFFBF4;
          color: #3A322C;
          font-family: var(--font-body);
          font-size: 15.5px;
          font-weight: 800;
          cursor: pointer;
          transition: transform 0.1s ease, border-color 0.12s ease;
        }
        .bf-quiz-opt:hover { border-color: #FF9E84; }
        .bf-quiz-opt.is-ok {
          background: #E4F8EF;
          border-color: #2BA57D;
          color: #175C44;
        }
        .bf-quiz-opt.is-bad {
          background: #FFF0EC;
          border-color: #E85A42;
          color: #9A2F1C;
        }
        .bf-tips-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        .bf-tip-card {
          background: #F4FCF8;
          border: 2px solid #9AD8C0;
          border-radius: 16px;
          padding: 12px 10px;
          text-align: center;
          font-size: 13.5px;
          font-weight: 700;
          line-height: 1.45;
        }
        @media (max-width: 640px) {
          #bf-root { padding: max(62px, calc(env(safe-area-inset-top) + 54px)) 10px 28px; }
          .bf-card { padding: 16px 14px; border-radius: 22px; }
          .bf-hero-duo, .bf-meters, .bf-tips-grid { grid-template-columns: 1fr; }
          .bf-compare-grid { grid-template-columns: 80px 1fr 1fr; gap: 6px; }
          .bf-topic-cell { font-size: 12px; padding: 8px 4px; }
          .bf-flip-cell { font-size: 12.5px; padding: 8px 6px; min-height: 54px; }
        }
      </style>
      <div class="bf-wrap">
        <div id="bf-stepper" class="bf-stepper"></div>
        <div id="bf-stage"></div>
      </div>
    </div>
  `;

  const stepperEl = container.querySelector('#bf-stepper');
  const stageEl = container.querySelector('#bf-stage');

  function go(nextStep) {
    clearAllTimers();
    ctx.clearExitHint?.();
    step = nextStep;
    if (step === 'dopamine') {
      dopaClicks = 0;
      dopaLevel = 0;
      focusBattery = 100;
      dopaHistory = [0];
      dopaPeak = 0;
      dopaPingText = '';
      startDopaDecay();
    } else if (step === 'focus') {
      starsDone = 0;
      streak = 0;
      distractedCount = 0;
      focusCompleted = false;
      focusFeedback = '';
      activeDistraction = null;
      focusStartAt = Date.now();
      moveStar();
      scheduleDistraction();
    } else if (step === 'quiz') {
      quizIdx = 0;
      quizPicked = null;
      quizScore = 0;
    }
    render();
  }

  function renderStepper() {
    const items = [
      { id: 'intro', label: '開場' },
      { id: 'dopamine', label: '1. 快感陷阱' },
      { id: 'focus', label: '2. 專注挑戰' },
      { id: 'compare', label: '3. 翻牌比較' },
      { id: 'quiz', label: '4. 小測驗' }
    ];
    const order = items.map((i) => i.id);
    const curIdx = step === 'result' ? order.length : order.indexOf(step);
    stepperEl.innerHTML = items.map((it, idx) => `
      <button type="button" class="bf-step-pill ${step === it.id ? 'is-active' : idx < curIdx ? 'is-done' : ''}" data-step="${it.id}">
        ${it.label}
      </button>
    `).join('');
    stepperEl.querySelectorAll('[data-step]').forEach((b) => {
      b.addEventListener('click', () => {
        ctx.sound.click();
        go(b.dataset.step);
      });
    });
  }

  function buildDopaCurveSVG() {
    const pts = dopaHistory.slice(-24);
    const w = 320;
    const h = 76;
    const stepX = pts.length > 1 ? w / (pts.length - 1) : w;
    const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'} ${(i * stepX).toFixed(1)} ${(h - 6 - (v / 100) * (h - 14)).toFixed(1)}`).join(' ');
    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${h}px;display:block;">
        <line x1="0" y1="${h - 6}" x2="${w}" y2="${h - 6}" stroke="#DFD2BE" stroke-width="2" />
        <path d="${d}" fill="none" stroke="#F0583F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  }

  function buildComparisonSVG() {
    return `
      <svg viewBox="0 0 360 110" style="width:100%;height:110px;display:block;">
        <line x1="12" y1="94" x2="348" y2="94" stroke="#DFD2BE" stroke-width="2" />
        <path d="M 12 90 L 34 22 L 52 88 L 78 36 L 96 89 L 126 52 L 144 90 L 180 66 L 198 91 L 240 74 L 258 92 L 310 80 L 330 92"
              fill="none" stroke="#F0583F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 12 90 C 58 90, 92 86, 128 62 C 165 36, 210 24, 344 26"
              fill="none" stroke="#2BA57D" stroke-width="4" stroke-linecap="round" />
        <text x="20" y="16" fill="#D44830" font-size="12" font-weight="900">⚡ 多巴胺：急升急降、越滑越弱</text>
        <text x="190" y="16" fill="#1F7A5B" font-size="12" font-weight="900">🌈 腦內啡：慢慢上升、撐超久！</text>
      </svg>
    `;
  }

  function startDopaDecay() {
    clearInterval(dopaTimer);
    dopaTimer = setInterval(() => {
      if (destroyed || step !== 'dopamine') return;
      if (dopaLevel > 0) {
        dopaLevel = Math.max(0, dopaLevel - 7);
        dopaHistory.push(dopaLevel);
        updateDopaDOM();
      }
    }, 180);
  }

  function updateDopaDOM() {
    const dopaFill = stageEl.querySelector('#bf-dopa-fill');
    const dopaVal = stageEl.querySelector('#bf-dopa-val');
    const batFill = stageEl.querySelector('#bf-bat-fill');
    const batVal = stageEl.querySelector('#bf-bat-val');
    const chartEl = stageEl.querySelector('#bf-dopa-chart');
    if (dopaFill) dopaFill.style.width = `${Math.round(dopaLevel)}%`;
    if (dopaVal) dopaVal.textContent = `${Math.round(dopaLevel)}%`;
    if (batFill) {
      batFill.style.width = `${Math.round(focusBattery)}%`;
      batFill.style.background = focusBattery > 40 ? 'linear-gradient(90deg,#4FD1A5,#2BA57D)' : 'linear-gradient(90deg,#FFB347,#F0583F)';
    }
    if (batVal) batVal.textContent = `${Math.round(focusBattery)}%`;
    if (chartEl) chartEl.innerHTML = buildDopaCurveSVG();
  }

  function moveStar() {
    const x = 18 + Math.random() * 64;
    const y = 24 + Math.random() * 54;
    starPos = { x, y };
  }

  function scheduleDistraction() {
    clearTimeout(distrTimer);
    if (destroyed || step !== 'focus' || focusCompleted) return;
    const delay = 1400 + Math.random() * 1100;
    distrTimer = setTimeout(() => {
      if (destroyed || step !== 'focus' || focusCompleted) return;
      let dx = 18 + Math.random() * 64;
      let dy = 22 + Math.random() * 58;
      if (Math.hypot(dx - starPos.x, dy - starPos.y) < 22) {
        dx = starPos.x > 50 ? 22 : 78;
        dy = starPos.y > 50 ? 28 : 74;
      }
      activeDistraction = {
        id: nextDistrId++,
        label: DISTRACTIONS[Math.floor(Math.random() * DISTRACTIONS.length)],
        x: dx,
        y: dy
      };
      renderFocusArena();
      clearTimeout(distrRemoveTimer);
      distrRemoveTimer = setTimeout(() => {
        if (destroyed || step !== 'focus') return;
        activeDistraction = null;
        renderFocusArena();
        scheduleDistraction();
      }, 2600);
    }, delay);
  }

  function renderFocusArena() {
    const arena = stageEl.querySelector('#bf-arena');
    if (!arena || focusCompleted) return;
    arena.innerHTML = `
      <button id="bf-star-btn" class="bf-star-btn" type="button" style="left:${starPos.x}%;top:${starPos.y}%;">
        <span>⭐</span>
        <span class="bf-star-sub">${starsDone + 1}/${STAR_GOAL}</span>
      </button>
      ${activeDistraction ? `
        <button id="bf-distr-btn" class="bf-distr-btn" type="button" style="left:${activeDistraction.x}%;top:${activeDistraction.y}%;">
          ${activeDistraction.label}
        </button>
      ` : ''}
    `;

    arena.querySelector('#bf-star-btn').addEventListener('click', () => {
      starsDone += 1;
      streak += 1;
      score += 12;
      ctx.sound.pop();
      if (starsDone >= STAR_GOAL) {
        focusCompleted = true;
        clearTimeout(distrTimer);
        clearTimeout(distrRemoveTimer);
        activeDistraction = null;
        focusElapsed = Math.max(1, Math.round((Date.now() - focusStartAt) / 1000));
        score += Math.max(10, 60 - distractedCount * 15);
        ctx.sound.firework();
        ctx.scorePop?.('腦內啡爆發！✨', { sub: `專注完成！${focusElapsed} 秒達成`, theme: 'gold', duration: 2200 });
        render();
        return;
      }
      moveStar();
      const voice = INNER_VOICES[Math.min(starsDone, INNER_VOICES.length - 1)];
      focusFeedback = `✨ +1 專注力！「${voice}」`;
      const progEl = stageEl.querySelector('#bf-focus-prog');
      const fillEl = stageEl.querySelector('#bf-focus-fill');
      const fbEl = stageEl.querySelector('#bf-focus-fb');
      if (progEl) progEl.textContent = `${starsDone} / ${STAR_GOAL}`;
      if (fillEl) fillEl.style.width = `${(starsDone / STAR_GOAL) * 100}%`;
      if (fbEl) fbEl.textContent = focusFeedback;
      renderFocusArena();
    });

    const dBtn = arena.querySelector('#bf-distr-btn');
    if (dBtn) {
      dBtn.addEventListener('click', () => {
        distractedCount += 1;
        streak = 0;
        if (starsDone > 0) starsDone -= 1;
        activeDistraction = null;
        clearTimeout(distrRemoveTimer);
        ctx.sound.gameOver();
        ctx.scorePop?.('被拐走了！+15 快爽', { sub: '但專注被打斷，退回 1 顆星星！', theme: 'coral', duration: 1500 });
        arena.classList.remove('is-shake');
        void arena.offsetWidth;
        arena.classList.add('is-shake');
        focusFeedback = '📱 唉呀！多巴胺爽了一下，但專注進度退回 1 顆囉！';
        const progEl = stageEl.querySelector('#bf-focus-prog');
        const fillEl = stageEl.querySelector('#bf-focus-fill');
        const fbEl = stageEl.querySelector('#bf-focus-fb');
        if (progEl) progEl.textContent = `${starsDone} / ${STAR_GOAL}`;
        if (fillEl) fillEl.style.width = `${(starsDone / STAR_GOAL) * 100}%`;
        if (fbEl) fbEl.textContent = focusFeedback;
        renderFocusArena();
        scheduleDistraction();
      });
    }
  }

  function render() {
    renderStepper();

    if (step === 'intro') {
      stageEl.innerHTML = `
        <div class="bf-card">
          <h2 class="bf-title">🧠 多巴胺 vs 腦內啡<br/>為什麼要培養專注度？</h2>
          <p class="bf-sub">不用死背名詞！用滑鼠親手按 1 分鐘，<br/>立刻感受「快爽」跟「真滿足」的差別！</p>
          <div class="bf-hero-duo">
            <div class="bf-duo-box bf-duo-dopa">
              <div style="font-size:44px;line-height:1;">⚡</div>
              <div style="font-size:18px;font-weight:900;color:#C94A2F;">多巴胺</div>
              <div style="font-size:13.5px;font-weight:700;color:#7A3A2C;">秒爽、刺激、想一直再滑一下</div>
            </div>
            <div class="bf-duo-box bf-duo-endo">
              <div style="font-size:44px;line-height:1;">🌈</div>
              <div style="font-size:18px;font-weight:900;color:#1F7A5B;">腦內啡</div>
              <div style="font-size:13.5px;font-weight:700;color:#245E4A;">先小累、完成後又久又踏實</div>
            </div>
          </div>
          <div class="bf-btn-row" style="margin-top:4px;">
            <button id="bf-start" type="button" class="bf-btn bf-btn-coral" style="font-size:19px;padding:15px 30px;">▶ 開始大腦實驗！</button>
            <button id="bf-jump-cmp" type="button" class="bf-btn bf-btn-cream">⚖️ 直接看翻牌比較表</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#bf-start').addEventListener('click', () => {
        ctx.sound.click();
        score = 0;
        go('dopamine');
      });
      stageEl.querySelector('#bf-jump-cmp').addEventListener('click', () => {
        ctx.sound.click();
        go('compare');
      });
      return;
    }

    if (step === 'dopamine') {
      const canAdvance = dopaClicks >= 5;
      stageEl.innerHTML = `
        <div class="bf-card">
          <h2 class="bf-title">⚡ 關卡 1：快感陷阱實驗</h2>
          <p class="bf-sub">先狂點下面這顆「滑短影音」，看看你的爽感跟專注力發生什麼事！</p>
          <div class="bf-meters">
            <div class="bf-meter-box">
              <div class="bf-meter-top">
                <span style="color:#C94A2F;">⚡ 當下爽感（多巴胺）</span>
                <span id="bf-dopa-val">${Math.round(dopaLevel)}%</span>
              </div>
              <div class="bf-bar-bg">
                <div id="bf-dopa-fill" class="bf-bar-fill" style="width:${Math.round(dopaLevel)}%;background:linear-gradient(90deg,#FFB399,#F0583F);"></div>
              </div>
            </div>
            <div class="bf-meter-box">
              <div class="bf-meter-top">
                <span style="color:#1F7A5B;">🔋 專注力電量</span>
                <span id="bf-bat-val">${Math.round(focusBattery)}%</span>
              </div>
              <div class="bf-bar-bg">
                <div id="bf-bat-fill" class="bf-bar-fill" style="width:${Math.round(focusBattery)}%;background:linear-gradient(90deg,#4FD1A5,#2BA57D);"></div>
              </div>
            </div>
          </div>

          <button id="bf-swipe" type="button" class="bf-swipe-btn">
            📱 再滑一下短影音！（已滑 ${dopaClicks} 次）
          </button>
          <div id="bf-ping" class="bf-ping">${dopaPingText}</div>

          <div class="bf-chart-box">
            <div style="font-size:12.5px;font-weight:800;color:#6E6257;margin-bottom:4px;">📈 多巴胺即時曲線（注意它有多快掉下來！）</div>
            <div id="bf-dopa-chart">${buildDopaCurveSVG()}</div>
          </div>

          ${dopaClicks >= 5 ? `
            <div style="background:#FFF6D6;border:2px solid #F2C55C;border-radius:14px;padding:10px 14px;font-size:14px;font-weight:800;color:#7A4B00;text-align:center;">
              💡 發現了嗎？越後面加的爽感越少（耐受度變高），但專注力已經掉光光了！
            </div>
          ` : ''}

          <div class="bf-btn-row">
            <button id="bf-to-focus" type="button" class="bf-btn ${canAdvance ? 'bf-btn-mint' : 'bf-btn-cream'}">
              ${canAdvance ? '🧠 換成「專心模式」試試！→' : `再滑 ${Math.max(1, 5 - dopaClicks)} 次看看變化（或直接下一步 →）`}
            </button>
          </div>
        </div>
      `;

      stageEl.querySelector('#bf-swipe').addEventListener('click', () => {
        dopaClicks += 1;
        const gains = [30, 22, 15, 9, 6, 4, 3];
        const gain = gains[Math.min(dopaClicks - 1, gains.length - 1)];
        dopaLevel = Math.min(100, Math.max(dopaLevel, 18) + gain * 1.45);
        dopaPeak = Math.max(dopaPeak, dopaLevel);
        focusBattery = Math.max(8, focusBattery - (dopaClicks <= 5 ? 16 : 8));
        dopaHistory.push(dopaLevel);
        dopaPingText = `🔔 ${PINGS[(dopaClicks - 1) % PINGS.length]}（這次只爽 +${gain}…）`;
        ctx.sound.pop();
        ctx.scorePop?.(`多巴胺 +${gain}`, {
          sub: dopaClicks >= 4 ? '越按越無感，快退掉了…' : '好爽！可是馬上又要掉囉',
          theme: dopaClicks >= 4 ? 'coral' : 'gold',
          duration: 950
        });
        render();
      });

      stageEl.querySelector('#bf-to-focus').addEventListener('click', () => {
        ctx.sound.click();
        go('focus');
      });
      return;
    }

    if (step === 'focus') {
      if (focusCompleted) {
        stageEl.innerHTML = `
          <div class="bf-card">
            <h2 class="bf-title">🎉 腦內啡爆發！你跨過門檻了！</h2>
            <p class="bf-sub">完成時間 <b>${focusElapsed} 秒</b> · 被誘惑拐走 <b>${distractedCount} 次</b><br/>剛開始有點累，但完成後是不是踏實很多？</p>
            <div class="bf-chart-box">
              ${buildComparisonSVG()}
            </div>
            <div class="bf-hero-duo">
              <div class="bf-duo-box bf-duo-dopa">
                <div style="font-size:14px;font-weight:900;color:#C94A2F;">剛剛滑短影音</div>
                <div style="font-size:20px;font-weight:900;color:#B83A25;">爽 1 秒就空虛</div>
              </div>
              <div class="bf-duo-box bf-duo-endo">
                <div style="font-size:14px;font-weight:900;color:#1F7A5B;">現在專心完成</div>
                <div style="font-size:20px;font-weight:900;color:#1A6E53;">踏實滿足撐超久</div>
              </div>
            </div>
            <div class="bf-btn-row">
              <button id="bf-to-cmp" type="button" class="bf-btn bf-btn-coral">⚖️ 看「多巴胺 vs 腦內啡」翻牌整理 →</button>
            </div>
          </div>
        `;
        stageEl.querySelector('#bf-to-cmp').addEventListener('click', () => {
          ctx.sound.click();
          go('compare');
        });
        return;
      }

      stageEl.innerHTML = `
        <div class="bf-card">
          <h2 class="bf-title">🎯 關卡 2：專注力挑戰</h2>
          <p class="bf-sub"><b>只點黃色星星 ⭐</b>（點滿 ${STAR_GOAL} 顆），千萬別被紅色的誘惑泡泡拐走！</p>
          <div class="bf-meter-box">
            <div class="bf-meter-top">
              <span style="color:#1F7A5B;">⭐ 專注進度</span>
              <span id="bf-focus-prog">${starsDone} / ${STAR_GOAL}</span>
            </div>
            <div class="bf-bar-bg">
              <div id="bf-focus-fill" class="bf-bar-fill" style="width:${(starsDone / STAR_GOAL) * 100}%;background:linear-gradient(90deg,#4FD1A5,#2BA57D);"></div>
            </div>
          </div>
          <div id="bf-arena" class="bf-arena"></div>
          <div id="bf-focus-fb" style="min-height:24px;text-align:center;font-size:14px;font-weight:800;color:#2C6E58;">
            ${focusFeedback || `「${INNER_VOICES[0]}」`}
          </div>
        </div>
      `;
      renderFocusArena();
      return;
    }

    if (step === 'compare') {
      const totalCards = COMPARE_ROWS.length * 2;
      stageEl.innerHTML = `
        <div class="bf-card">
          <h2 class="bf-title">⚖️ 關卡 3：秒懂比較實驗室</h2>
          <p class="bf-sub">點一下卡片就可以翻開答案！（已翻開 ${flipped.size} / ${totalCards} 張）</p>
          <div class="bf-compare-grid">
            <div class="bf-ch-head" style="background:#F3ECE0;color:#5A4E42;">項目</div>
            <div class="bf-ch-head" style="background:#FFE5DA;color:#B83E26;">⚡ 多巴胺（快爽）</div>
            <div class="bf-ch-head" style="background:#D8F5EA;color:#1A6E53;">🌈 腦內啡（慢爽）</div>
            ${COMPARE_ROWS.map((row, idx) => {
              const dk = `d-${idx}`;
              const ek = `e-${idx}`;
              const dOpen = flipped.has(dk);
              const eOpen = flipped.has(ek);
              return `
                <div class="bf-topic-cell"><span>${row.emoji}</span><span>${row.topic}</span></div>
                <button type="button" class="bf-flip-cell bf-flip-dopa ${dOpen ? 'is-open' : 'is-hidden'}" data-flip="${dk}">
                  ${dOpen ? row.dopa : '？點我揭曉'}
                </button>
                <button type="button" class="bf-flip-cell bf-flip-endo ${eOpen ? 'is-open' : 'is-hidden'}" data-flip="${ek}">
                  ${eOpen ? row.endo : '？點我揭曉'}
                </button>
              `;
            }).join('')}
          </div>
          <div class="bf-btn-row">
            <button id="bf-open-all" type="button" class="bf-btn bf-btn-cream">✨ 全部翻開</button>
            <button id="bf-close-all" type="button" class="bf-btn bf-btn-cream">🔄 全部蓋上</button>
            <button id="bf-to-quiz" type="button" class="bf-btn bf-btn-coral">📝 挑戰 3 題小測驗 →</button>
          </div>
        </div>
      `;
      stageEl.querySelectorAll('[data-flip]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.dataset.flip;
          if (flipped.has(k)) flipped.delete(k);
          else flipped.add(k);
          ctx.sound.pop();
          render();
        });
      });
      stageEl.querySelector('#bf-open-all').addEventListener('click', () => {
        COMPARE_ROWS.forEach((_, idx) => {
          flipped.add(`d-${idx}`);
          flipped.add(`e-${idx}`);
        });
        ctx.sound.click();
        render();
      });
      stageEl.querySelector('#bf-close-all').addEventListener('click', () => {
        flipped.clear();
        ctx.sound.click();
        render();
      });
      stageEl.querySelector('#bf-to-quiz').addEventListener('click', () => {
        ctx.sound.click();
        go('quiz');
      });
      return;
    }

    if (step === 'quiz') {
      const q = QUIZ_ITEMS[quizIdx];
      stageEl.innerHTML = `
        <div class="bf-card">
          <div style="text-align:center;font-size:13.5px;font-weight:900;color:#2BA57D;">
            📝 關卡 4：日常專注小測驗（第 ${quizIdx + 1} / ${QUIZ_ITEMS.length} 題）
          </div>
          <h2 class="bf-title" style="font-size:clamp(19px,2.7vw,24px);">${q.q}</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${q.opts.map((o, i) => {
              let cls = '';
              if (quizPicked !== null) {
                if (i === quizPicked) cls = o.ok ? 'is-ok' : 'is-bad';
                else if (o.ok) cls = 'is-ok';
              }
              return `<button type="button" class="bf-quiz-opt ${cls}" data-qopt="${i}" ${quizPicked !== null ? 'disabled' : ''}>${o.label}</button>`;
            }).join('')}
          </div>
          ${quizPicked !== null ? `
            <div style="padding:12px 14px;border-radius:16px;background:${q.opts[quizPicked].ok ? '#E4F8EF' : '#FFF4EC'};border:2px solid ${q.opts[quizPicked].ok ? '#5BC59D' : '#F2997E'};font-size:14.5px;font-weight:800;color:#3A322C;text-align:center;">
              ${q.opts[quizPicked].ok ? '✅ 答對囉！' : '💡 小提醒：'} ${q.opts[quizPicked].msg}
            </div>
            <div class="bf-btn-row">
              <button id="bf-q-next" type="button" class="bf-btn bf-btn-coral">
                ${quizIdx + 1 < QUIZ_ITEMS.length ? '下一題 →' : '看我的實驗結果！👑'}
              </button>
            </div>
          ` : ''}
        </div>
      `;
      stageEl.querySelectorAll('[data-qopt]').forEach((b) => {
        b.addEventListener('click', () => {
          if (quizPicked !== null) return;
          const idx = Number(b.dataset.qopt);
          quizPicked = idx;
          const opt = q.opts[idx];
          quizScore += opt.pts;
          if (opt.ok) {
            ctx.sound.win();
            ctx.scorePop?.(`+${opt.pts} 分！✨`, { sub: '專注觀念超清楚！', theme: 'mint', duration: 1100 });
          } else {
            ctx.sound.click();
          }
          render();
        });
      });
      stageEl.querySelector('#bf-q-next')?.addEventListener('click', () => {
        ctx.sound.click();
        if (quizIdx + 1 < QUIZ_ITEMS.length) {
          quizIdx += 1;
          quizPicked = null;
          render();
        } else {
          const totalScore = Math.max(quizScore, score + quizScore);
          score = totalScore;
          const bestPrev = ctx.getBest(0) || 0;
          if (totalScore > bestPrev) ctx.setBest(totalScore);
          ctx.sound.firework();
          ctx.showExitHint?.('▲ 實驗完成！點這裡回大廳');
          step = 'result';
          render();
        }
      });
      return;
    }

    if (step === 'result') {
      const badge = score >= 260 ? '🏆 專注力大師' : score >= 170 ? '🌟 腦內啡玩家' : '🌱 專注力萌新';
      stageEl.innerHTML = `
        <div class="bf-card">
          <div style="text-align:center;font-size:48px;line-height:1;">🎆</div>
          <h2 class="bf-title">${badge}</h2>
          <p class="bf-sub">本次專注實驗總分：<b style="font-size:24px;color:#E85A42;">${score} 分</b></p>
          <div class="bf-chart-box">
            ${buildComparisonSVG()}
          </div>
          <div style="font-size:15px;font-weight:900;color:#1F7A5B;text-align:center;">
            🌱 培養專注度的 3 個超簡單小步
          </div>
          <div class="bf-tips-grid">
            <div class="bf-tip-card">
              <div style="font-size:24px;margin-bottom:4px;">⏱️</div>
              <b>先啟動 5 分鐘</b><br/>不用一次讀 1 小時，先撐過開頭門檻就好！
            </div>
            <div class="bf-tip-card">
              <div style="font-size:24px;margin-bottom:4px;">📵</div>
              <b>手機放遠一點</b><br/>眼不見為淨，減少通知偷走專注電量！
            </div>
            <div class="bf-tip-card">
              <div style="font-size:24px;margin-bottom:4px;">🍨</div>
              <b>順序反過來</b><br/>先專心拿腦內啡，再把滑手機當獎勵！
            </div>
          </div>
          <div class="bf-btn-row" style="margin-top:4px;">
            <button id="bf-again" type="button" class="bf-btn bf-btn-coral">↻ 再玩一次</button>
            <button id="bf-review" type="button" class="bf-btn bf-btn-cream">⚖️ 重看比較表</button>
            <button id="bf-exit" type="button" class="bf-btn bf-btn-cream" style="border-color:#FF8A6B;color:#C94A2F;">🏠 回大廳選別款</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#bf-again').addEventListener('click', () => {
        ctx.sound.click();
        score = 0;
        flipped.clear();
        go('intro');
      });
      stageEl.querySelector('#bf-review').addEventListener('click', () => {
        ctx.sound.click();
        go('compare');
      });
      stageEl.querySelector('#bf-exit').addEventListener('click', () => {
        ctx.sound.click();
        ctx.exitToLobby?.();
      });
    }
  }

  render();

  return () => {
    destroyed = true;
    clearAllTimers();
    ctx.clearExitHint?.();
  };
}
