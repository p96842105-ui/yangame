// 未來職業占卜機 — 輸入 0~100 分，揭曉你的「高大上」未來職業！
// 100% 滑鼠／觸控可玩（支援拉桿、快捷按鈕、也可直接點數字輸入）

const DEX_KEY = 'yangame_career_dex_v1';

const CAREERS = [
  // === Tier 1: 0–39 分（求生打工區 — 只能選 2 個）===
  {
    id: 'dishwasher',
    tier: 1,
    emoji: '🍽️',
    dept: '水下精密部',
    fancyTitle: '精密陶瓷水下作業員',
    realTitle: '洗碗工',
    fancyDesc: '於恆溫液態介質中，運用介面活性劑對高硬度精密陶瓷器皿進行奈米級表面去汙與光學拋光。',
    realDesc: '站在水槽前面戴手套刷盤子，刷到手指像葡萄乾一樣皺！',
    salary: '⭐☆☆☆☆（時薪制，洗越快盤子越多）',
    roast: '別小看這份工作，履歷寫成這樣連外商 HR 都會多看三秒！',
    threeYears: '3 年後：因為盤子洗得太反光，榮升「資深水下陶瓷維護組長」，獲頒黃金菜瓜布一塊！'
  },
  {
    id: 'sweeper',
    tier: 1,
    emoji: '🧹',
    dept: '環境粒子部',
    fancyTitle: '地面粒子動態清除專員',
    realTitle: '掃地清潔工',
    fancyDesc: '負責大面積平面空間之微米級固體懸浮物軌跡歸納與集中式收集作業。',
    realDesc: '拿著掃把跟畚斗，把地上的灰塵跟垃圾掃乾淨！',
    salary: '⭐☆☆☆☆（附贈免費每日萬步健身）',
    roast: '掃地僧在武俠小說裡都是隱藏 BOSS，你其實很有潛力！',
    threeYears: '3 年後：練就單手甩掃把絕技，轉型「高階平面無塵空間總監」！'
  },
  {
    id: 'window-cleaner',
    tier: 1,
    emoji: '🪟',
    dept: '光學介質部',
    fancyTitle: '透明介質光學透射維護師',
    realTitle: '擦玻璃工人',
    fancyDesc: '專精矽酸鹽透明平面之折射率優化，確保自然光源零干擾穿透建築本體。',
    realDesc: '噴上玻璃清潔劑，拿刮刀把窗戶擦到亮晶晶！',
    salary: '⭐⭐☆☆☆（越高的樓層加給越高，心臟要大顆）',
    roast: '每次擦完玻璃，小鳥都會撞上去，這就是專業的證明。',
    threeYears: '3 年後：克服懼高症，成為「高空透明幕牆首席光學顧問」！'
  },
  {
    id: 'flyer',
    tier: 1,
    emoji: '📄',
    dept: '線下增長部',
    fancyTitle: '商業資訊街頭精準投放師',
    realTitle: '路邊發傳單工讀生',
    fancyDesc: '於高人流節點執行線下實體媒體的一對一精準觸及與即時轉化引導。',
    realDesc: '站在捷運站出口微笑說「參考看看喔～」，祈禱不要被無視！',
    salary: '⭐☆☆☆☆（日曬雨淋，練就超強臉皮）',
    roast: '塞傳單的速度練到 0.3 秒一張，路人還沒反應過來手裡就多了三張！',
    threeYears: '3 年後：因為發傳單手速太快，被撲克牌魔術師收為關門弟子！'
  },
  {
    id: 'guard',
    tier: 1,
    emoji: '🔦',
    dept: '邊界安防部',
    fancyTitle: '建築出入口權限控管長',
    realTitle: '社區大樓警衛',
    fancyDesc: '全天候監控物理防火牆通道，執行人員身分核驗與高價值包裹代收調度。',
    realDesc: '坐在警衛室吹冷氣、幫住戶簽收網購包裹、按鐵門開關！',
    salary: '⭐⭐☆☆☆（工作輕鬆，還能順便追劇）',
    roast: '掌握全社區誰買了什麼網拍的最高情報長官，其實很爽！',
    threeYears: '3 年後：記住全棟 300 戶的名字跟寵物，成功當選社區里長伯！'
  },
  {
    id: 'recycler',
    tier: 1,
    emoji: '♻️',
    dept: '永續資源部',
    fancyTitle: '再生固體資源結構分流顧問',
    realTitle: '資源回收分類員',
    fancyDesc: '推動循環經濟核心鏈結，對高分子聚合物與纖維素載體實施高精度分揀。',
    realDesc: '把寶特瓶踩扁、紙箱拆開綁好，分類整理好拿去回收！',
    salary: '⭐⭐☆☆☆（默默累積出一座紙箱小山）',
    roast: '你對地球的貢獻比很多只會開會的人類大太多了！',
    threeYears: '3 年後：靠著精準眼光在回收堆裡撿到絕版公仔，直接賺進第一桶金！'
  },

  // === Tier 2: 40–59 分（差點及格區 — 解鎖 3 個選項）===
  {
    id: 'delivery',
    tier: 2,
    emoji: '🛵',
    dept: '即時物流部',
    fancyTitle: '城市熱能即時物流規劃師',
    realTitle: '美食外送員',
    fancyDesc: '透過動態路徑演算法，在黃金賞味時間內完成高溫餐點的跨區點對點極速配送。',
    realDesc: '騎著機車穿梭大街小巷，把熱騰騰的便當跟珍奶送到客人手上！',
    salary: '⭐⭐⭐☆☆（跑越勤賺越多，雨天加給超香）',
    roast: '你比 Google 地圖還熟哪條巷子不會塞車，真正的城市之王！',
    threeYears: '3 年後：熟悉全城 500 家隱藏美食，開頻道當美食探店網紅大爆紅！'
  },
  {
    id: 'fried-chicken',
    tier: 2,
    emoji: '🍗',
    dept: '熱力烹調部',
    fancyTitle: '高溫油脂分子梅納反應專家',
    realTitle: '鹽酥雞攤炸物師傅',
    fancyDesc: '精準掌控 180°C 液態油脂熱傳導，催化蛋白質與澱粉表層產生黃金酥脆結構。',
    realDesc: '炸雞排、甜不辣、百頁豆腐，問客人「要辣嗎？要不要加蒜頭跟九層塔？」',
    salary: '⭐⭐⭐☆☆（宵夜時段現金收不完）',
    roast: '半夜拯救無數靈魂的偉大職業，記得九層塔多放一點！',
    threeYears: '3 年後：研發出「酥脆不回軟秘方」，加盟店開遍全台夜市！'
  },
  {
    id: 'convenience-store',
    tier: 2,
    emoji: '🏪',
    dept: '零售終端部',
    fancyTitle: '零售終端光學條碼掃描師',
    realTitle: '超商萬能店員',
    fancyDesc: '操作雷射光學辨識儀整合多元支付，並同步處理咖啡萃取、微波熱力學與物流交接。',
    realDesc: '結帳、泡拿鐵、煮茶葉蛋、找包裹、補貨、繳費，一個人當五個人用！',
    salary: '⭐⭐☆☆☆（技能樹點滿，什麼都會做）',
    roast: '超商店員根本是地球上最全能的職業，太空總署都該來挖角！',
    threeYears: '3 年後：練出閉眼 3 秒找到包裹的神技，直接晉升區域加盟大老闆！'
  },
  {
    id: 'boba-tea',
    tier: 2,
    emoji: '🧋',
    dept: '飲品調配部',
    fancyTitle: '植物萃取液態糖冰平衡師',
    realTitle: '手搖飲搖茶店員',
    fancyDesc: '客製化調配單寧酸茶湯、木薯粉圓與蔗糖分子比例，執行高頻率震盪乳化製程。',
    realDesc: '背下「微糖少冰去珍珠加椰果」，瘋狂搖雪克杯練出二頭肌！',
    salary: '⭐⭐☆☆☆（員工福利：每天喝不完的珍奶）',
    roast: '全台灣上班族的續命恩人，沒有你下午三點大家都會當機！',
    threeYears: '3 年後：雙手臂力驚人，自創網美手搖品牌天天大排長龍！'
  },
  {
    id: 'car-wash',
    tier: 2,
    emoji: '🚗',
    dept: '載具美學部',
    fancyTitle: '四輪移動載具高壓水療師',
    realTitle: '洗車美容店員',
    fancyDesc: '運用高壓流體沖刷與高分子聚合物鍍膜技術，還原金屬烤漆鏡面級反光係數。',
    realDesc: '拿高壓水槍噴泡沫、幫車子洗澡打蠟擦亮亮！',
    salary: '⭐⭐⭐☆☆（越貴的跑車收費越漂亮）',
    roast: '天天摸得到保時捷跟法拉利，只是鑰匙不是自己的而已！',
    threeYears: '3 年後：開了自己的頂級汽車鍍膜工作室，預約排到三個月後！'
  },
  {
    id: 'night-market',
    tier: 2,
    emoji: '🏮',
    dept: '夜間商務部',
    fancyTitle: '夜間戶外沉浸式娛樂策展人',
    realTitle: '夜市撈金魚／套圈圈老闆',
    fancyDesc: '於高密度夜間市集建置實體機率互動裝置，提供民眾低門檻高刺激之多巴胺體驗。',
    realDesc: '在夜市擺攤喊「來喔～一百塊一桶圈圈，套中大娃娃直接帶回家！」',
    salary: '⭐⭐⭐☆☆（連假週末直接數錢數到手軟）',
    roast: '大家永遠覺得差一公分就套中，然後又掏了一百塊！',
    threeYears: '3 年後：成為夜市主委，連國外觀光客都專程來找你挑戰！'
  },

  // === Tier 3: 60–74 分（安全及格區 — 解鎖 4 個選項）===
  {
    id: 'baker',
    tier: 3,
    emoji: '🥐',
    dept: '烘焙工程部',
    fancyTitle: '碳水化合物高溫發酵工程師',
    realTitle: '麵包甜點師傅',
    fancyDesc: '精準控制酵母菌呼吸作用與烤箱熱輻射曲線，打造外酥內軟的氣孔微結構。',
    realDesc: '揉麵團、烤菠蘿麵包跟可頌，每天整間店香到路人流口水！',
    salary: '⭐⭐⭐☆☆（早起辛苦，但成就感滿滿）',
    roast: '全世界最香的職業，缺點是自己很容易忍不住偷吃變胖！',
    threeYears: '3 年後：研發出超爆漿抹茶生乳包，變成團購界傳說！'
  },
  {
    id: 'barber',
    tier: 3,
    emoji: '✂️',
    dept: '造型雕塑部',
    fancyTitle: '人類角蛋白美學首席雕塑師',
    realTitle: '髮型設計師',
    fancyDesc: '依據顱骨幾何比例，以高碳鋼雙刃器具對頭部角蛋白纖維進行立體層次建構。',
    realDesc: '幫客人剪頭髮、染燙造型，還要邊剪邊聊天不能冷場！',
    salary: '⭐⭐⭐☆☆（技術好、熟客多就能賺很大）',
    roast: '客人永遠說「修一點點就好」，結果剪完每次都像換了顆頭！',
    threeYears: '3 年後：剪髮技術封神，連明星都指定要你操刀！'
  },
  {
    id: 'designer',
    tier: 3,
    emoji: '🎨',
    dept: '視覺架構部',
    fancyTitle: '數位像素視覺情緒架構師',
    realTitle: '美編／平面設計師',
    fancyDesc: '整合色彩心理學與向量幾何排版，將抽象商業需求轉化為高點擊率視覺資產。',
    realDesc: '幫老闆修圖、做海報，然後把檔案存成「最終版_真的最終版_v9.psd」！',
    salary: '⭐⭐⭐☆☆（咖啡喝越多，靈感越爆發）',
    roast: '最常聽到的台詞：「Logo 再放大一點，但要保留留白的感覺喔！」',
    threeYears: '3 年後：打造爆款貼圖與品牌設計，變身自由接案設計大神！'
  },
  {
    id: 'customer-service',
    tier: 3,
    emoji: '🎧',
    dept: '情緒維穩部',
    fancyTitle: '客戶情緒即時安撫分析師',
    realTitle: '客服專員',
    fancyDesc: '透過高情商語音調頻與危機降溫協議，將突發負面反饋轉化為長期品牌忠誠度。',
    realDesc: '戴著耳麥微笑接電話，耐心聽客人抱怨並幫忙解決問題！',
    salary: '⭐⭐⭐☆☆（室內吹冷氣，EQ 練到宇宙級）',
    roast: '修身養性第一名，以後跟誰吵架你都能笑著把對方講到服氣！',
    threeYears: '3 年後：靠著超強溝通力晉升「公關危機處理總監」，年薪翻倍！'
  },
  {
    id: 'ac-tech',
    tier: 3,
    emoji: '❄️',
    dept: '微氣候部',
    fancyTitle: '室內微氣候熱交換維運技師',
    realTitle: '冷氣安裝維修師傅',
    fancyDesc: '掌管冷媒相變循環與室內熱力學平衡，於酷暑中守護人類居家恆溫生態圈。',
    realDesc: '大熱天幫大家裝冷氣、補冷媒、洗濾網，客人看到你就像看到救世主！',
    salary: '⭐⭐⭐⭐☆（夏天忙到炸，收入比想像高超多！）',
    roast: '七八月冷氣壞掉時，你比總裁還受歡迎，電話接到手軟！',
    threeYears: '3 年後：自己開工程行帶團隊，低調買房成為隱形富豪！'
  },
  {
    id: 'breakfast',
    tier: 3,
    emoji: '🥪',
    dept: '晨間補給部',
    fancyTitle: '晨間碳水能量極速補給站長',
    realTitle: '早餐店老闆',
    fancyDesc: '於上午尖峰時段同步執行鐵板熱傳導烹調、記憶力極限挑戰與稱謂社交演算法。',
    realDesc: '一邊煎蛋餅跟蘿蔔糕，一邊大喊「帥哥美女你的大冰奶好囉！」',
    salary: '⭐⭐⭐⭐☆（下午兩點就收攤，時間超自由）',
    roast: '記性比電腦還強，不管誰走進來一律叫帥哥美女就對了！',
    threeYears: '3 年後：蛋餅脆到上新聞，開了超人氣連鎖早午餐店！'
  },

  // === Tier 4: 75–89 分（學霸預備區 — 解鎖 5 個選項）===
  {
    id: 'engineer',
    tier: 4,
    emoji: '💻',
    dept: '系統核心部',
    fancyTitle: '跨平台邏輯錯誤終結者',
    realTitle: '軟體工程師',
    fancyDesc: '以精密抽象演算法編織虛擬世界規則，並與深夜神祕出現的 Bug 展開史詩級對決。',
    realDesc: '每天敲鍵盤寫程式、修 Bug，嘴裡唸著「奇怪，在我電腦上明明會跑啊！」',
    salary: '⭐⭐⭐⭐☆（高薪穩定，但要小心髮際線）',
    roast: '只要把電腦重開機，世界上 80% 的問題都能迎刃而解！',
    threeYears: '3 年後：寫出百萬下載神級 App，實現半退休自由工作！'
  },
  {
    id: 'pilot',
    tier: 4,
    emoji: '✈️',
    dept: '高空航道部',
    fancyTitle: '平流層大型載具精準導航官',
    realTitle: '民航機師',
    fancyDesc: '於三萬英尺高空駕馭雙渦輪噴射系統，精準穿越氣流將數百名旅客安全送達彼岸。',
    realDesc: '穿著超帥制服開大飛機環遊世界，每天看雲海當辦公室風景！',
    salary: '⭐⭐⭐⭐⭐（年薪超高，制服帥度破表）',
    roast: '這份工作的職稱跟本人一樣帥，唯一缺點是要調時差！',
    threeYears: '3 年後：晉升國際線資深機長，護照蓋滿世界各國印章！'
  },
  {
    id: 'dentist',
    tier: 4,
    emoji: '🦷',
    dept: '琺瑯質防護部',
    fancyTitle: '人類口腔琺瑯質首席守護官',
    realTitle: '牙醫師',
    fancyDesc: '於毫米級口腔微觀空間中執行高精密度修復手術，守護人類品嚐美食的終極權利。',
    realDesc: '溫柔地對病人說「嘴巴張大喔，不會痛的～」，然後啟動鑽頭滋滋滋！',
    salary: '⭐⭐⭐⭐⭐（收入頂尖，全家族都搶著找你掛號）',
    roast: '唯一能讓所有大人乖乖躺好不敢亂動的神級職業！',
    threeYears: '3 年後：開了超溫馨無痛牙醫診所，連小朋友都敢笑著來看牙！'
  },
  {
    id: 'architect',
    tier: 4,
    emoji: '🏛️',
    dept: '空間美學部',
    fancyTitle: '三維重力空間結構美學總監',
    realTitle: '建築師',
    fancyDesc: '結合材料力學與光影幾何，將紙上線條化為矗立百年的城市地標與夢想家園。',
    realDesc: '畫設計圖、做迷你建築模型，打造讓人驚嘆的漂亮房子！',
    salary: '⭐⭐⭐⭐☆（作品留名城市，帥氣度滿分）',
    roast: '蓋出來的房子大家都搶著打卡拍照，超有成就感！',
    threeYears: '3 年後：作品榮獲國際建築大獎，邀約從世界各地飛來！'
  },
  {
    id: 'finance',
    tier: 4,
    emoji: '📈',
    dept: '資本趨勢部',
    fancyTitle: '全球資本流動趨勢策略師',
    realTitle: '金融投資分析師',
    fancyDesc: '解析宏觀經濟波動與多維市場曲線，於毫秒之間制定資產配置與風險對沖方案。',
    realDesc: '每天盯著紅紅綠綠的股市 K 線圖，幫大家研究怎麼讓錢滾錢！',
    salary: '⭐⭐⭐⭐⭐（看準趨勢年終獎金領到笑）',
    roast: '親友聚會最常被問的問題：「欸，明天哪支股票會漲？」',
    threeYears: '3 年後：成為財經節目常客，資產配置穩穩翻倍！'
  },
  {
    id: 'vet',
    tier: 4,
    emoji: '🐶',
    dept: '萌寵健康部',
    fancyTitle: '跨物種毛絨夥伴生理修復師',
    realTitle: '獸醫師',
    fancyDesc: '在無語言溝通條件下精準診斷犬貓生理訊號，守護全人類最療癒的毛小孩家族。',
    realDesc: '幫可愛的狗狗貓貓打預防針、看病，順便每天吸爆各種萌寵！',
    salary: '⭐⭐⭐⭐☆（療癒度 100%，毛孩爸媽超感謝你）',
    roast: '雖然偶爾會被貓咪賞巴掌，但看到牠們康復搖尾巴一切都值了！',
    threeYears: '3 年後：開了森林系人氣動物醫院，成為毛孩界最受信賴的名醫！'
  },

  // === Tier 5: 90–100 分（傳說滿分區 — 6 個選項全解鎖！）===
  {
    id: 'astronaut',
    tier: 5,
    emoji: '🚀',
    dept: '星際探索部',
    fancyTitle: '近地軌道微重力實驗執行長',
    realTitle: '太空人',
    fancyDesc: '突破地球引力束縛，於無重力太空站執行尖端宇宙觀測與星際生存實驗。',
    realDesc: '搭火箭飛上外太空漂浮、從窗戶俯瞰整個藍色地球！',
    salary: '⭐⭐⭐⭐⭐（人類史上最酷的夢想職業！）',
    roast: '連上班通勤都是坐火箭，同學會上根本沒人敢跟你比！',
    threeYears: '3 年後：成為月球基地首批先鋒隊長，名字直接寫進歷史課本！'
  },
  {
    id: 'ai-scientist',
    tier: 5,
    emoji: '🤖',
    dept: '未來智慧部',
    fancyTitle: '次世代神經網路造物架構師',
    realTitle: '頂尖 AI 科學家',
    fancyDesc: '設計超大規模類腦運算模型，賦予矽基晶片推理、創造與理解萬物的智慧火花。',
    realDesc: '訓練超聰明的人工智慧，帶領全人類衝向科幻電影般的未來！',
    salary: '⭐⭐⭐⭐⭐（科技巨頭拿著支票排隊搶人）',
    roast: '你訓練出來的 AI 幫你寫完報告，你就可以提早下班喝抹茶了！',
    threeYears: '3 年後：發表的論文改變全世界，榮獲國際頂尖科學大獎！'
  },
  {
    id: 'ceo',
    tier: 5,
    emoji: '👑',
    dept: '帝國決策部',
    fancyTitle: '跨國創新帝國終極決策官',
    realTitle: '科技公司 CEO',
    fancyDesc: '運籌帷幄全球商業版圖，一句話就能引領次世代產品浪潮與市場生態革命。',
    realDesc: '當大公司的最高老闆，開發表會時全場掌聲雷動！',
    salary: '⭐⭐⭐⭐⭐（身價破億，黑卡刷不完）',
    roast: '記得給員工多放幾天假，順便發超豐厚年終獎金喔老闆！',
    threeYears: '3 年後：公司成功上市敲鐘，登上時代雜誌封面人物！'
  },
  {
    id: 'michelin-chef',
    tier: 5,
    emoji: '👨‍🍳',
    dept: '味蕾藝術部',
    fancyTitle: '分子料理味蕾交響樂指揮家',
    realTitle: '米其林三星主廚',
    fancyDesc: '將頂級季節食材化為盤中藝術品，以精準火候與風味層次征服全球饕客味蕾。',
    realDesc: '端出美到像畫一樣的頂級料理，餐廳訂位要排到明年！',
    salary: '⭐⭐⭐⭐⭐（名利雙收，美食界天花板）',
    roast: '盤子很大、食物小小一口，但吃下去會感動到流眼淚！',
    threeYears: '3 年後：在全球三大洲開設旗艦餐廳，成為美食傳奇大師！'
  },
  {
    id: 'marine-scientist',
    tier: 5,
    emoji: '🐙',
    dept: '深海探索部',
    fancyTitle: '深淵未知生物圈探險領航員',
    realTitle: '深海探險科學家',
    fancyDesc: '駕馭深海潛艇深入馬里亞納海溝，發掘未知發光物種與地球最古老的海洋祕密。',
    realDesc: '坐潛水艇去海底世界探險，每天跟鯨魚、發光水母當鄰居！',
    salary: '⭐⭐⭐⭐⭐（國家級研究經費，冒險指數爆表）',
    roast: '發現新品種深海萌物時，還可以用自己的名字替牠命名！',
    threeYears: '3 年後：發現超可愛深海新品種，拍成紀錄片風靡全球！'
  },
  {
    id: 'landlord',
    tier: 5,
    emoji: '🏠',
    dept: '資產自由部',
    fancyTitle: '不動產現金流永續管理主席',
    realTitle: '終極包租公／包租婆',
    fancyDesc: '掌管黃金地段複合式空間資產，實現全自動月度被動現金流與人生時間絕對主權。',
    realDesc: '每天睡到自然醒，穿拖鞋拿一串鑰匙收房租，想去哪玩就去哪玩！',
    salary: '⭐⭐⭐⭐⭐（財富自由天花板，羨煞全宇宙）',
    roast: '考這麼高分最後選擇快樂躺平，這才是真正的人生智慧啊！',
    threeYears: '3 年後：又多買了兩棟海景民宿，過著天天吃下午茶的神仙生活！'
  }
];

const TIER_META = [
  { tier: 1, minScore: 0,  maxScore: 39,  slots: 2, label: '求生打工區', badge: '💀 選擇超有限', color: '#E05A5A', bg: '#FFF0F0', comment: (s) => s === 0 ? '0 分？！老師已經在旁邊深呼吸了…' : s < 20 ? '考卷背面是不是完全沒翻開？！' : '分數偏低，系統只能幫你配對最硬核的基礎職缺…' },
  { tier: 2, minScore: 40, maxScore: 59,  slots: 3, label: '差點及格區', badge: '😅 再努力一點', color: '#D97724', bg: '#FFF6E8', comment: (s) => s === 59 ? '59 分！就差 1 分及格，心痛到無法呼吸！' : '差一點點就及格了，先從街頭實戰系職業起步吧！' },
  { tier: 3, minScore: 60, maxScore: 74,  slots: 4, label: '安全及格區', badge: '🙂 穩健過關', color: '#2F8A68', bg: '#E8F8F0', comment: () => '及格萬歲！已經有滿多不錯的職業可以挑囉～' },
  { tier: 4, minScore: 75, maxScore: 89,  slots: 5, label: '學霸預備區', badge: '😎 選擇超豐富', color: '#2579A8', bg: '#EAF5FF', comment: () => '很厲害耶！各大熱門高薪行業都向你敞開大門！' },
  { tier: 5, minScore: 90, maxScore: 100, slots: 6, label: '傳說滿分區', badge: '👑 全職業解鎖', color: '#B57A10', bg: '#FFF8DC', comment: (s) => s === 100 ? '滿分 100！！全宇宙的夢幻職業任你隨便挑！' : '超級學霸降臨！全部 6 個職業格子直接全開！' }
];

const LOCK_THRESHOLDS = [0, 0, 40, 60, 75, 90];

function getTierInfo(score) {
  return TIER_META.find((t) => score >= t.minScore && score <= t.maxScore) || TIER_META[0];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadDex() {
  try {
    const raw = localStorage.getItem(DEX_KEY);
    const arr = JSON.parse(raw || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

function saveDex(set) {
  try {
    localStorage.setItem(DEX_KEY, JSON.stringify([...set]));
  } catch {}
}

// Pick `slots` career cards tailored to the player's score tier.
// Low score -> strictly low tier (few choices!).
// Higher score -> guarantees top unlocked tier options + mix of lower tiers (for funny title-trap surprises!).
function rollCareers(score) {
  const info = getTierInfo(score);
  const maxTier = info.tier;
  const count = info.slots;
  const picked = [];
  const usedIds = new Set();

  const addFromTier = (tier, n) => {
    const pool = shuffle(CAREERS.filter((c) => c.tier === tier && !usedIds.has(c.id)));
    for (const item of pool.slice(0, n)) {
      picked.push(item);
      usedIds.add(item.id);
    }
  };

  if (maxTier === 1) {
    // Low score: ONLY 2 Tier-1 jobs!
    addFromTier(1, 2);
  } else if (maxTier === 2) {
    // 3 slots: 2 from Tier 2 + 1 from Tier 1
    addFromTier(2, 2);
    addFromTier(1, 1);
  } else if (maxTier === 3) {
    // 4 slots: 2 from Tier 3 + 1 from Tier 2 + 1 from Tier 1
    addFromTier(3, 2);
    addFromTier(2, 1);
    addFromTier(1, 1);
  } else if (maxTier === 4) {
    // 5 slots: 3 from Tier 4 + 1 from Tier 3 + 1 from Tier 1~2
    addFromTier(4, 3);
    addFromTier(3, 1);
    addFromTier(Math.random() < 0.5 ? 1 : 2, 1);
  } else {
    // Tier 5 (90~100): ALL 6 slots! 3 from Tier 5 + 2 from Tier 4 + 1 funny wildcard from Tier 1~2!
    addFromTier(5, 3);
    addFromTier(4, 2);
    addFromTier(Math.random() < 0.65 ? 1 : 2, 1);
  }

  return { info, cards: shuffle(picked).slice(0, count) };
}

export function mount(container, ctx) {
  let score = 59;
  let dex = loadDex();
  let currentRoll = null;
  let selectedJob = null;
  let showThreeYears = false;
  let showDexModal = false;
  let rollingTimer = null;

  // Sync encyclopedia count to best score if already collected
  if (dex.size > 0 && dex.size > (ctx.getBest(0) || 0)) {
    ctx.setBest(dex.size);
  }

  container.innerHTML = `
    <div id="fc-root" style="position:relative;width:100%;height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#F5F9F1 0%,#ECF4E6 100%);padding:max(58px,calc(env(safe-area-inset-top) + 48px)) 16px 36px;box-sizing:border-box;font-family:var(--font-body);">
      <style>
        #fc-root * { box-sizing: border-box; }
        .fc-wrap { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
        .fc-topbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
        .fc-title-pill { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 999px; background: #fff; border: 2.5px solid #C8DFC2; font-family: var(--font-display); font-size: 16px; font-weight: 700; color: #2E402E; box-shadow: 0 3px 10px rgba(46,64,46,0.08); }
        .fc-dex-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 15px; border-radius: 999px; background: #FFF8E1; border: 2.5px solid #F0C45A; color: #8A5A00; font-family: var(--font-display); font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 3px 0 #E0B243; transition: transform 0.1s; }
        .fc-dex-btn:active { transform: translateY(2px); }

        .fc-paper { background: #FFFDF7; border: 3px solid #C8DFC2; border-radius: 26px; padding: 20px 20px 22px; box-shadow: 0 10px 26px rgba(46,64,46,0.09); position: relative; overflow: hidden; }
        .fc-paper::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 8px; background: repeating-linear-gradient(90deg, #FF8E72 0 24px, #FFD166 24px 48px, #58C4A0 48px 72px); }
        .fc-score-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-top: 4px; }
        .fc-score-badge { display: flex; align-items: baseline; gap: 6px; background: #FFF; border: 3px solid #E8D9C5; border-radius: 20px; padding: 8px 16px; box-shadow: inset 0 2px 6px rgba(0,0,0,0.04); }
        .fc-score-input { width: 92px; border: none; outline: none; background: transparent; font-family: var(--font-display); font-size: 46px; font-weight: 900; text-align: center; line-height: 1; -moz-appearance: textfield; }
        .fc-score-input::-webkit-outer-spin-button, .fc-score-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        .fc-score-unit { font-family: var(--font-display); font-size: 20px; font-weight: 700; color: #7A8B7A; }

        .fc-comment-box { flex: 1; min-width: 200px; display: flex; flex-direction: column; gap: 6px; }
        .fc-tier-tag { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 800; }
        .fc-comment { font-size: 15px; font-weight: 700; color: #3D503D; line-height: 1.45; }
        .fc-slot-meter { display: flex; align-items: center; gap: 6px; margin-top: 2px; font-size: 13px; font-weight: 700; color: #5F735F; }
        .fc-dot { width: 14px; height: 14px; border-radius: 50%; border: 2px solid #C8DFC2; background: #E9F1E6; transition: all 0.18s; }
        .fc-dot.on { background: #4CC39A; border-color: #2B8A68; transform: scale(1.1); }

        .fc-slider-wrap { margin-top: 16px; display: flex; align-items: center; gap: 10px; }
        .fc-step-btn { width: 42px; height: 42px; border-radius: 14px; border: 2.5px solid #C8DFC2; background: #fff; color: #2E402E; font-family: var(--font-display); font-size: 18px; font-weight: 800; cursor: pointer; flex-shrink: 0; box-shadow: 0 3px 0 #C8DFC2; }
        .fc-step-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #C8DFC2; }
        .fc-slider { flex: 1; height: 14px; border-radius: 999px; accent-color: #FF785A; cursor: pointer; touch-action: pan-y; }

        .fc-presets { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; }
        .fc-chip { padding: 7px 12px; border-radius: 999px; border: 2px solid #D3E4CE; background: #F5FAF2; color: #355035; font-size: 13px; font-weight: 700; cursor: pointer; transition: transform 0.1s, background 0.12s; }
        .fc-chip:hover { background: #E6F4E0; }
        .fc-chip:active { transform: scale(0.95); }
        .fc-chip.rand { background: #FFF2E6; border-color: #FFB88C; color: #B84A18; }

        .fc-go-btn { margin-top: 16px; width: 100%; padding: 15px 20px; border-radius: 20px; border: none; background: linear-gradient(180deg, #FF8E72 0%, #F26444 100%); color: #fff; font-family: var(--font-display); font-size: 20px; font-weight: 800; cursor: pointer; box-shadow: 0 5px 0 #C84528, 0 8px 20px rgba(242,100,68,0.28); transition: transform 0.1s; letter-spacing: 0.5px; }
        .fc-go-btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #C84528; }

        .fc-grid-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 4px; }
        .fc-grid-title { font-family: var(--font-display); font-size: 18px; font-weight: 800; color: #2E402E; }
        .fc-grid-sub { font-size: 13px; font-weight: 700; color: #647A64; }

        .fc-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; }
        @media (max-width: 520px) { .fc-cards { grid-template-columns: 1fr 1fr; gap: 10px; } }

        .fc-card { position: relative; background: #FFF; border: 3px solid #C8DFC2; border-radius: 22px; padding: 16px 14px; text-align: left; cursor: pointer; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 5px 0 #D4E6CF; transition: transform 0.14s, border-color 0.14s, box-shadow 0.14s; }
        .fc-card:hover { transform: translateY(-3px); border-color: #FF8E72; box-shadow: 0 8px 0 #F5C3B5; }
        .fc-card:active { transform: translateY(1px); }
        .fc-card.shuffling { animation: fcWiggle 0.18s infinite alternate; pointer-events: none; opacity: 0.85; }
        @keyframes fcWiggle { from { transform: rotate(-1.2deg) scale(0.98); } to { transform: rotate(1.2deg) scale(1.01); } }
        .fc-card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .fc-card-emoji { font-size: 28px; line-height: 1; }
        .fc-card-dept { font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: #EFF7EC; color: #2F7A48; }
        .fc-card-fancy { font-family: var(--font-display); font-size: 17px; font-weight: 800; color: #233323; line-height: 1.3; }
        .fc-card-cta { margin-top: auto; padding-top: 6px; font-size: 12px; font-weight: 800; color: #E86240; display: flex; align-items: center; gap: 4px; }

        .fc-card-locked { background: rgba(235,242,232,0.75); border: 2.5px dashed #BDD0B8; border-radius: 22px; padding: 16px 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 6px; min-height: 132px; color: #7C907C; }
        .fc-card-locked .lk-ico { font-size: 26px; opacity: 0.8; }
        .fc-card-locked .lk-txt { font-size: 13px; font-weight: 800; }
        .fc-card-locked .lk-sub { font-size: 11px; font-weight: 600; opacity: 0.85; }

        .fc-reveal { background: #FFFDF7; border: 3.5px solid #FF9A76; border-radius: 26px; padding: 22px 20px; box-shadow: 0 12px 30px rgba(46,64,46,0.14); animation: fcPopIn 0.28s cubic-bezier(0.2, 1.3, 0.4, 1); display: flex; flex-direction: column; gap: 14px; }
        @keyframes fcPopIn { from { opacity: 0; transform: scale(0.92) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        .fc-rev-head { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .fc-rev-ico { width: 68px; height: 68px; border-radius: 22px; background: #FFF2EC; border: 3px solid #FFBDA8; display: grid; place-items: center; font-size: 38px; flex-shrink: 0; }
        .fc-rev-fancy { font-size: 13px; font-weight: 800; color: #7C8F7C; }
        .fc-rev-real-wrap { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-top: 2px; }
        .fc-rev-real-lbl { font-size: 13px; font-weight: 800; padding: 2px 9px; border-radius: 999px; background: #FF785A; color: #fff; }
        .fc-rev-real { font-family: var(--font-display); font-size: 28px; font-weight: 900; color: #243524; }
        .fc-rev-new { font-size: 12px; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: #FFD166; color: #6B4400; }

        .fc-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        @media (max-width: 560px) { .fc-compare { grid-template-columns: 1fr; } }
        .fc-cmp-box { border-radius: 16px; padding: 12px 14px; font-size: 13.5px; line-height: 1.5; font-weight: 600; }
        .fc-cmp-fancy { background: #F0F8EE; border: 2px solid #C6DFC0; color: #2A4A2E; }
        .fc-cmp-real { background: #FFF2EE; border: 2px solid #FBC7B8; color: #6E2D1E; }
        .fc-cmp-lbl { font-size: 12px; font-weight: 800; margin-bottom: 4px; opacity: 0.85; }

        .fc-meta-box { background: #FFF9E6; border: 2px solid #F2D785; border-radius: 16px; padding: 12px 14px; font-size: 13.5px; color: #5C4308; font-weight: 700; display: flex; flex-direction: column; gap: 6px; }
        .fc-future-box { background: #EEF6FF; border: 2.5px solid #9AC8F5; border-radius: 16px; padding: 13px 15px; font-size: 14px; font-weight: 800; color: #1E4B7A; line-height: 1.5; animation: fcPopIn 0.25s ease; }

        .fc-rev-actions { display: flex; flex-wrap: wrap; gap: 10px; }
        .fc-btn { flex: 1; min-width: 140px; padding: 12px 16px; border-radius: 16px; border: none; font-family: var(--font-display); font-size: 15px; font-weight: 800; cursor: pointer; transition: transform 0.1s; }
        .fc-btn:active { transform: translateY(2px); }
        .fc-btn-blue { background: #4DA3FF; color: #fff; box-shadow: 0 4px 0 #2A78CC; }
        .fc-btn-mint { background: #3FC198; color: #fff; box-shadow: 0 4px 0 #238E6B; }
        .fc-btn-cream { background: #FFF; color: #384E38; border: 2.5px solid #C8DFC2; box-shadow: 0 4px 0 #C8DFC2; }

        .fc-dex-modal { position: fixed; inset: 0; z-index: 80; background: rgba(30,45,30,0.45); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 16px; }
        .fc-dex-card { width: 100%; max-width: 680px; max-height: 84vh; background: #FFFDF7; border: 3px solid #C8DFC2; border-radius: 26px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.22); }
        .fc-dex-head { padding: 16px 20px; background: #EFF7EC; border-bottom: 2px solid #D4E6CF; display: flex; align-items: center; justify-content: space-between; }
        .fc-dex-body { padding: 16px; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 10px; }
        .fc-dex-item { border-radius: 16px; padding: 12px; border: 2px solid #D5E5D0; background: #fff; display: flex; flex-direction: column; gap: 4px; }
        .fc-dex-item.locked { background: #F2F5F0; border-style: dashed; color: #8A9A8A; }
      </style>

      <div class="fc-wrap">
        <div class="fc-topbar">
          <div class="fc-title-pill">🔮 未來職業分配機</div>
          <button id="fc-dex-btn" class="fc-dex-btn" type="button">📚 職業圖鑑 <span id="fc-dex-count">${dex.size}/${CAREERS.length}</span></button>
        </div>

        <section class="fc-paper">
          <div class="fc-score-row">
            <div class="fc-score-badge" title="可直接點數字輸入 0~100">
              <input id="fc-score-input" class="fc-score-input" type="number" min="0" max="100" value="${score}" inputmode="numeric" aria-label="考試分數" />
              <span class="fc-score-unit">分</span>
            </div>
            <div class="fc-comment-box">
              <span id="fc-tier-tag" class="fc-tier-tag"></span>
              <div id="fc-comment" class="fc-comment"></div>
              <div class="fc-slot-meter">
                <span>可選職業數：</span>
                <div id="fc-dots" style="display:flex;gap:5px;"></div>
                <span id="fc-slot-txt"></span>
              </div>
            </div>
          </div>

          <div class="fc-slider-wrap">
            <button id="fc-minus" class="fc-step-btn" type="button" aria-label="減 5 分">-5</button>
            <input id="fc-slider" class="fc-slider" type="range" min="0" max="100" value="${score}" />
            <button id="fc-plus" class="fc-step-btn" type="button" aria-label="加 5 分">+5</button>
          </div>

          <div class="fc-presets">
            <button class="fc-chip" type="button" data-val="12">💀 12 分</button>
            <button class="fc-chip" type="button" data-val="45">😅 45 分</button>
            <button class="fc-chip" type="button" data-val="59">💔 59 分</button>
            <button class="fc-chip" type="button" data-val="68">🙂 68 分</button>
            <button class="fc-chip" type="button" data-val="84">😎 84 分</button>
            <button class="fc-chip" type="button" data-val="100">👑 100 分</button>
            <button id="fc-rand" class="fc-chip rand" type="button">🎲 隨機抽分</button>
          </div>

          <button id="fc-go" class="fc-go-btn" type="button">🔮 揭曉我的未來職業！</button>
        </section>

        <div id="fc-stage"></div>
      </div>

      <div id="fc-dex-modal" class="fc-dex-modal" style="display:none;"></div>
    </div>
  `;

  const scoreInput = container.querySelector('#fc-score-input');
  const sliderEl = container.querySelector('#fc-slider');
  const tierTagEl = container.querySelector('#fc-tier-tag');
  const commentEl = container.querySelector('#fc-comment');
  const dotsEl = container.querySelector('#fc-dots');
  const slotTxtEl = container.querySelector('#fc-slot-txt');
  const stageEl = container.querySelector('#fc-stage');
  const dexBtn = container.querySelector('#fc-dex-btn');
  const dexCountEl = container.querySelector('#fc-dex-count');
  const dexModalEl = container.querySelector('#fc-dex-modal');

  function setScore(val, playTick = false) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
    score = clamped;
    scoreInput.value = String(score);
    sliderEl.value = String(score);
    const info = getTierInfo(score);
    scoreInput.style.color = info.color;
    tierTagEl.textContent = `${info.badge} · ${info.label}`;
    tierTagEl.style.background = info.bg;
    tierTagEl.style.color = info.color;
    commentEl.textContent = info.comment(score);

    dotsEl.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const d = document.createElement('span');
      d.className = `fc-dot${i < info.slots ? ' on' : ''}`;
      dotsEl.appendChild(d);
    }
    slotTxtEl.textContent = `${info.slots} / 6 個`;
    if (playTick) ctx.sound.click();
  }

  function renderCards(shuffling = false) {
    if (!currentRoll) {
      stageEl.innerHTML = `
        <div style="text-align:center;padding:24px 16px;color:#6A806A;font-size:14px;font-weight:700;">
          👆 拖動滑桿或點選分數，再按「揭曉我的未來職業」看看你能選哪些神級頭銜！
        </div>
      `;
      return;
    }

    const { info, cards } = currentRoll;
    const lockedCount = 6 - cards.length;

    let html = `
      <div class="fc-grid-head">
        <div class="fc-grid-title">🎯 ${score} 分可選的未來職業（點一張簽約！）</div>
        <div class="fc-grid-sub">已解鎖 ${cards.length} / 6 格</div>
      </div>
      <div class="fc-cards">
    `;

    cards.forEach((job, idx) => {
      html += `
        <button class="fc-card${shuffling ? ' shuffling' : ''}" type="button" data-idx="${idx}">
          <div class="fc-card-top">
            <span class="fc-card-emoji">${job.emoji}</span>
            <span class="fc-card-dept">${job.dept}</span>
          </div>
          <div class="fc-card-fancy">${job.fancyTitle}</div>
          <div class="fc-card-cta">✍️ 點擊錄取・揭曉真相 →</div>
        </button>
      `;
    });

    for (let i = 0; i < lockedCount; i++) {
      const slotIdx = cards.length + i;
      const req = LOCK_THRESHOLDS[slotIdx] || 90;
      html += `
        <div class="fc-card-locked">
          <div class="lk-ico">🔒</div>
          <div class="lk-txt">分數不足，已鎖定</div>
          <div class="lk-sub">需要 ${req} 分以上才能解鎖！</div>
        </div>
      `;
    }

    html += `</div>`;
    stageEl.innerHTML = html;

    if (!shuffling) {
      stageEl.querySelectorAll('.fc-card').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          const job = cards[idx];
          if (!job) return;
          revealJob(job);
        });
      });
    }
  }

  function revealJob(job) {
    selectedJob = job;
    showThreeYears = false;
    const isNew = !dex.has(job.id);
    if (isNew) {
      dex.add(job.id);
      saveDex(dex);
      dexCountEl.textContent = `${dex.size}/${CAREERS.length}`;
      if (dex.size > (ctx.getBest(0) || 0)) {
        ctx.setBest(dex.size);
      }
    }

    if (job.tier >= 4) {
      ctx.sound.win();
      ctx.scorePop?.(`${job.realTitle}！`, { sub: `${job.emoji} 恭喜錄取高階夢幻職缺！`, theme: 'gold', duration: 1200 });
    } else if (job.tier === 3) {
      ctx.sound.bigEat();
      ctx.scorePop?.(`${job.realTitle}！`, { sub: `${job.emoji} 真相大公開！`, theme: 'mint', duration: 1100 });
    } else {
      ctx.sound.pop();
      ctx.scorePop?.(`其實是…${job.realTitle}！`, { sub: `${job.emoji} 哈哈哈哈哈`, theme: 'coral', duration: 1200 });
    }

    renderReveal(isNew);
  }

  function renderReveal(isNew = false) {
    const job = selectedJob;
    if (!job) return;

    stageEl.innerHTML = `
      <div class="fc-reveal">
        <div class="fc-rev-head">
          <div class="fc-rev-ico">${job.emoji}</div>
          <div style="flex:1;min-width:180px;">
            <div class="fc-rev-fancy">✨ 履歷職稱：${job.fancyTitle}</div>
            <div class="fc-rev-real-wrap">
              <span class="fc-rev-real-lbl">翻譯成人話</span>
              <span class="fc-rev-real">${job.realTitle}</span>
              ${isNew ? '<span class="fc-rev-new">NEW 收錄圖鑑！</span>' : ''}
            </div>
          </div>
        </div>

        <div class="fc-compare">
          <div class="fc-cmp-box fc-cmp-fancy">
            <div class="fc-cmp-lbl">📜 徵才簡章這樣寫</div>
            <div>${job.fancyDesc}</div>
          </div>
          <div class="fc-cmp-box fc-cmp-real">
            <div class="fc-cmp-lbl">😂 實際上你在做的事</div>
            <div>${job.realDesc}</div>
          </div>
        </div>

        <div class="fc-meta-box">
          <div>💰 薪資潛力：${job.salary}</div>
          <div>💬 命運吐槽：${job.roast}</div>
        </div>

        ${showThreeYears ? `<div class="fc-future-box">⏳ ${job.threeYears}</div>` : ''}

        <div class="fc-rev-actions">
          ${!showThreeYears ? `<button id="fc-3yr" class="fc-btn fc-btn-blue" type="button">🎰 看看 3 年後的發展</button>` : ''}
          <button id="fc-back-cards" class="fc-btn fc-btn-cream" type="button">↩️ 看同分數其他選項</button>
          <button id="fc-reroll" class="fc-btn fc-btn-mint" type="button">🔄 換個分數再測！</button>
        </div>
      </div>
    `;

    const btn3yr = stageEl.querySelector('#fc-3yr');
    if (btn3yr) {
      btn3yr.addEventListener('click', () => {
        showThreeYears = true;
        ctx.sound.win();
        ctx.scorePop?.('3 年後大逆轉！', { theme: 'gold', duration: 900 });
        renderReveal(false);
      });
    }

    stageEl.querySelector('#fc-back-cards').addEventListener('click', () => {
      ctx.sound.click();
      selectedJob = null;
      renderCards(false);
    });

    stageEl.querySelector('#fc-reroll').addEventListener('click', () => {
      ctx.sound.click();
      selectedJob = null;
      currentRoll = null;
      renderCards(false);
      container.querySelector('#fc-root').scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function triggerRoll() {
    clearTimeout(rollingTimer);
    selectedJob = null;
    ctx.sound.pop();
    currentRoll = rollCareers(score);
    renderCards(true);

    let ticks = 0;
    const tick = () => {
      ticks += 1;
      if (ticks < 4) {
        ctx.sound.click();
        currentRoll = rollCareers(score);
        renderCards(true);
        rollingTimer = setTimeout(tick, 110);
      } else {
        ctx.sound.bigEat();
        currentRoll = rollCareers(score);
        renderCards(false);
        const info = currentRoll.info;
        ctx.scorePop?.(`${info.slots} 個職業可選！`, {
          sub: info.slots <= 2 ? '分數太低，選擇好少啊 😅' : info.slots === 6 ? '學霸特權！全部解鎖 👑' : '快挑一個最順眼的頭銜！',
          theme: info.slots >= 5 ? 'gold' : info.slots <= 2 ? 'coral' : 'mint',
          duration: 1000
        });
      }
    };
    rollingTimer = setTimeout(tick, 110);
  }

  function renderDexModal() {
    if (!showDexModal) {
      dexModalEl.style.display = 'none';
      return;
    }
    dexModalEl.style.display = 'flex';
    const tierHint = { 1: '0~39分', 2: '40~59分', 3: '60~74分', 4: '75~89分', 5: '90~100分' };
    dexModalEl.innerHTML = `
      <div class="fc-dex-card">
        <div class="fc-dex-head">
          <div style="font-family:var(--font-display);font-size:18px;font-weight:800;color:#2E402E;">📚 未來職業圖鑑（${dex.size} / ${CAREERS.length}）</div>
          <button id="fc-dex-close" type="button" style="border:none;background:#fff;border:2px solid #C8DFC2;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;color:#2E402E;">關閉 ✕</button>
        </div>
        <div class="fc-dex-body">
          ${CAREERS.map((c) => {
            const unlocked = dex.has(c.id);
            if (unlocked) {
              return `
                <div class="fc-dex-item">
                  <div style="display:flex;align-items:center;justify-content:space-between;">
                    <span style="font-size:22px;">${c.emoji}</span>
                    <span style="font-size:11px;font-weight:800;color:#5B785B;background:#EFF7EC;padding:2px 8px;border-radius:999px;">${tierHint[c.tier]}</span>
                  </div>
                  <div style="font-size:13px;font-weight:800;color:#233323;line-height:1.3;">${c.fancyTitle}</div>
                  <div style="font-size:12px;font-weight:800;color:#E86240;">＝ ${c.realTitle}</div>
                </div>
              `;
            }
            return `
              <div class="fc-dex-item locked">
                <div style="font-size:20px;">🔒</div>
                <div style="font-size:13px;font-weight:800;">尚未解鎖</div>
                <div style="font-size:11px;font-weight:700;">試試 ${tierHint[c.tier]} 區間！</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    dexModalEl.querySelector('#fc-dex-close').addEventListener('click', () => {
      showDexModal = false;
      renderDexModal();
    });
  }

  // Event bindings
  sliderEl.addEventListener('input', () => setScore(sliderEl.value, false));
  scoreInput.addEventListener('input', () => {
    if (scoreInput.value === '') return;
    setScore(scoreInput.value, false);
  });
  scoreInput.addEventListener('blur', () => setScore(scoreInput.value, false));

  container.querySelector('#fc-minus').addEventListener('click', () => setScore(score - 5, true));
  container.querySelector('#fc-plus').addEventListener('click', () => setScore(score + 5, true));

  container.querySelectorAll('.fc-chip[data-val]').forEach((btn) => {
    btn.addEventListener('click', () => setScore(Number(btn.dataset.val), true));
  });

  container.querySelector('#fc-rand').addEventListener('click', () => {
    const r = Math.floor(Math.random() * 101);
    setScore(r, true);
    triggerRoll();
  });

  container.querySelector('#fc-go').addEventListener('click', triggerRoll);

  dexBtn.addEventListener('click', () => {
    ctx.sound.click();
    showDexModal = true;
    renderDexModal();
  });

  dexModalEl.addEventListener('click', (e) => {
    if (e.target === dexModalEl) {
      showDexModal = false;
      renderDexModal();
    }
  });

  // Initial render
  setScore(score, false);
  renderCards(false);

  return () => {
    clearTimeout(rollingTimer);
  };
}
