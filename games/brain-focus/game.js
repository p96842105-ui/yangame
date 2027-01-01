// 多巴胺 vs 腦內啡：大腦專注力小劇場（學生階段＋未來職場新鮮人）
// 輕量 SVG + CSS transform 動畫（老舊電腦也超順暢，零影片檔、100% 滑鼠／觸控點擊！）

const DOPA_SCENES = [
  {
    id: 'giveup',
    tag: '學生階段 · 寫考卷／背單字',
    title: '做什麼都容易放棄',
    caption: '才剛開始 2 分鐘覺得無聊，大腦就喊「好累！先滑一下手機」，書立刻被丟到旁邊…'
  },
  {
    id: 'runaway',
    tag: '學生階段 · 做報告／練球／難題',
    title: '遇到困難的事情就先跑',
    caption: '前面出現一座比較難的關卡，沒有想怎麼解決，第一反應就是轉身逃跑去找短影音與零食！'
  },
  {
    id: 'office_stuck',
    tag: '職場新鮮人 · 上班做專案',
    title: '進度永遠卡住、越來越焦躁',
    caption: '訊息通知一直跳，注意力切得碎碎的，重要專案永遠停在 10%，最後快截止才崩潰！'
  }
];

const ENDO_SCENES = [
  {
    id: 'faceit',
    tag: '學生階段 · 寫考卷／背單字',
    title: '遇到問題可以好好面對',
    caption: '一開始也會流汗覺得難，但深呼吸沒有逃跑，慢慢把題目看懂，解完超有成就感！'
  },
  {
    id: 'complex',
    tag: '學生＋新鮮人 · 報告／專案',
    title: '能夠做複雜的事情',
    caption: '把看起來超可怕的大任務，拆成「① 查資料 → ② 列大綱 → ③ 完成」，一步步拼出大作品！'
  },
  {
    id: 'office_win',
    tag: '職場新鮮人 · 練球／硬任務',
    title: '越做越穩、獲得踏實自信',
    caption: '跨過開頭那段小辛苦後，大腦會分泌持久的腦內啡，讓你心平氣和、主管也對你刮目相看！'
  }
];

const QUIZ_ITEMS = [
  // === 🚫 怎麼戒掉過量多巴胺（3 題） ===
  {
    group: '🚫 戒掉過量多巴胺',
    who: '學生階段 · 背單字／寫考卷',
    q: '剛翻開書第 3 分鐘覺得好無聊，手自動想伸去滑短影音，這時候怎麼辦最有用？',
    opts: [
      { label: '📵 先把手機丟出伸手摸不到的地方（放抽屜／客廳）', ok: true, pts: 30, msg: '太聰明了！把誘惑「增加一步阻力」，大腦就不會反射性去滑它！' },
      { label: '📱 邊滑 1 分鐘邊背應該可以吧', ok: false, pts: 8, msg: '多巴胺會讓 1 分鐘變成 40 分鐘，還會把記憶力切得零零碎碎！' },
      { label: '😮‍💨 今天狀態不好，乾脆明天再開始', ok: false, pts: 8, msg: '逃避一次會更習慣逃避，下次只會覺得更難開始！' }
    ]
  },
  {
    group: '🚫 戒掉過量多巴胺',
    who: '學生階段 · 睡前／放學',
    q: '本來只想放鬆看 10 分鐘影片，結果停不下來已經過了 2 小時…怎麼打破這個循環？',
    opts: [
      { label: '💪 逼自己明天完全不能碰任何娛樂', ok: false, pts: 12, msg: '壓太死很容易反彈暴滑～重要的是「提前設好停損點」喔！' },
      { label: '⏰ 開始看之前先設鬧鐘，一響就立刻站起來離開位置', ok: true, pts: 30, msg: '正解！用「身體離開螢幕」打斷多巴胺自動駕駛模式，超有效！' },
      { label: '🎬 覺得浪費時間很後悔，所以滑更多忘記它', ok: false, pts: 5, msg: '這就是多巴胺陷阱：越焦慮越想找快爽麻醉自己！' }
    ]
  },
  {
    group: '🚫 戒掉過量多巴胺',
    who: '職場新鮮人 · 上班做報告',
    q: '未來上班主管交代一個超難的簡報，你一打開空白頁面就想開購物網站或滑 IG…',
    opts: [
      { label: '🏃 跟主管說這太難了我不會，先推掉', ok: false, pts: 6, msg: '遇到困難就先跑，不只容易丟掉信任，自己也永遠學不會！' },
      { label: '🛒 先逛 15 分鐘等有靈感再做', ok: false, pts: 8, msg: '靈感不會在網購裡出現，只會讓你在下班前瘋狂崩潰！' },
      { label: '✍️ 關掉無關分頁，先逼自己打上「標題跟 3 行草稿」', ok: true, pts: 30, msg: '超棒！跨出最小的第一步，就不會被「空白頁恐懼」逼去逃避！' }
    ]
  },
  // === 🌱 怎麼培養腦內啡（3 題） ===
  {
    group: '🌱 培養腦內啡',
    who: '學生階段 · 練球／學技能',
    q: '練球投不進、寫程式或背單字一直卡關，覺得好挫敗想放棄，該怎麼調整？',
    opts: [
      { label: '🔄 把它想成「正常門檻」，休息喝口水再練 5 分鐘', ok: true, pts: 30, msg: '答對了！感覺「好難」正是腦內啡啟動前必經的小坡，撐過去就升級！' },
      { label: '😤 覺得自己沒天份，換一個更簡單的', ok: false, pts: 8, msg: '每次卡關就換跑道，永遠拿不到跨過難題後的踏實成就感！' },
      { label: '😡 硬熬到半夜不睡覺，越生氣越硬做', ok: false, pts: 12, msg: '累到失控反而效率差，短休息再專注才更能累積腦內啡！' }
    ]
  },
  {
    group: '🌱 培養腦內啡',
    who: '職場新鮮人 · 複雜專案',
    q: '以後進公司遇到「步驟超多、完全沒做過」的複雜任務，哪種做法最能完成？',
    opts: [
      { label: '🤯 整包盯著看，期待一口氣突然全部搞懂', ok: false, pts: 8, msg: '大腦看到太大一包會直接想逃跑，這就是為什麼要學會「拆解」！' },
      { label: '🧩 拆成 3～5 個小步驟，每完成一個就打勾 ✓', ok: true, pts: 30, msg: '滿分！每打一個勾都在給大腦正向回饋，越複雜的事也做得完！' },
      { label: '🤐 裝忙假裝在做，拖到開會前再說', ok: false, pts: 5, msg: '問題不會自己消失，越拖壓力越大只會更想滑手機逃避！' }
    ]
  },
  {
    group: '🌱 培養腦內啡',
    who: '學生＋新鮮人 · 日常習慣',
    q: '想讓大腦慢慢愛上「專注跟完成」的踏實感，平常最推薦養成哪一個小習慣？',
    opts: [
      { label: '🎮 每天先把遊戲打完，有空再看書做事', ok: false, pts: 8, msg: '先拿滿廉價多巴胺，大腦就更沒有動力去碰需要專注的事！' },
      { label: '🚫 一次訂下「每天讀 5 小時＋跑 10 公里」', ok: false, pts: 12, msg: '門檻設太高 2 天就放棄了，要從「輕鬆能達成」開始疊上去！' },
      { label: '🏅 先做 10 分鐘難事＋固定運動流汗，再當成獎勵放鬆', ok: true, pts: 30, msg: '完美組合！規律流汗＋先完成小目標，是最天然又持久的腦內啡訓練！' }
    ]
  }
];

function renderDopaSceneSVG(sceneId) {
  if (sceneId === 'giveup') {
    return `
      <svg viewBox="0 0 420 210" class="bf-scene-svg" role="img" aria-label="做什麼都容易放棄動畫">
        <rect x="0" y="0" width="420" height="210" rx="18" fill="#FFF3EC" />
        <rect x="0" y="168" width="420" height="42" fill="#FFE0CF" />
        <!-- 進度條卡在 12% -->
        <rect x="24" y="18" width="160" height="18" rx="9" fill="#F2DDD2" />
        <rect x="24" y="18" width="22" height="18" rx="9" fill="#EE5A40" class="anim-stuck-bar" />
        <text x="192" y="32" font-size="13" font-weight="900" fill="#B83E26">背單字 12%…</text>

        <!-- 書本飛出去 -->
        <g class="anim-toss-book">
          <rect x="86" y="114" width="52" height="36" rx="5" fill="#5AB9EA" stroke="#2D7DA6" stroke-width="2.5" />
          <line x1="112" y1="114" x2="112" y2="150" stroke="#FFF" stroke-width="2.5" />
          <text x="93" y="137" font-size="11" font-weight="900" fill="#FFF">單字</text>
        </g>

        <!-- 小人 -->
        <g class="anim-dopa-giveup">
          <circle cx="170" cy="108" r="24" fill="#FFD9B8" stroke="#8A5A3A" stroke-width="3" />
          <circle cx="162" cy="105" r="3" fill="#4A3525" />
          <circle cx="178" cy="105" r="3" fill="#4A3525" />
          <path d="M 161 118 Q 170 113 179 118" fill="none" stroke="#8A5A3A" stroke-width="2.5" stroke-linecap="round" />
          <rect x="152" y="132" width="36" height="38" rx="12" fill="#FF8E72" stroke="#B83E26" stroke-width="3" />
        </g>

        <!-- 思考泡泡 -->
        <g class="anim-bubble-pop">
          <rect x="196" y="54" width="110" height="34" rx="17" fill="#FFFFFF" stroke="#EE5A40" stroke-width="2.5" />
          <text x="251" y="76" text-anchor="middle" font-size="13" font-weight="900" fill="#C93A22">好無聊！放棄～</text>
        </g>

        <!-- 發光手機吸引 -->
        <g class="anim-phone-bounce">
          <rect x="308" y="96" width="44" height="72" rx="10" fill="#3A322C" stroke="#1E1916" stroke-width="2.5" />
          <rect x="314" y="106" width="32" height="50" rx="5" fill="#FF9E82" />
          <text x="330" y="137" text-anchor="middle" font-size="20">📱</text>
          <text x="330" y="88" text-anchor="middle" font-size="12" font-weight="900" fill="#D44830">快爽 +30!</text>
        </g>
        <text x="372" y="114" class="anim-heart" font-size="18">💖</text>
        <text x="288" y="128" class="anim-heart-2" font-size="16">⚡</text>
      </svg>
    `;
  }
  if (sceneId === 'runaway') {
    return `
      <svg viewBox="0 0 420 210" class="bf-scene-svg" role="img" aria-label="遇到困難就先跑動畫">
        <rect x="0" y="0" width="420" height="210" rx="18" fill="#FFF3EC" />
        <rect x="0" y="168" width="420" height="42" fill="#FFE0CF" />

        <!-- 巨大的困難高牆 -->
        <g>
          <rect x="278" y="54" width="110" height="114" rx="12" fill="#C9B6A6" stroke="#7A6554" stroke-width="3" />
          <text x="333" y="98" text-anchor="middle" font-size="15" font-weight="900" fill="#4A382B">困難報告</text>
          <text x="333" y="120" text-anchor="middle" font-size="15" font-weight="900" fill="#4A382B">難題／練球</text>
          <text x="333" y="148" text-anchor="middle" font-size="22">🧱</text>
        </g>

        <!-- 氣喘逃跑小人 -->
        <g class="anim-run-away">
          <circle cx="205" cy="108" r="24" fill="#FFD9B8" stroke="#8A5A3A" stroke-width="3" />
          <circle cx="198" cy="105" r="3" fill="#4A3525" />
          <circle cx="212" cy="105" r="3" fill="#4A3525" />
          <ellipse cx="205" cy="118" rx="6" ry="5" fill="#C93A22" />
          <rect x="187" y="132" width="36" height="38" rx="12" fill="#FF8E72" stroke="#B83E26" stroke-width="3" />
          <text x="234" y="88" font-size="16">💦</text>
        </g>

        <!-- 速度線 -->
        <g class="anim-speed-lines">
          <line x1="210" y1="120" x2="248" y2="120" stroke="#EE5A40" stroke-width="3" stroke-linecap="round" />
          <line x1="216" y1="138" x2="256" y2="138" stroke="#EE5A40" stroke-width="3" stroke-linecap="round" />
        </g>

        <rect x="24" y="54" width="136" height="34" rx="17" fill="#FFFFFF" stroke="#EE5A40" stroke-width="2.5" />
        <text x="92" y="76" text-anchor="middle" font-size="13" font-weight="900" fill="#C93A22">好難喔…先跑！</text>
        <text x="58" y="148" font-size="28">🎮</text>
        <text x="96" y="150" font-size="26">🍿</text>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 420 210" class="bf-scene-svg" role="img" aria-label="新鮮人進度卡住焦躁動畫">
      <rect x="0" y="0" width="420" height="210" rx="18" fill="#FFF3EC" />
      <rect x="0" y="168" width="420" height="42" fill="#FFE0CF" />

      <!-- 辦公桌與筆電 -->
      <rect x="92" y="128" width="136" height="40" rx="6" fill="#D9B99B" stroke="#8A684C" stroke-width="2.5" />
      <rect x="116" y="96" width="68" height="42" rx="6" fill="#4A5568" stroke="#2D3748" stroke-width="2.5" />
      <rect x="122" y="102" width="56" height="30" rx="3" fill="#FFF5F0" />
      <text x="150" y="121" text-anchor="middle" font-size="12" font-weight="900" fill="#C93A22">專案 10%</text>

      <!-- 焦躁新鮮人 -->
      <g class="anim-jitter">
        <circle cx="268" cy="106" r="24" fill="#FFD9B8" stroke="#8A5A3A" stroke-width="3" />
        <text x="268" y="114" text-anchor="middle" font-size="16">😵</text>
        <rect x="250" y="130" width="36" height="38" rx="12" fill="#FF8E72" stroke="#B83E26" stroke-width="3" />
      </g>

      <!-- 狂跳通知 -->
      <g class="anim-ping-a">
        <rect x="22" y="24" width="124" height="30" rx="15" fill="#FF5E57" />
        <text x="84" y="44" text-anchor="middle" font-size="12" font-weight="900" fill="#FFF">🔔 新訊息 99+</text>
      </g>
      <g class="anim-ping-b">
        <rect x="266" y="20" width="130" height="30" rx="15" fill="#FF8E72" />
        <text x="331" y="40" text-anchor="middle" font-size="12" font-weight="900" fill="#FFF">📱 再滑 15 秒！</text>
      </g>
      <g class="anim-ping-c">
        <rect x="306" y="64" width="96" height="28" rx="14" fill="#FFFFFF" stroke="#C93A22" stroke-width="2" />
        <text x="354" y="83" text-anchor="middle" font-size="12" font-weight="900" fill="#C93A22">⏰ 要截止啦!</text>
      </g>
      <text x="35" y="118" font-size="30" class="anim-clock">⏰</text>
    </svg>
  `;
}

function renderEndoSceneSVG(sceneId) {
  if (sceneId === 'faceit') {
    return `
      <svg viewBox="0 0 420 210" class="bf-scene-svg" role="img" aria-label="遇到問題好好面對動畫">
        <rect x="0" y="0" width="420" height="210" rx="18" fill="#EBFBF3" />
        <rect x="0" y="168" width="420" height="42" fill="#CCF0DF" />

        <!-- 進度條穩定成長 -->
        <rect x="24" y="18" width="170" height="18" rx="9" fill="#CBEADF" />
        <rect x="24" y="18" width="170" height="18" rx="9" fill="#2BA57D" class="anim-grow-bar" />
        <text x="204" y="32" font-size="13" font-weight="900" fill="#1F7A5B">專心解題中 ✨</text>

        <!-- 穩重書桌與考卷 -->
        <rect x="234" y="116" width="94" height="52" rx="10" fill="#FFFFFF" stroke="#2BA57D" stroke-width="3" />
        <text x="281" y="139" text-anchor="middle" font-size="13" font-weight="900" fill="#1F7A5B">考卷／單字</text>
        <text x="281" y="159" text-anchor="middle" font-size="18">✅ 搞定!</text>

        <!-- 小人冷靜往前一步 -->
        <g class="anim-step-forward">
          <circle cx="150" cy="108" r="24" fill="#FFD9B8" stroke="#6E4E34" stroke-width="3" />
          <circle cx="143" cy="105" r="3" fill="#3D2B1F" />
          <circle cx="157" cy="105" r="3" fill="#3D2B1F" />
          <path d="M 141 117 Q 150 125 159 117" fill="none" stroke="#1F7A5B" stroke-width="2.5" stroke-linecap="round" />
          <rect x="132" y="132" width="36" height="38" rx="12" fill="#4FD1A5" stroke="#1F7A5B" stroke-width="3" />
        </g>

        <rect x="46" y="54" width="160" height="34" rx="17" fill="#FFFFFF" stroke="#2BA57D" stroke-width="2.5" />
        <text x="126" y="76" text-anchor="middle" font-size="13" font-weight="900" fill="#1F7A5B">深呼吸，一步步來！</text>
        <text x="348" y="96" class="anim-sparkle" font-size="24">✨</text>
        <text x="366" y="134" class="anim-sparkle-2" font-size="20">🌟</text>
      </svg>
    `;
  }
  if (sceneId === 'complex') {
    return `
      <svg viewBox="0 0 420 210" class="bf-scene-svg" role="img" aria-label="能夠做複雜的事情動畫">
        <rect x="0" y="0" width="420" height="210" rx="18" fill="#EBFBF3" />
        <rect x="0" y="168" width="420" height="42" fill="#CCF0DF" />

        <!-- 三個依序堆疊完成的步驟積木 -->
        <g class="anim-stack-1">
          <rect x="218" y="128" width="142" height="38" rx="10" fill="#5AB9EA" stroke="#2D7DA6" stroke-width="2.5" />
          <text x="289" y="152" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF">① 先查資料</text>
        </g>
        <g class="anim-stack-2">
          <rect x="218" y="84" width="142" height="38" rx="10" fill="#4FD1A5" stroke="#1F7A5B" stroke-width="2.5" />
          <text x="289" y="108" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF">② 列出大綱</text>
        </g>
        <g class="anim-stack-3">
          <rect x="218" y="40" width="142" height="38" rx="10" fill="#FFD166" stroke="#C9961A" stroke-width="2.5" />
          <text x="289" y="64" text-anchor="middle" font-size="14" font-weight="900" fill="#5C3D00">③ 完成大作品 🏆</text>
        </g>

        <!-- 自信小人 -->
        <g class="anim-happy-bob">
          <circle cx="116" cy="108" r="24" fill="#FFD9B8" stroke="#6E4E34" stroke-width="3" />
          <circle cx="109" cy="105" r="3" fill="#3D2B1F" />
          <circle cx="123" cy="105" r="3" fill="#3D2B1F" />
          <path d="M 106 116 Q 116 126 126 116" fill="none" stroke="#1F7A5B" stroke-width="2.5" stroke-linecap="round" />
          <rect x="98" y="132" width="36" height="38" rx="12" fill="#4FD1A5" stroke="#1F7A5B" stroke-width="3" />
        </g>

        <rect x="26" y="48" width="154" height="34" rx="17" fill="#FFFFFF" stroke="#2BA57D" stroke-width="2.5" />
        <text x="103" y="70" text-anchor="middle" font-size="13" font-weight="900" fill="#1F7A5B">拆成小塊就不難！</text>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 420 210" class="bf-scene-svg" role="img" aria-label="職場新鮮人獲得踏實自信動畫">
      <rect x="0" y="0" width="420" height="210" rx="18" fill="#EBFBF3" />
      <rect x="0" y="168" width="420" height="42" fill="#CCF0DF" />

      <!-- 彩虹光環 -->
      <path d="M 110 168 A 100 100 0 0 1 310 168" fill="none" stroke="#FFE082" stroke-width="10" opacity="0.7" />
      <path d="M 126 168 A 84 84 0 0 1 294 168" fill="none" stroke="#6ED4B4" stroke-width="8" opacity="0.7" />

      <!-- 辦公桌完成狀態 -->
      <rect x="92" y="128" width="128" height="40" rx="6" fill="#D9B99B" stroke="#8A684C" stroke-width="2.5" />
      <rect x="114" y="96" width="76" height="42" rx="6" fill="#1F7A5B" />
      <text x="152" y="122" text-anchor="middle" font-size="13" font-weight="900" fill="#FFF">專案 100%!</text>

      <!-- 開心穩重的新鮮人 -->
      <g class="anim-happy-bob">
        <circle cx="268" cy="104" r="25" fill="#FFD9B8" stroke="#6E4E34" stroke-width="3" />
        <text x="268" y="112" text-anchor="middle" font-size="17">😄</text>
        <rect x="249" y="129" width="38" height="39" rx="12" fill="#4FD1A5" stroke="#1F7A5B" stroke-width="3" />
      </g>

      <rect x="26" y="28" width="150" height="34" rx="17" fill="#FFFFFF" stroke="#2BA57D" stroke-width="2.5" />
      <text x="101" y="50" text-anchor="middle" font-size="13" font-weight="900" fill="#1F7A5B">主管：做得超穩 👍🏻</text>
      <text x="336" y="64" class="anim-sparkle" font-size="28">🌈</text>
      <text x="342" y="118" class="anim-sparkle-2" font-size="24">🏆</text>
    </svg>
  `;
}

function buildComparisonSVG() {
  return `
    <svg viewBox="0 0 380 112" style="width:100%;height:112px;display:block;">
      <line x1="12" y1="94" x2="368" y2="94" stroke="#DFD2BE" stroke-width="2" />
      <path d="M 12 90 L 34 22 L 52 88 L 78 36 L 96 89 L 126 52 L 144 90 L 180 66 L 198 91 L 240 74 L 258 92 L 320 80 L 350 92"
            fill="none" stroke="#F0583F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 12 90 C 60 90, 96 86, 134 62 C 174 36, 224 24, 364 26"
            fill="none" stroke="#2BA57D" stroke-width="4" stroke-linecap="round" />
      <text x="18" y="16" fill="#D44830" font-size="12" font-weight="900">⚡ 多巴胺：秒爽急跌、容易放棄</text>
      <text x="200" y="16" fill="#1F7A5B" font-size="12" font-weight="900">🌈 腦內啡：穩步上升、撐超久！</text>
    </svg>
  `;
}

export function mount(container, ctx) {
  let step = 'intro'; // 'intro' | 'dopa_anim' | 'endo_anim' | 'quiz' | 'result'
  let dopaSceneIdx = 0;
  let endoSceneIdx = 0;
  let animKey = 0; // bump to replay CSS animations

  let quizIdx = 0;
  let quizPicked = null;
  let score = 0;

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
          gap: 12px;
        }
        .bf-stepper {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
        }
        .bf-step-pill {
          border: 2px solid #E5D9C5;
          background: #FFFFFF;
          color: #7A6B5C;
          border-radius: 999px;
          padding: 5px 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }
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
          padding: 20px 20px;
          box-shadow: 0 8px 20px rgba(96, 72, 48, 0.08);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .bf-title {
          margin: 0;
          text-align: center;
          font-family: var(--font-display);
          font-size: clamp(22px, 3vw, 28px);
          color: #2E3A32;
          line-height: 1.25;
        }
        .bf-sub {
          margin: 0;
          text-align: center;
          font-size: 15px;
          color: #6E6257;
          line-height: 1.5;
          font-weight: 500;
        }
        .bf-hero-duo {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .bf-duo-box {
          border-radius: 20px;
          padding: 15px 14px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .bf-duo-dopa { background: #FFF2EC; border: 2.5px solid #FF9E84; }
        .bf-duo-endo { background: #E9FAF3; border: 2.5px solid #6ED4B4; }
        .bf-duo-list {
          margin: 4px 0 0;
          padding-left: 0;
          list-style: none;
          font-size: 13.5px;
          line-height: 1.65;
          font-weight: 700;
        }
        .bf-scene-tabs {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        .bf-tab-btn {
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
        .bf-tab-btn.is-dopa-active {
          background: #FFE6DC;
          border-color: #EE5A40;
          color: #B83E26;
        }
        .bf-tab-btn.is-endo-active {
          background: #DDF7EC;
          border-color: #2BA57D;
          color: #175C44;
        }
        .bf-scene-box {
          width: 100%;
          max-width: 540px;
          margin: 0 auto;
        }
        .bf-scene-svg {
          width: 100%;
          height: auto;
          display: block;
          border: 2.5px solid #E5D9C5;
          border-radius: 20px;
        }
        .bf-caption {
          text-align: center;
          background: #FFF9ED;
          border: 2px solid #F2D69A;
          border-radius: 14px;
          padding: 10px 14px;
          font-size: 14.5px;
          font-weight: 700;
          color: #5C4321;
          line-height: 1.45;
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
          padding: 12px 22px;
          font-family: var(--font-body);
          font-size: 15.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .bf-btn:active { transform: scale(0.96); }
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
        .bf-quiz-meta {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 8px;
        }
        .bf-tag {
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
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
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          line-height: 1.4;
        }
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
        .bf-takeaway-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .bf-chart-box {
          background: #FAF8F3;
          border: 2px solid #E6DAC7;
          border-radius: 16px;
          padding: 8px 12px;
        }

        /* === Lightweight SVG transform/opacity animations (60fps even on old PCs) === */
        .anim-toss-book { transform-origin: 112px 132px; animation: bfTossBook 2.2s ease-in-out infinite; }
        @keyframes bfTossBook {
          0%, 20% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
          65% { transform: translate(-70px, -46px) rotate(-130deg); opacity: 0.25; }
          100% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
        }
        .anim-dopa-giveup { animation: bfLeanPhone 2.2s ease-in-out infinite; }
        @keyframes bfLeanPhone {
          0%, 20% { transform: translateX(0); }
          55%, 80% { transform: translateX(92px); }
          100% { transform: translateX(0); }
        }
        .anim-bubble-pop { transform-origin: 251px 71px; animation: bfPopInOut 2.2s ease-in-out infinite; }
        @keyframes bfPopInOut {
          0%, 10% { transform: scale(0.7); opacity: 0; }
          30%, 80% { transform: scale(1); opacity: 1; }
          100% { transform: scale(0.7); opacity: 0; }
        }
        .anim-phone-bounce { transform-origin: 330px 132px; animation: bfBounce 0.9s ease-in-out infinite alternate; }
        @keyframes bfBounce {
          from { transform: translateY(0) rotate(-3deg); }
          to { transform: translateY(-7px) rotate(3deg); }
        }
        .anim-heart { animation: bfFloatUp 1.5s ease-out infinite; }
        .anim-heart-2 { animation: bfFloatUp 1.5s ease-out 0.6s infinite; }
        @keyframes bfFloatUp {
          0% { transform: translateY(0); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(-34px); opacity: 0; }
        }
        .anim-run-away { animation: bfRunAway 2.1s ease-in-out infinite; }
        @keyframes bfRunAway {
          0%, 15% { transform: translateX(28px); }
          75%, 95% { transform: translateX(-118px); }
          100% { transform: translateX(28px); }
        }
        .anim-speed-lines { animation: bfFadePulse 0.6s ease-in-out infinite alternate; }
        @keyframes bfFadePulse {
          from { opacity: 0.25; }
          to { opacity: 1; }
        }
        .anim-jitter { animation: bfJitter 0.45s ease-in-out infinite alternate; }
        @keyframes bfJitter {
          from { transform: translateX(-4px); }
          to { transform: translateX(4px); }
        }
        .anim-ping-a { animation: bfPopInOut 1.8s ease-in-out infinite; }
        .anim-ping-b { animation: bfPopInOut 1.8s ease-in-out 0.5s infinite; }
        .anim-ping-c { animation: bfPopInOut 1.8s ease-in-out 0.9s infinite; }
        .anim-clock { transform-origin: 48px 110px; animation: bfBounce 0.5s ease-in-out infinite alternate; }
        .anim-stuck-bar { animation: bfFadePulse 1s ease-in-out infinite alternate; }

        .anim-step-forward { animation: bfStepFwd 2.2s ease-in-out infinite; }
        @keyframes bfStepFwd {
          0%, 15% { transform: translateX(-16px); }
          60%, 88% { transform: translateX(22px); }
          100% { transform: translateX(-16px); }
        }
        .anim-grow-bar { transform-origin: 24px 27px; animation: bfGrowX 2.2s ease-out infinite; }
        @keyframes bfGrowX {
          0% { transform: scaleX(0.12); }
          70%, 100% { transform: scaleX(1); }
        }
        .anim-stack-1 { animation: bfStackIn 2.8s ease-out infinite; }
        .anim-stack-2 { animation: bfStackIn2 2.8s ease-out infinite; }
        .anim-stack-3 { animation: bfStackIn3 2.8s ease-out infinite; }
        @keyframes bfStackIn {
          0% { transform: translateY(-20px); opacity: 0; }
          20%, 92% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(0); opacity: 0; }
        }
        @keyframes bfStackIn2 {
          0%, 22% { transform: translateY(-24px); opacity: 0; }
          44%, 92% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(0); opacity: 0; }
        }
        @keyframes bfStackIn3 {
          0%, 48% { transform: translateY(-28px); opacity: 0; }
          68%, 92% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(0); opacity: 0; }
        }
        .anim-happy-bob { animation: bfHappyBob 1.1s ease-in-out infinite alternate; }
        @keyframes bfHappyBob {
          from { transform: translateY(0); }
          to { transform: translateY(-6px); }
        }
        .anim-sparkle { animation: bfFadePulse 0.9s ease-in-out infinite alternate; }
        .anim-sparkle-2 { animation: bfFadePulse 0.9s ease-in-out 0.45s infinite alternate; }

        @media (max-width: 640px) {
          #bf-root { padding: max(62px, calc(env(safe-area-inset-top) + 54px)) 10px 28px; }
          .bf-card { padding: 16px 14px; border-radius: 22px; }
          .bf-hero-duo, .bf-takeaway-grid, .bf-scene-tabs { grid-template-columns: 1fr; }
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
      { id: 'intro', label: '開場介紹' },
      { id: 'dopa_anim', label: '1. 多巴胺太多（動畫）' },
      { id: 'endo_anim', label: '2. 腦內啡影響（動畫）' },
      { id: 'quiz', label: '3. 怎麼戒＆培養（測驗）' }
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

  function render() {
    renderStepper();

    if (step === 'intro') {
      stageEl.innerHTML = `
        <div class="bf-card">
          <h2 class="bf-title">🧠 多巴胺 vs 腦內啡<br/>學生與未來新鮮人都要懂的專注力</h2>
          <p class="bf-sub">透過可愛小動畫，看看這兩種物質怎麼影響你<b>寫考卷、做報告、練球</b>，還有<b>未來上班</b>！</p>
          <div class="bf-hero-duo">
            <div class="bf-duo-box bf-duo-dopa">
              <div style="font-size:40px;line-height:1;">⚡</div>
              <div style="font-size:18px;font-weight:700;color:#C94A2F;">多巴胺（快爽）</div>
              <ul class="bf-duo-list" style="color:#7A3A2C;">
                <li>• 滑手機、零食、通知</li>
                <li>• 來得快、去得也快</li>
                <li>• 太多會讓人容易放棄、遇難就跑</li>
              </ul>
            </div>
            <div class="bf-duo-box bf-duo-endo">
              <div style="font-size:40px;line-height:1;">🌈</div>
              <div style="font-size:18px;font-weight:700;color:#1F7A5B;">腦內啡（慢爽）</div>
              <ul class="bf-duo-list" style="color:#245E4A;">
                <li>• 專注完成、解題、運動流汗</li>
                <li>• 先小辛苦，完成後撐超久</li>
                <li>• 讓人好好面對問題、做複雜的事</li>
              </ul>
            </div>
          </div>
          <div class="bf-btn-row" style="margin-top:4px;">
            <button id="bf-start" type="button" class="bf-btn bf-btn-coral" style="font-size:19px;padding:14px 30px;">▶ 開始看動畫劇場！</button>
            <button id="bf-skip-quiz" type="button" class="bf-btn bf-btn-cream">📝 直接做選擇題</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#bf-start').addEventListener('click', () => { ctx.sound.click(); dopaSceneIdx = 0; go('dopa_anim'); });
      stageEl.querySelector('#bf-skip-quiz').addEventListener('click', () => { ctx.sound.click(); go('quiz'); });
      return;
    }

    if (step === 'dopa_anim') {
      const sc = DOPA_SCENES[dopaSceneIdx];
      stageEl.innerHTML = `
        <div class="bf-card">
          <div style="text-align:center;font-size:13px;font-weight:700;color:#C94A2F;">🔴 動畫劇場 1：${sc.tag}</div>
          <h2 class="bf-title">⚡ 多巴胺太多：${sc.title}</h2>
          <div class="bf-scene-tabs">
            ${DOPA_SCENES.map((item, i) => `
              <button type="button" class="bf-tab-btn ${i === dopaSceneIdx ? 'is-dopa-active' : ''}" data-ds="${i}">
                幕 ${i + 1}｜${item.title}
              </button>
            `).join('')}
          </div>
          <div class="bf-scene-box" data-ak="${animKey}">
            ${renderDopaSceneSVG(sc.id)}
          </div>
          <div class="bf-caption">${sc.caption}</div>
          <div class="bf-btn-row">
            <button id="bf-replay" type="button" class="bf-btn bf-btn-cream">🔄 重播這幕</button>
            ${dopaSceneIdx + 1 < DOPA_SCENES.length
              ? `<button id="bf-next-sc" type="button" class="bf-btn bf-btn-coral">看下一幕 →</button>`
              : `<button id="bf-to-endo" type="button" class="bf-btn bf-btn-mint">🌈 換看「腦內啡影響」動畫！→</button>`}
          </div>
        </div>
      `;
      stageEl.querySelectorAll('[data-ds]').forEach((b) => {
        b.addEventListener('click', () => {
          ctx.sound.click();
          dopaSceneIdx = Number(b.dataset.ds);
          animKey += 1;
          render();
        });
      });
      stageEl.querySelector('#bf-replay').addEventListener('click', () => { ctx.sound.click(); animKey += 1; render(); });
      stageEl.querySelector('#bf-next-sc')?.addEventListener('click', () => { ctx.sound.click(); dopaSceneIdx += 1; animKey += 1; render(); });
      stageEl.querySelector('#bf-to-endo')?.addEventListener('click', () => { ctx.sound.click(); endoSceneIdx = 0; go('endo_anim'); });
      return;
    }

    if (step === 'endo_anim') {
      const sc = ENDO_SCENES[endoSceneIdx];
      stageEl.innerHTML = `
        <div class="bf-card">
          <div style="text-align:center;font-size:13px;font-weight:700;color:#1F7A5B;">🟢 動畫劇場 2：${sc.tag}</div>
          <h2 class="bf-title">🌈 腦內啡影響：${sc.title}</h2>
          <div class="bf-scene-tabs">
            ${ENDO_SCENES.map((item, i) => `
              <button type="button" class="bf-tab-btn ${i === endoSceneIdx ? 'is-endo-active' : ''}" data-es="${i}">
                幕 ${i + 1}｜${item.title}
              </button>
            `).join('')}
          </div>
          <div class="bf-scene-box" data-ak="${animKey}">
            ${renderEndoSceneSVG(sc.id)}
          </div>
          <div class="bf-caption" style="background:#EEFBF4;border-color:#8CD4B4;color:#175C44;">${sc.caption}</div>
          <div class="bf-chart-box">${buildComparisonSVG()}</div>
          <div class="bf-btn-row">
            <button id="bf-replay-e" type="button" class="bf-btn bf-btn-cream">🔄 重播這幕</button>
            ${endoSceneIdx + 1 < ENDO_SCENES.length
              ? `<button id="bf-next-es" type="button" class="bf-btn bf-btn-mint">看下一幕 →</button>`
              : `<button id="bf-to-quiz" type="button" class="bf-btn bf-btn-coral">📝 挑戰「怎麼戒＆培養」選擇題 →</button>`}
          </div>
        </div>
      `;
      stageEl.querySelectorAll('[data-es]').forEach((b) => {
        b.addEventListener('click', () => {
          ctx.sound.click();
          endoSceneIdx = Number(b.dataset.es);
          animKey += 1;
          render();
        });
      });
      stageEl.querySelector('#bf-replay-e').addEventListener('click', () => { ctx.sound.click(); animKey += 1; render(); });
      stageEl.querySelector('#bf-next-es')?.addEventListener('click', () => { ctx.sound.click(); endoSceneIdx += 1; animKey += 1; render(); });
      stageEl.querySelector('#bf-to-quiz')?.addEventListener('click', () => { ctx.sound.click(); go('quiz'); });
      return;
    }

    if (step === 'quiz') {
      const q = QUIZ_ITEMS[quizIdx];
      const isQuit = q.group.includes('戒掉');
      stageEl.innerHTML = `
        <div class="bf-card">
          <div class="bf-quiz-meta">
            <span class="bf-tag" style="background:${isQuit ? '#FFE6DC' : '#DDF7EC'};color:${isQuit ? '#B83E26' : '#175C44'};">${q.group}</span>
            <span class="bf-tag" style="background:#F3ECE0;color:#5A4E42;">${q.who}</span>
            <span class="bf-tag" style="background:#FFF6D6;color:#7A4B00;">第 ${quizIdx + 1} / ${QUIZ_ITEMS.length} 題</span>
          </div>
          <h2 class="bf-title" style="font-size:clamp(19px,2.5vw,23px);">${q.q}</h2>
          <div style="display:flex;flex-direction:column;gap:9px;">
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
            <div style="padding:12px 14px;border-radius:16px;background:${q.opts[quizPicked].ok ? '#E4F8EF' : '#FFF4EC'};border:2px solid ${q.opts[quizPicked].ok ? '#5BC59D' : '#F2997E'};font-size:14.5px;font-weight:700;color:#3A322C;text-align:center;">
              ${q.opts[quizPicked].ok ? '✅ 答對囉！' : '💡 小提醒：'} ${q.opts[quizPicked].msg}
            </div>
            <div class="bf-btn-row">
              <button id="bf-q-next" type="button" class="bf-btn bf-btn-coral">
                ${quizIdx + 1 < QUIZ_ITEMS.length ? '下一題 →' : '看我的總結行動卡！👑'}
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
            ctx.scorePop?.(`+${opt.pts} 分！✨`, { sub: '這招對學生＆新鮮人都超有用！', theme: 'mint', duration: 1100 });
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
      const badge = score >= 150 ? '🏆 專注力大師' : score >= 100 ? '🌟 腦內啡玩家' : '🌱 專注力萌新';
      stageEl.innerHTML = `
        <div class="bf-card">
          <div style="text-align:center;font-size:44px;line-height:1;">🎆</div>
          <h2 class="bf-title">${badge}</h2>
          <p class="bf-sub">測驗總分：<b style="font-size:24px;color:#E85A42;">${score} 分</b>（滿分 180 分）</p>
          <div class="bf-chart-box">${buildComparisonSVG()}</div>
          <div class="bf-takeaway-grid">
            <div class="bf-duo-box bf-duo-dopa" style="text-align:left;align-items:flex-start;">
              <div style="font-size:15.5px;font-weight:700;color:#C94A2F;">🚫 戒掉過量多巴胺 3 招</div>
              <ul class="bf-duo-list" style="color:#6A3022;">
                <li>1. 手機放遠，增加「滑一下」的難度</li>
                <li>2. 看影片前先設鬧鐘，響了就起身</li>
                <li>3. 空白頁面先寫 3 行，不給大腦逃跑機會</li>
              </ul>
            </div>
            <div class="bf-duo-box bf-duo-endo" style="text-align:left;align-items:flex-start;">
              <div style="font-size:15.5px;font-weight:700;color:#1F7A5B;">🌱 培養腦內啡 3 招</div>
              <ul class="bf-duo-list" style="color:#1E5442;">
                <li>1. 把複雜報告／專案拆成小步驟打勾 ✓</li>
                <li>2. 卡關時當成正常門檻，撐過前 5 分鐘</li>
                <li>3. 固定運動流汗，先完成小事再獎勵自己</li>
              </ul>
            </div>
          </div>
          <div class="bf-btn-row" style="margin-top:4px;">
            <button id="bf-again" type="button" class="bf-btn bf-btn-coral">↻ 再看一次動畫</button>
            <button id="bf-re-quiz" type="button" class="bf-btn bf-btn-cream">📝 重測選擇題</button>
            <button id="bf-exit" type="button" class="bf-btn bf-btn-cream" style="border-color:#FF8A6B;color:#C94A2F;">🏠 回大廳選別款</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#bf-again').addEventListener('click', () => { ctx.sound.click(); dopaSceneIdx = 0; go('dopa_anim'); });
      stageEl.querySelector('#bf-re-quiz').addEventListener('click', () => { ctx.sound.click(); go('quiz'); });
      stageEl.querySelector('#bf-exit').addEventListener('click', () => { ctx.sound.click(); ctx.exitToLobby?.(); });
    }
  }

  render();

  return () => {
    ctx.clearExitHint?.();
  };
}
