// 認知失調：大腦怎麼騙自己（簡潔版純選擇題）
// 一點開馬上就能選！不先公布心理名詞，選完立刻揭曉「為什麼這樣想 × 現實是什麼情況」

const QUESTIONS = [
  {
    tag: '學生日常 · 發考卷',
    scene: '剛發考卷下來，你只考了 42 分…這時候你的第一反應最像哪一句？',
    opts: [
      { label: '「旁邊的人更爛噎，我算還好了吧！」', pickedType: 'common', pts: 10 },
      { label: '「反正出社會又用不到這些，考差沒差啦」', pickedType: 'common', pts: 10 },
      { label: '「確實沒準備好，看一下哪幾題不會」', pickedType: 'clear', pts: 30 }
    ],
    effect: '認知失調（往下比較／找藉口）',
    why: '承認「我沒準備好」心裡太不舒服了！所以大腦會馬上找比自己差的人，或說這些東西沒用，讓自己瞬間好過一點。',
    reality: '旁邊考更爛，不會讓你的分數變高、也不會讓未來選擇變多。只有正視自己哪裡不會，實力才會真的往上走。'
  },
  {
    tag: '學生日常 · 談到不讀書',
    scene: '被提醒要認真讀書或學技能時，你腦中最容易冒出哪句話？',
    opts: [
      { label: '「郭台銘／沒畢業的大老闆還不是很有錢！」', pickedType: 'common', pts: 10 },
      { label: '「還是有很多人沒讀書也過得很好啊」', pickedType: 'common', pts: 10 },
      { label: '「那些大多是極少數特例，一般人還是要靠實力」', pickedType: 'clear', pts: 30 }
    ],
    effect: '倖存者偏差 ＋ 認知失調',
    why: '大腦只抓了「被新聞拍到的那 1% 成功特例」，假裝這條路很容易，好讓自己安心不用努力。',
    reality: '（小補充：郭台銘其實是海專畢業，而且超拼命學管理跟技術！）現實中 99% 沒成功的人不會上新聞，大多數人少讀書只會讓好工作的大門越關越窄。'
  },
  {
    tag: '誠信考驗 · 考試作弊',
    scene: '今天小考你偷瞄了隔壁答案作弊，考完心裡突然冒出哪個念頭？',
    opts: [
      { label: '「還好啦，大家都這樣，又不是只有我！」', pickedType: 'common', pts: 5 },
      { label: '「就這一次而已，下次不會了啦」', pickedType: 'common', pts: 10 },
      { label: '「這樣其實是在騙自己，下次寧可自己寫」', pickedType: 'clear', pts: 30 }
    ],
    effect: '合理化自己（認知失調的滑坡效應）',
    why: '心裡知道作弊不對，但「已經做了」很刺痛，所以大腦努力跟自己說「沒關係、大家都這樣」來壓掉罪惡感。',
    reality: '今天說一次「沒關係」，下一次就更容易再犯。等出社會工作後，就會習慣偷懶、做假資料、鑽漏洞，一旦被抓到，毀掉的是整個人生的信用！'
  },
  {
    tag: '學習與未來 · 技能差距',
    scene: '看到同學英文、電腦或簡報都超強，你心裡會怎麼想？',
    opts: [
      { label: '「現在 AI 那麼強，不會這些也沒關係啦！」', pickedType: 'common', pts: 10 },
      { label: '「我就是沒天份，學不會乾脆不要學」', pickedType: 'common', pts: 10 },
      { label: '「先挑一個最常用的，每天練一點點就好」', pickedType: 'clear', pts: 30 }
    ],
    effect: '防禦性藉口（認知失調）',
    why: '「要重頭學」太累了，所以大腦幫你貼上「用不到／我沒天份」的標籤，讓你馬上有一理由放棄。',
    reality: 'AI 確實很強，但「會 AI ＋ 有基礎能力」的人，永遠把「完全不會」的人甩開一大截。今天覺得沒差，畢業找工作時薪水與選擇就會差很多！'
  },
  {
    tag: '未來新鮮人 · 面試被拒',
    scene: '畢業後去面試超想進的公司，結果收到「感謝信」沒錄取…',
    opts: [
      { label: '「反正這間公司也很爛，我根本沒很想去！」', pickedType: 'common', pts: 10 },
      { label: '「一定是面試官眼光有問題啦」', pickedType: 'common', pts: 10 },
      { label: '「有點難過，但想想哪裡下次可以做得更好」', pickedType: 'clear', pts: 30 }
    ],
    effect: '酸葡萄心理（認知失調）',
    why: '得不到想要的東西很受傷，大腦只好把對方講得很爛，好保護自己的自尊心。',
    reality: '罵公司爛當下很爽，但問題沒有解決，下一場面試還是會卡在同一個地方。面對現實、改進一點點，你會越來越強。'
  },
  {
    tag: '日常拖延 · 買課沒上',
    scene: '花錢買了線上課或書，結果放了一個月都沒打開…你會怎麼安慰自己？',
    opts: [
      { label: '「有買代表我有上進心，等有空再看！」', pickedType: 'common', pts: 10 },
      { label: '「最近真的太忙了，不是我懶啦」', pickedType: 'common', pts: 10 },
      { label: '「今天就先打開看 5 分鐘，不用一次看完」', pickedType: 'clear', pts: 30 }
    ],
    effect: '自我安慰錯覺（認知失調）',
    why: '花錢買東西會讓人產生「我已經很努力了」的安心感，暫時蓋住沒行動的罪惡感。',
    reality: '東西放在那邊不會自己跑進腦袋裡！不用逼自己一次看完，先打開動手做 5 分鐘，才是真的在進步。'
  }
];

export function mount(container, ctx) {
  let idx = 0;
  let picked = null;
  let score = 0;
  let done = false;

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
          max-width: 760px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cd-card {
          background: #FFFFFF;
          border: 3px solid #EADCC8;
          border-radius: 26px;
          padding: 22px 20px;
          box-shadow: 0 8px 20px rgba(96, 72, 48, 0.08);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .cd-top {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }
        .cd-pill {
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
        }
        .cd-progress-bg {
          width: 100%;
          height: 10px;
          background: #EFE7DA;
          border-radius: 999px;
          overflow: hidden;
        }
        .cd-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #FF85A2, #4FD1A5);
          border-radius: 999px;
          transition: width 0.2s ease;
        }
        .cd-q {
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(20px, 2.8vw, 25px);
          color: #2E3A32;
          line-height: 1.38;
        }
        .cd-opts {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .cd-opt {
          width: 100%;
          text-align: left;
          padding: 14px 16px;
          border-radius: 16px;
          border: 2.5px solid #E2D5C2;
          background: #FFFBF4;
          color: #3A322C;
          font-family: var(--font-body);
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          line-height: 1.4;
          transition: transform 0.08s ease, border-color 0.12s ease;
        }
        .cd-opt:hover:not(:disabled) { border-color: #FF85A2; }
        .cd-opt:active:not(:disabled) { transform: scale(0.985); }
        .cd-opt.is-picked-common {
          background: #FFF0F4;
          border-color: #E85A7F;
          color: #8F2243;
        }
        .cd-opt.is-picked-clear {
          background: #E4F8EF;
          border-color: #2BA57D;
          color: #175C44;
        }
        .cd-explain {
          border-radius: 18px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 14.5px;
          line-height: 1.5;
          font-weight: 700;
        }
        .cd-explain.is-common {
          background: #FFF5F0;
          border: 2.5px solid #F2997E;
          color: #5C281B;
        }
        .cd-explain.is-clear {
          background: #EBFBF3;
          border: 2.5px solid #5BC59D;
          color: #1A4E3C;
        }
        .cd-ex-tag {
          display: inline-block;
          align-self: flex-start;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 12.5px;
          font-weight: 700;
          background: rgba(255,255,255,0.85);
        }
        .cd-btn-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: center;
          margin-top: 2px;
        }
        .cd-btn {
          border: none;
          border-radius: 999px;
          padding: 13px 26px;
          font-family: var(--font-body);
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
        }
        .cd-btn:active { transform: scale(0.96); }
        .cd-btn-pink {
          background: linear-gradient(180deg, #FF85A2, #E84C72);
          color: #fff;
          box-shadow: 0 4px 0 #B33051;
        }
        .cd-btn-cream {
          background: #FFF8EC;
          border: 2.5px solid #E2D1B8;
          color: #5C4E41;
          box-shadow: 0 3px 0 #DECBB2;
        }
        .cd-summary-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .cd-sum-box {
          border-radius: 16px;
          padding: 12px 14px;
          font-size: 13.5px;
          line-height: 1.6;
          font-weight: 700;
        }
        @media (max-width: 640px) {
          #cd-root { padding: max(62px, calc(env(safe-area-inset-top) + 54px)) 10px 28px; }
          .cd-card { padding: 16px 14px; border-radius: 22px; }
          .cd-summary-grid { grid-template-columns: 1fr; }
        }
      </style>
      <div class="cd-wrap">
        <div id="cd-stage"></div>
      </div>
    </div>
  `;

  const stageEl = container.querySelector('#cd-stage');

  function render() {
    if (done) {
      const badge = score >= 140 ? '🏆 超清醒判斷王' : score >= 90 ? '🌟 慢慢看穿濾鏡' : '🫧 最會安慰自己的可愛鬼';
      stageEl.innerHTML = `
        <div class="cd-card">
          <div style="text-align:center;font-size:44px;line-height:1;">🪞</div>
          <h2 class="cd-q" style="text-align:center;">${badge}</h2>
          <div style="text-align:center;font-size:15px;color:#6E6257;font-weight:700;">
            清醒分數：<b style="font-size:24px;color:#D9486B;">${score} 分</b> / ${QUESTIONS.length * 30} 分
          </div>
          <div class="cd-summary-grid">
            <div class="cd-sum-box" style="background:#FFF1F5;border:2px solid #F28DAA;color:#6A283A;">
              😵 大腦超愛用的 4 招：<br/>
              • 往下比較（「旁邊更爛」）<br/>
              • 倖存者偏差（「誰沒讀書也超有錢」）<br/>
              • 合理化滑坡（「大家都作弊沒差」）<br/>
              • 酸葡萄（「這公司本來就很爛」）
            </div>
            <div class="cd-sum-box" style="background:#EBFBF3;border:2px solid #6ED4B4;color:#1E5442;">
              🪞 記住這 1 句就好：<br/>
              下次心裡出現「<b>沒關係啦、大家都這樣</b>」的時候，<br/>
              先停 3 秒問自己：<br/>
              <b>「這是真的，還是我只是不想面對？」</b>
            </div>
          </div>
          <div class="cd-btn-row">
            <button id="cd-again" type="button" class="cd-btn cd-btn-pink">↻ 再測一次</button>
            <button id="cd-exit" type="button" class="cd-btn cd-btn-cream" style="border-color:#FF8A6B;color:#C94A2F;">🏠 回大廳選別款</button>
          </div>
        </div>
      `;
      stageEl.querySelector('#cd-again').addEventListener('click', () => {
        ctx.sound.click();
        ctx.clearExitHint?.();
        idx = 0;
        picked = null;
        score = 0;
        done = false;
        render();
      });
      stageEl.querySelector('#cd-exit').addEventListener('click', () => {
        ctx.sound.click();
        ctx.exitToLobby?.();
      });
      return;
    }

    const q = QUESTIONS[idx];
    const pickedOpt = picked !== null ? q.opts[picked] : null;
    const isClear = pickedOpt && pickedOpt.pickedType === 'clear';

    stageEl.innerHTML = `
      <div class="cd-card">
        <div class="cd-top">
          <span class="cd-pill" style="background:#F3ECE0;color:#5A4E42;">${q.tag}</span>
          <span class="cd-pill" style="background:#FFF6D6;color:#7A4B00;">第 ${idx + 1} / ${QUESTIONS.length} 題</span>
        </div>
        <div class="cd-progress-bg">
          <div class="cd-progress-fill" style="width:${((idx + (picked !== null ? 1 : 0)) / QUESTIONS.length) * 100}%;"></div>
        </div>
        <h2 class="cd-q">${q.scene}</h2>
        <div class="cd-opts">
          ${q.opts.map((o, i) => {
            let cls = '';
            if (picked !== null) {
              if (i === picked) cls = o.pickedType === 'clear' ? 'is-picked-clear' : 'is-picked-common';
            }
            return `<button type="button" class="cd-opt ${cls}" data-i="${i}" ${picked !== null ? 'disabled' : ''}>${o.label}</button>`;
          }).join('')}
        </div>

        ${picked !== null ? `
          <div class="cd-explain ${isClear ? 'is-clear' : 'is-common'}">
            <span class="cd-ex-tag" style="color:${isClear ? '#175C44' : '#B83E26'};">
              ${isClear ? '✅ 你沒被大腦騙到！' : '🧠 剛剛出現了：'} ${q.effect}
            </span>
            <div><b>為什麼會這樣想：</b>${q.why}</div>
            <div><b>現實上是什麼情況：</b>${q.reality}</div>
          </div>
          <div class="cd-btn-row">
            <button id="cd-next" type="button" class="cd-btn cd-btn-pink">
              ${idx + 1 < QUESTIONS.length ? '下一題 →' : '看結果總整理！👑'}
            </button>
          </div>
        ` : ''}
      </div>
    `;

    stageEl.querySelectorAll('[data-i]').forEach((b) => {
      b.addEventListener('click', () => {
        if (picked !== null) return;
        const i = Number(b.dataset.i);
        picked = i;
        const opt = q.opts[i];
        score += opt.pts;
        if (opt.pickedType === 'clear') {
          ctx.sound.win();
          ctx.scorePop?.(`超清醒！+${opt.pts}`, { sub: '沒掉進藉口陷阱', theme: 'mint', duration: 950 });
        } else {
          ctx.sound.pop();
          ctx.scorePop?.(`被大腦安慰了！`, { sub: '看看下面揭曉原因 👇', theme: 'coral', duration: 950 });
        }
        render();
      });
    });

    stageEl.querySelector('#cd-next')?.addEventListener('click', () => {
      ctx.sound.click();
      if (idx + 1 < QUESTIONS.length) {
        idx += 1;
        picked = null;
        render();
      } else {
        const bestPrev = ctx.getBest(0) || 0;
        if (score > bestPrev) ctx.setBest(score);
        ctx.sound.firework();
        ctx.showExitHint?.('▲ 結束了！點這裡回大廳');
        done = true;
        render();
      }
    });
  }

  render();

  return () => {
    ctx.clearExitHint?.();
  };
}
