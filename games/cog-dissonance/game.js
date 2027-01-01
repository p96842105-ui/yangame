// 大腦護航法庭：認知失調大對決（學生階段＋未來職場新鮮人）
// 100% 滑鼠／觸控點擊，輕量 SVG + CSS transform 動畫（零 backdrop-filter，老舊電腦超順暢！）

const CASES = [
  {
    id: 'no-study',
    tab: '案件 A｜不讀書沒關係',
    emoji: '📚',
    clashLeft: '現實事實：不讀書會讓未來的選擇變少',
    clashRight: '心裡想做的：我今天好累，不想讀只想玩！',
    excuses: [
      { line: '「還是有很多人沒讀書也過得很好啊！」', comfort: 78, reality: 42, note: '大腦抓了 1% 的成功特例，假裝自己也能靠運氣過關。' },
      { line: '「學校教的那些東西，出社會又不一定會用到！」', comfort: 90, reality: 24, note: '其實考驗的不只是內容，而是你能不能「坐下來學完一件事」。' },
      { line: '「我只是還沒認真，如果我認真起來一定超強！」', comfort: 98, reality: 10, note: '經典防禦！只要「一直不認真」，就永遠不用面對自己可能會輸。' }
    ],
    truth: '真的有人沒讀書也過得很好，但那通常是「少數特例＋超強其他天賦＋運氣」。對大多數人來說，不讀書不會讓你立刻完蛋，但會讓你能選的工作跟生活選項「默默越關越窄」。',
    action: '不用突然變學霸！今天先讀懂 1 個觀念或 10 分鐘，你的選擇就多開了一扇小門。'
  },
  {
    id: 'no-skills',
    tab: '案件 B｜不會也沒關係',
    emoji: '💻',
    clashLeft: '現實事實：英文、電腦、溝通能力越早練越吃香',
    clashRight: '心裡想做的：好麻煩喔，學不會乾脆不要學！',
    excuses: [
      { line: '「現在 AI 那麼強，不會英文跟電腦也沒差啦！」', comfort: 76, reality: 40, note: '問題是：會用工具的人＋有基礎的人，永遠比完全不會的人賺得更多！' },
      { line: '「大家都一樣混啊，應該不用那麼拚吧？」', comfort: 88, reality: 22, note: '跟旁邊一樣混很安心，但畢業面試那天大家要跟全市場競爭。' },
      { line: '「我就是沒天份，生來不適合學這個！」', comfort: 97, reality: 9, note: '把「還沒練習」說成「沒天份」，是最舒服也最虧的放棄藉口。' }
    ],
    truth: '「不會這些東西」今天確實不會扣你分，所以大腦最愛騙自己說沒關係；但未來找工作、談薪水、想換跑道時，別人會而你不會，那個差距就會瞬間變成壓力。',
    action: '挑一個最常遇到的實用技能（英文單字、簡報、整理資料），每週練一點點就會拉開差距。'
  },
  {
    id: 'later',
    tab: '案件 C｜以後再說就好',
    emoji: '⏰',
    clashLeft: '現實事實：現在開始準備最輕鬆、容錯率最高',
    clashRight: '心裡想做的：明天再說啦，今天先滑個手機！',
    excuses: [
      { line: '「離考試／畢業還很久，現在緊張太早了吧！」', comfort: 74, reality: 44, note: '把壓力往後推 1 個月，心情立刻變輕鬆（但東西完全沒變少）。' },
      { line: '「我壓力越大效率越高，最後一天再衝就好！」', comfort: 86, reality: 20, note: '其實最後一天做的常常只是「來得及交」，不是「做得好」。' },
      { line: '「等我心情好一點、環境完美一點再開始！」', comfort: 96, reality: 8, note: '完美心情幾乎不會自己來，這句話常常一等就等掉一整年。' }
    ],
    truth: '大腦天生討厭不舒服，所以超愛把難事丟給「未來的自己」。可是未來的你並不會突然多出 48 小時，只會更慌張、選擇更少。',
    action: '打破拖延最快的方法：不管心情好不好，先做「5 分鐘」最簡單的那一小塊就好！'
  }
];

const QUIZ_ITEMS = [
  {
    who: '學生階段 · 考完試',
    excuse: '「我考不好不是因為沒讀，是因為這次題目出太爛／老師沒教好！」',
    q: '聽到腦袋這樣講，這比較像什麼現象？',
    opts: [
      { label: '🪞 認知失調：大腦為了不想承認自己沒準備，正在把錯推給別人', ok: true, pts: 30, msg: '超準！承認「是我準備不夠」太刺痛了，所以大腦反射性先幫自己找台階下。' },
      { label: '✨ 代表我其實超聰明，只是運氣不好', ok: false, pts: 8, msg: '小心喔～這句本身就是大腦在給自己戴粉紅濾鏡啦！' },
      { label: '📢 只要大家考一樣爛就完全沒問題', ok: false, pts: 8, msg: '大家都沒學會，不代表這件事對你未來沒有幫助喔。' }
    ]
  },
  {
    who: '學生階段 · 聊到未來',
    excuse: '「你看網路上那個沒畢業的大神，還不是年薪破千萬！所以不讀書也沒關係！」',
    q: '這句話裡的「認知失調盲點」是什麼？',
    opts: [
      { label: '🎯 沒錯，我只要也照做一定會成功', ok: false, pts: 6, msg: '我們只看得到那 1 個成功的網紅，卻沒看到背後 99 個沒被拍到的人！' },
      { label: '🔍 只挑自己想相信的少數特例，忽略了大多數人的現實機率', ok: true, pts: 30, msg: '滿分！心理學叫「確認偏誤＋認知失調」，專挑順耳的例子安慰自己。' },
      { label: '🤷 反正未來的事情本來就沒辦法準備', ok: false, pts: 10, msg: '運氣不能控制，但「實力跟選擇權」完全可以靠平常準備累積喔！' }
    ]
  },
  {
    who: '職場新鮮人 · 面試被拒',
    excuse: '「反正這間公司也不怎麼樣，我根本沒很想去啦！」（酸葡萄心理）',
    q: '怎麼回應這個念頭，對未來的自己最有幫助？',
    opts: [
      { label: '😤 繼續罵公司爛，讓自己馬上開心一點', ok: false, pts: 8, msg: '罵完當下很爽，但下一場面試可能會犯完全一樣的錯！' },
      { label: '💔 覺得自己超沒用，乾脆別再投履歷了', ok: false, pts: 8, msg: '不用自我否定～一次沒上只代表某個地方還能再調整。' },
      { label: '📝 先接受有點失落，再記下 1 個下次可以改進的地方', ok: true, pts: 30, msg: '超成熟！不硬騙自己「沒關係」，也不擊垮自己，你就會越面越強！' }
    ]
  },
  {
    who: '學生＋新鮮人 · 買課／立目標',
    excuse: '「我今天買了 3 本書跟線上課，感覺自己已經變強了！」（結果放著沒打開）',
    q: '為什麼大腦會出現這種「買了＝學會了」的錯覺？',
    opts: [
      { label: '🛍️ 因為大腦用「我有買／我有計畫」的安心感，暫時蓋掉沒行動的罪惡感', ok: true, pts: 30, msg: '一語道破！付錢跟排計畫會讓人先感覺很努力，但真正成長要靠「實際動手」。' },
      { label: '📚 因為書放著就會自然吸收知識', ok: false, pts: 5, msg: '要是有這種魔法大家早就睡著變博士啦～' },
      { label: '💸 代表應該要再多買 5 本來逼自己', ok: false, pts: 8, msg: '買越多反而壓力越大，先打開原本那 1 本看 5 頁最實際！' }
    ]
  },
  {
    who: '職場新鮮人 · 面對缺點',
    excuse: '「我這個人就是怕麻煩、沒耐心，改不了啦，本來就這樣！」',
    q: '如果發現自己開始「努力相信我改不了」，最聰明的一步是什麼？',
    opts: [
      { label: '🔒 就這樣接受一輩子，遇到麻煩都繞道', ok: false, pts: 6, msg: '把標籤貼死在自己身上，就等於自己關掉了變強的機會！' },
      { label: '🔑 把「我改不了」改成「我現在還沒練熟」，從最小一步開始試', ok: true, pts: 30, msg: '漂亮破解！當你不再騙自己「沒辦法」，大腦就會開始幫你找方法！' },
      { label: '⚡ 訂一個超高標準，逼自己明天就變完美', ok: false, pts: 12, msg: '標準一下拉太高很容易失敗，又會回去說「看吧我果然改不了」。' }
    ]
  }
];

function renderBrainSVG(comfort, reality, shattered) {
  const crackOpacity = shattered ? 1 : comfort > 80 ? 0.8 : comfort > 65 ? 0.45 : 0.12;
  const glassScale = shattered ? 0 : 0.85 + (comfort - 50) / 140;
  return `
    <svg viewBox="0 0 420 190" class="cd-svg" role="img" aria-label="大腦濾鏡動畫">
      <rect x="0" y="0" width="420" height="190" rx="18" fill="${shattered ? '#EBFBF3' : '#FFF4EE'}" />
      <rect x="0" y="152" width="420" height="38" fill="${shattered ? '#CCF0DF' : '#FFE0D4'}" />

      <!-- 左：現實壓力球 -->
      <g>
        <circle cx="84" cy="96" r="34" fill="#FFFFFF" stroke="#6E8278" stroke-width="3" />
        <text x="84" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#3E4C44">現實</text>
        <text x="84" y="110" text-anchor="middle" font-size="12" font-weight="700" fill="#5E7066">準備 ${reality}%</text>
      </g>

      <!-- 中間碰撞／裂縫閃電 -->
      <g opacity="${shattered ? '0.2' : '1'}">
        <path d="M 134 78 L 154 92 L 140 100 L 160 116" fill="none" stroke="#EE5A40" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${crackOpacity}" />
        <text x="148" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#C93A22" opacity="${crackOpacity}">失調裂縫!</text>
      </g>

      <!-- 右：可愛大腦角色 -->
      <g class="${shattered ? 'cd-anim-calm' : 'cd-anim-float'}">
        <ellipse cx="268" cy="100" rx="54" ry="44" fill="${shattered ? '#B9F0DA' : '#FFB8C6'}" stroke="${shattered ? '#1F7A5B' : '#B84B66'}" stroke-width="3.5" />
        ${shattered ? `
          <circle cx="250" cy="96" r="4.5" fill="#1F5943" />
          <circle cx="286" cy="96" r="4.5" fill="#1F5943" />
          <path d="M 254 114 Q 268 126 282 114" fill="none" stroke="#1F7A5B" stroke-width="3.5" stroke-linecap="round" />
          <text x="342" y="68" font-size="24">🪞</text>
          <text x="358" y="112" font-size="20">✨</text>
        ` : `
          <!-- 粉紅愛心濾鏡墨鏡 -->
          <g transform="translate(268,96) scale(${glassScale.toFixed(2)}) translate(-268,-96)">
            <rect x="228" y="82" width="34" height="24" rx="11" fill="#FF5E8A" stroke="#8F2243" stroke-width="3" />
            <rect x="274" y="82" width="34" height="24" rx="11" fill="#FF5E8A" stroke="#8F2243" stroke-width="3" />
            <line x1="262" y1="92" x2="274" y2="92" stroke="#8F2243" stroke-width="3" />
            <line x1="236" y1="88" x2="246" y2="88" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />
            <line x1="282" y1="88" x2="292" y2="88" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />
          </g>
          <path d="M 256 120 Q 268 128 280 120" fill="none" stroke="#8F2243" stroke-width="3" stroke-linecap="round" />
        `}
      </g>

      <!-- 上方文字標籤 -->
      <text x="268" y="34" text-anchor="middle" font-size="14" font-weight="700" fill="${shattered ? '#175C44' : '#B83E26'}">
        ${shattered ? '✨ 拿下濾鏡，看清真實狀況！' : '😎 戴上「我沒關係」濾鏡中…'}
      </text>
      ${shattered ? `<text x="210" y="176" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1F7A5B">「面對現實有點刺痛，但現在開始就來得及！」</text>`
        : `<text x="210" y="176" text-anchor="middle" font-size="12.5" font-weight="700" fill="#A63A24">越努力騙自己，濾鏡就越厚、裂縫也越大…</text>`}
    </svg>
  `;
}

export function mount(container, ctx) {
  let step = 'intro'; // 'intro' | 'sim' | 'quiz' | 'result'
  let caseIdx = 0;
  let excuseLevel = 0; // 0 = initial, 1..3 = excuses piled up
  let shattered = false;

  let quizIdx = 0;
  let quizPicked = null;
  let score = 0;

  container.innerHTML = `
    <div id="cd-root">
      <style>
        #cd-root {
          position: relative;
          width: 100%;
          height: 100%;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          background: linear-gradient(180deg, #FFF7F4 0%, #EEF9F3 100%);
          padding: max(68px, calc(env(safe-area-inset-top) + 60px)) 16px 36px;
          box-sizing: border-box;
          font-family: var(--font-body);
          color: #3A322C;
        }
        #cd-root * { box-sizing: border-box; }
        .cd-wrap {
          max-width: 820px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cd-stepper {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
        }
        .cd-step-pill {
          border: 2px solid #E5D9C5;
          background: #FFFFFF;
          color: #7A6B5C;
          border-radius: 999px;
          padding: 5px 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }
        .cd-step-pill.is-active {
          background: #FF6E8F;
          border-color: #D9486B;
          color: #fff;
          box-shadow: 0 3px 0 #B33452;
        }
        .cd-step-pill.is-done {
          background: #E4F8EF;
          border-color: #65C9A3;
          color: #1F7A5B;
        }
        .cd-card {
          background: #FFFFFF;
          border: 3px solid #EADCC8;
          border-radius: 26px;
          padding: 20px;
          box-shadow: 0 8px 20px rgba(96, 72, 48, 0.08);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cd-title {
          margin: 0;
          text-align: center;
          font-family: var(--font-display);
          font-size: clamp(22px, 3vw, 28px);
          color: #2E3A32;
          line-height: 1.25;
        }
        .cd-sub {
          margin: 0;
          text-align: center;
          font-size: 15px;
          color: #6E6257;
          line-height: 1.5;
          font-weight: 500;
        }
        .cd-clash-row {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 8px;
          align-items: center;
        }
        .cd-clash-box {
          padding: 12px;
          border-radius: 16px;
          font-size: 14px;
          font-weight: 700;
          text-align: center;
          line-height: 1.4;
        }
        .cd-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        .cd-tab {
          border: 2px solid #E5D9C5;
          background: #FCF9F4;
          color: #6E6257;
          border-radius: 14px;
          padding: 8px 6px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          line-height: 1.3;
        }
        .cd-tab.is-active {
          background: #FFE5EC;
          border-color: #E85A7F;
          color: #A62B4E;
        }
        .cd-svg {
          width: 100%;
          max-width: 520px;
          height: auto;
          display: block;
          margin: 0 auto;
          border: 2.5px solid #E5D9C5;
          border-radius: 20px;
        }
        .cd-meters {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .cd-meter {
          background: #FCF9F4;
          border: 2px solid #E8DCC9;
          border-radius: 14px;
          padding: 9px 12px;
        }
        .cd-meter-top {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 5px;
        }
        .cd-bar-bg {
          width: 100%;
          height: 14px;
          background: #EFE7DA;
          border-radius: 999px;
          overflow: hidden;
        }
        .cd-bar-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.22s ease;
        }
        .cd-excuse-bubble {
          background: #FFF1F5;
          border: 2.5px solid #F28DAA;
          border-radius: 18px;
          padding: 12px 16px;
          text-align: center;
        }
        .cd-truth-box {
          background: #EAFBF3;
          border: 2.5px solid #5BC59D;
          border-radius: 18px;
          padding: 13px 16px;
          font-size: 14.5px;
          font-weight: 700;
          color: #1A4E3C;
          line-height: 1.5;
        }
        .cd-btn-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: center;
        }
        .cd-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 22px;
          font-family: var(--font-body);
          font-size: 15.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .cd-btn:active { transform: scale(0.96); }
        .cd-btn-pink {
          background: linear-gradient(180deg, #FF85A2, #E84C72);
          color: #fff;
          box-shadow: 0 4px 0 #B33051;
        }
        .cd-btn-mint {
          background: linear-gradient(180deg, #4FD1A5, #2BA57D);
          color: #fff;
          box-shadow: 0 4px 0 #1F7A5B;
        }
        .cd-btn-cream {
          background: #FFF8EC;
          border: 2.5px solid #E2D1B8;
          color: #5C4E41;
          box-shadow: 0 3px 0 #DECBB2;
        }
        .cd-quiz-opt {
          width: 100%;
          text-align: left;
          padding: 13px 16px;
          border-radius: 16px;
          border: 2.5px solid #E2D5C2;
          background: #FFFBF4;
          color: #3A322C;
          font-family: var(--font-body);
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          line-height: 1.4;
        }
        .cd-quiz-opt.is-ok { background: #E4F8EF; border-color: #2BA57D; color: #175C44; }
        .cd-quiz-opt.is-bad { background: #FFF0EC; border-color: #E85A42; color: #9A2F1C; }
        .cd-duo {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .cd-list {
          margin: 4px 0 0;
          padding-left: 0;
          list-style: none;
          font-size: 13.5px;
          line-height: 1.65;
          font-weight: 700;
        }
        .cd-anim-float { animation: cdFloat 1.6s ease-in-out infinite alternate; }
        @keyframes cdFloat {
          from { transform: translateY(0); }
          to { transform: translateY(-6px); }
        }
        .cd-anim-calm { animation: cdCalm 1.4s ease-in-out infinite alternate; }
        @keyframes cdCalm {
          from { transform: scale(1); }
          to { transform: scale(1.03); }
        }
        @media (max-width: 640px) {
          #cd-root { padding: max(62px, calc(env(safe-area-inset-top) + 54px)) 10px 28px; }
          .cd-card { padding: 16px 14px; border-radius: 22px; }
          .cd-clash-row, .cd-tabs, .cd-meters, .cd-duo { grid-template-columns: 1fr; }
        }
      </style>
      <div class="cd-wrap">
        <div id="cd-stepper" class="cd-stepper"></div>
        <div id="cd-stage"></div>
      </div>
    </div>
  `;

  const stepperEl = container.querySelector('#cd-stepper');
  const stageEl = container.querySelector('#cd-stage');

  function go(nextStep) {
    ctx.clearExitHint?.();
    step = nextStep;
    if (step === 'quiz') {
      quizIdx = 0;
      quizPicked = null;
      score = 0;
    }
    render();
  }

  function renderStepper() {
    const items = [
      { id: 'intro', label: '開場認識' },
      { id: 'sim', label: '1. 大腦找藉口' },
      { id: 'quiz', label: '2. 抓出藉口對決' }
    ];
    const order = items.map((i) => i.id);
    const curIdx = step === 'result' ? order.length : order.indexOf(step);
    stepperEl.innerHTML = items.map((it, idx) => `
      <button type="button" class="cd-step-pill ${step === it.id ? 'is-active' : idx < curIdx ? 'is-done' : ''}" data-step="${it.id}">
        ${it.label}
      </button>
    `).join('');
    stepperEl.querySelectorAll('[data-step]').forEach((b) => {
      b.addEventListener('click', () => { ctx.sound.click(); go(b.dataset.step); });
    });
  }

  function render() {
    renderStepper();

    if (step === 'intro') {
      stageEl.innerHTML = `
        <div class="cd-card">
          <h2 class="cd-title">😎 大腦護航法庭：認知失調大對決</h2>
          <p class="cd-sub">你有沒有聽過——<b>「不讀書沒關係」「還是有很多人這樣也過得很好」</b>？<br/>其實這就是大腦超愛演的心理劇：<b>認知失調</b>！</p>
          <div class="cd-clash-row">
            <div class="cd-clash-box" style="background:#EEFBF4;border:2.5px solid #6ED4B4;color:#175C44;">
              🧱 現實事實<br/>「不學這些東西，未來選擇會變少」
            </div>
            <div style="font-size:26px;text-align:center;">⚡️</div>
            <div class="cd-clash-box" style="background:#FFF1F5;border:2.5px solid #F28DAA;color:#A62B4E;">
              😌 心裡想做的<br/>「好懶好累，我不想讀只想玩！」
            </div>
          </div>
          <div style="background:#FFF9ED;border:2px solid #F2D69A;border-radius:14px;padding:10px 14px;text-align:center;font-size:14.5px;font-weight:700;color:#5C4321;">
            兩邊撞在一起很不舒服 → 大腦就會<b>努力騙自己</b>，講出讓自己安心的藉口！
          </div>
          <div class="cd-btn-row" style="margin-top:4px;">
            <button id="cd-start" type="button" class="cd-btn cd-btn-pink" style="font-size:18px;padding:14px 28px;">▶ 開庭！看看大腦怎麼掰</button>
            <button id="cd-jump-q" type="button" class="cd-btn cd-btn-cream">⚖️ 直接抓藉口測驗</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#cd-start').addEventListener('click', () => { ctx.sound.click(); caseIdx = 0; excuseLevel = 0; shattered = false; go('sim'); });
      stageEl.querySelector('#cd-jump-q').addEventListener('click', () => { ctx.sound.click(); go('quiz'); });
      return;
    }

    if (step === 'sim') {
      const c = CASES[caseIdx];
      const ex = excuseLevel > 0 ? c.excuses[excuseLevel - 1] : null;
      const comfort = shattered ? 55 : ex ? ex.comfort : 50;
      const reality = shattered ? 82 : ex ? ex.reality : 55;
      stageEl.innerHTML = `
        <div class="cd-card">
          <div class="cd-tabs">
            ${CASES.map((it, i) => `
              <button type="button" class="cd-tab ${i === caseIdx ? 'is-active' : ''}" data-c="${i}">${it.tab}</button>
            `).join('')}
          </div>
          ${renderBrainSVG(comfort, reality, shattered)}
          <div class="cd-meters">
            <div class="cd-meter">
              <div class="cd-meter-top">
                <span style="color:#B83B60;">😌 暫時心理舒服度</span>
                <span>${comfort}%</span>
              </div>
              <div class="cd-bar-bg">
                <div class="cd-bar-fill" style="width:${comfort}%;background:linear-gradient(90deg,#FF99B6,#E84C72);"></div>
              </div>
            </div>
            <div class="cd-meter">
              <div class="cd-meter-top">
                <span style="color:#1F7A5B;">🧱 現實準備度（選擇權）</span>
                <span>${reality}%</span>
              </div>
              <div class="cd-bar-bg">
                <div class="cd-bar-fill" style="width:${reality}%;background:linear-gradient(90deg,#4FD1A5,#2BA57D);"></div>
              </div>
            </div>
          </div>

          ${shattered ? `
            <div class="cd-truth-box">
              <div>🪞 <b>敲破濾鏡後的真相：</b>${c.truth}</div>
              <div style="margin-top:6px;color:#175C44;">💡 <b>可以這樣做：</b>${c.action}</div>
            </div>
          ` : ex ? `
            <div class="cd-excuse-bubble">
              <div style="font-size:18px;font-weight:700;color:#A62B4E;">${ex.line}</div>
              <div style="margin-top:4px;font-size:13.5px;font-weight:700;color:#7A3A4A;">🔍 法官備註：${ex.note}</div>
            </div>
          ` : `
            <div style="text-align:center;font-size:14.5px;font-weight:700;color:#5A4E42;background:#FCF9F4;border:2px dashed #DFD2BE;border-radius:14px;padding:10px 14px;">
              ${c.emoji} ${c.clashLeft}　vs　${c.clashRight}
            </div>
          `}

          <div class="cd-btn-row">
            ${!shattered && excuseLevel < c.excuses.length ? `
              <button id="cd-more-ex" type="button" class="cd-btn cd-btn-pink">🗣️ 再幫自己掰一個藉口（${excuseLevel}/3）</button>
            ` : ''}
            ${!shattered && excuseLevel > 0 ? `
              <button id="cd-shatter" type="button" class="cd-btn cd-btn-mint">💥 敲破濾鏡！看真相</button>
            ` : ''}
            ${shattered && caseIdx + 1 < CASES.length ? `
              <button id="cd-next-case" type="button" class="cd-btn cd-btn-pink">看下一個案件 →</button>
            ` : ''}
            ${shattered && caseIdx + 1 === CASES.length ? `
              <button id="cd-to-quiz" type="button" class="cd-btn cd-btn-pink">⚖️ 開始「抓出藉口」測驗！→</button>
            ` : ''}
            ${!shattered && excuseLevel === 0 ? `
              <button id="cd-skip-to-q" type="button" class="cd-btn cd-btn-cream">跳過直接測驗 →</button>
            ` : ''}
          </div>
        </div>
      `;

      stageEl.querySelectorAll('[data-c]').forEach((b) => {
        b.addEventListener('click', () => {
          ctx.sound.click();
          caseIdx = Number(b.dataset.c);
          excuseLevel = 0;
          shattered = false;
          render();
        });
      });
      stageEl.querySelector('#cd-more-ex')?.addEventListener('click', () => {
        excuseLevel += 1;
        ctx.sound.pop();
        ctx.scorePop?.(`舒服度飆升！😎`, { sub: `現實準備度下降了…`, theme: 'coral', duration: 950 });
        render();
      });
      stageEl.querySelector('#cd-shatter')?.addEventListener('click', () => {
        shattered = true;
        ctx.sound.win();
        ctx.scorePop?.(`濾鏡破裂！🪞`, { sub: `看清真相才是變強的開始`, theme: 'mint', duration: 1200 });
        render();
      });
      stageEl.querySelector('#cd-next-case')?.addEventListener('click', () => {
        ctx.sound.click();
        caseIdx += 1;
        excuseLevel = 0;
        shattered = false;
        render();
      });
      stageEl.querySelector('#cd-to-quiz')?.addEventListener('click', () => { ctx.sound.click(); go('quiz'); });
      stageEl.querySelector('#cd-skip-to-q')?.addEventListener('click', () => { ctx.sound.click(); go('quiz'); });
      return;
    }

    if (step === 'quiz') {
      const q = QUIZ_ITEMS[quizIdx];
      stageEl.innerHTML = `
        <div class="cd-card">
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
            <span style="padding:4px 12px;border-radius:999px;background:#F3ECE0;color:#5A4E42;font-size:12.5px;font-weight:700;">${q.who}</span>
            <span style="padding:4px 12px;border-radius:999px;background:#FFF6D6;color:#7A4B00;font-size:12.5px;font-weight:700;">第 ${quizIdx + 1} / ${QUIZ_ITEMS.length} 題</span>
          </div>
          <div class="cd-excuse-bubble">
            <div style="font-size:12.5px;font-weight:700;color:#B83B60;margin-bottom:3px;">🗣️ 大腦法庭辯護詞：</div>
            <div style="font-size:17.5px;font-weight:700;color:#7A1F38;line-height:1.4;">${q.excuse}</div>
          </div>
          <h2 class="cd-title" style="font-size:clamp(18px,2.5vw,22px);">${q.q}</h2>
          <div style="display:flex;flex-direction:column;gap:9px;">
            ${q.opts.map((o, i) => {
              let cls = '';
              if (quizPicked !== null) {
                if (i === quizPicked) cls = o.ok ? 'is-ok' : 'is-bad';
                else if (o.ok) cls = 'is-ok';
              }
              return `<button type="button" class="cd-quiz-opt ${cls}" data-qopt="${i}" ${quizPicked !== null ? 'disabled' : ''}>${o.label}</button>`;
            }).join('')}
          </div>
          ${quizPicked !== null ? `
            <div style="padding:12px 14px;border-radius:16px;background:${q.opts[quizPicked].ok ? '#E4F8EF' : '#FFF4EC'};border:2px solid ${q.opts[quizPicked].ok ? '#5BC59D' : '#F2997E'};font-size:14.5px;font-weight:700;color:#3A322C;text-align:center;">
              ${q.opts[quizPicked].ok ? '✅ 抓到了！' : '💡 小提醒：'} ${q.opts[quizPicked].msg}
            </div>
            <div class="cd-btn-row">
              <button id="cd-q-next" type="button" class="cd-btn cd-btn-pink">
                ${quizIdx + 1 < QUIZ_ITEMS.length ? '下一題 →' : '看我的清醒指數！👑'}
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
          score += opt.pts;
          if (opt.ok) {
            ctx.sound.win();
            ctx.scorePop?.(`+${opt.pts} 分！🪞`, { sub: '濾鏡騙不了你！', theme: 'mint', duration: 1050 });
          } else {
            ctx.sound.click();
          }
          render();
        });
      });
      stageEl.querySelector('#cd-q-next')?.addEventListener('click', () => {
        ctx.sound.click();
        if (quizIdx + 1 < QUIZ_ITEMS.length) {
          quizIdx += 1;
          quizPicked = null;
          render();
        } else {
          const bestPrev = ctx.getBest(0) || 0;
          if (score > bestPrev) ctx.setBest(score);
          ctx.sound.firework();
          ctx.showExitHint?.('▲ 結束了！點這裡回大廳');
          step = 'result';
          render();
        }
      });
      return;
    }

    if (step === 'result') {
      const badge = score >= 120 ? '🏆 清醒大腦法官' : score >= 80 ? '🌟 濾鏡小偵探' : '🫧 可愛腦補王';
      stageEl.innerHTML = `
        <div class="cd-card">
          <div style="text-align:center;font-size:44px;line-height:1;">🪞</div>
          <h2 class="cd-title">${badge}</h2>
          <p class="cd-sub">本次清醒指數：<b style="font-size:24px;color:#D9486B;">${score} 分</b>（滿分 150 分）</p>
          <div class="cd-duo">
            <div style="background:#FFF1F5;border:2.5px solid #F28DAA;border-radius:18px;padding:14px;">
              <div style="font-size:15px;font-weight:700;color:#A62B4E;">🫠 大腦最愛騙自己的 3 句話</div>
              <ul class="cd-list" style="color:#6A283A;">
                <li>1. 「不讀書／不會也沒關係啦」</li>
                <li>2. 「還有人更誇張也過得很好」</li>
                <li>3. 「等以後再認真就好」</li>
              </ul>
            </div>
            <div style="background:#EBFBF3;border:2.5px solid #6ED4B4;border-radius:18px;padding:14px;">
              <div style="font-size:15px;font-weight:700;color:#175C44;">🪞 破解認知失調的 3 招</div>
              <ul class="cd-list" style="color:#1E5442;">
                <li>1. 問自己：「這是事實，還是我怕累？」</li>
                <li>2. 別只拿 1% 的特例來安慰自己</li>
                <li>3. 不求一次滿分，先做最小的一步！</li>
              </ul>
            </div>
          </div>
          <div class="cd-btn-row" style="margin-top:4px;">
            <button id="cd-again" type="button" class="cd-btn cd-btn-pink">↻ 再玩一次</button>
            <button id="cd-cases" type="button" class="cd-btn cd-btn-cream">⚖️ 重看 3 大案件</button>
            <button id="cd-exit" type="button" class="cd-btn cd-btn-cream" style="border-color:#FF8A6B;color:#C94A2F;">🏠 回大廳選別款</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#cd-again').addEventListener('click', () => { ctx.sound.click(); caseIdx = 0; excuseLevel = 0; shattered = false; go('intro'); });
      stageEl.querySelector('#cd-cases').addEventListener('click', () => { ctx.sound.click(); caseIdx = 0; excuseLevel = 0; shattered = false; go('sim'); });
      stageEl.querySelector('#cd-exit').addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby?.(); });
    }
  }

  render();

  return () => {
    ctx.clearExitHint?.();
  };
}
