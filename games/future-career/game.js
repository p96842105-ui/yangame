// 未來職業分配機 — 輸入 0~100 分，分數越高選擇越多、稀有好職業機率越高！
// 100% 滑鼠／觸控可玩（支援拉桿、快捷按鈕、也可直接點數字輸入）+ 選完可查看機率表

const DEX_KEY = 'yangame_career_dex_v1';

const RARITY = {
  1: { code: 'N',   name: '普通求生', color: '#7A867A', bg: '#F0F3EF', border: '#C9D3C7', emoji: '⚪' },
  2: { code: 'R',   name: '街頭實戰', color: '#2F8A68', bg: '#E6F7EF', border: '#9CD8BC', emoji: '🟢' },
  3: { code: 'SR',  name: '專業技術', color: '#2579A8', bg: '#E7F4FF', border: '#97CCF5', emoji: '🔵' },
  4: { code: 'SSR', name: '菁英高薪', color: '#8A48C8', bg: '#F4ECFF', border: '#CCA6F5', emoji: '🟣' },
  5: { code: 'UR',  name: '傳說夢幻', color: '#C47E00', bg: '#FFF6D8', border: '#F2C55C', emoji: '🟡' }
};

const CAREERS = [
  // === Tier 1 (N 普通求生 — 10 種) ===
  {
    id: 'dishwasher',
    band: 0,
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
    band: 0,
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
    band: 2,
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
    band: 1,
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
    band: 3,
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
    band: 2,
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
  {
    id: 'cart-herder',
    band: 1,
    tier: 1,
    emoji: '🛒',
    dept: '載具歸位部',
    fancyTitle: '多輪金屬網格載具動態編隊調度師',
    realTitle: '大賣場收手推車工讀生',
    fancyDesc: '負責高容量金屬網格載具之串聯編隊、轉向力學平衡與停車區集中調度。',
    realDesc: '在停車場頂著大太陽，把一整排像火車一樣長的購物推車推回門口！',
    salary: '⭐☆☆☆☆（腿力跟核心肌群練到像運動員）',
    roast: '一次推 20 台推車轉彎不翻車，這操作技術根本秋名山車神！',
    threeYears: '3 年後：手臂肌肉線條太完美，被健身房挖角當核心訓練教練！'
  },
  {
    id: 'toilet-cleaner',
    band: 0,
    tier: 1,
    emoji: '🚽',
    dept: '空間抑菌部',
    fancyTitle: '高頻率接觸白瓷空間抑菌管理師',
    realTitle: '公廁清潔員',
    fancyDesc: '維護都市高頻使用白瓷衛浴設備之抑菌標準，確保公共微空間氣味清新舒適。',
    realDesc: '拿著馬桶刷跟漂白水，把廁所刷到亮晶晶、香噴噴！',
    salary: '⭐⭐☆☆☆（大家最感謝的幕後英雄）',
    roast: '沒有你，全人類出門在外都會陷入絕望，你是真正的城市守護者！',
    threeYears: '3 年後：成為百貨公司五星級廁所評鑑總監，所到之處閃閃發光！'
  },
  {
    id: 'ironing',
    band: 2,
    tier: 1,
    emoji: '👔',
    dept: '織品平整部',
    fancyTitle: '高溫蒸氣紡織品分子平整師',
    realTitle: '洗衣店燙衣服員工',
    fancyDesc: '運用高壓水蒸氣軟化棉質與聚酯纖維氫鍵，精準消除三維織物表面皺褶。',
    realDesc: '拿著重重的蒸氣熨斗，把客人皺巴巴的襯衫燙得平平整整！',
    salary: '⭐⭐☆☆☆（冬天上班超溫暖，夏天練耐熱）',
    roast: '強迫症患者的天堂，把皺襯衫燙平的那一瞬間超療癒！',
    threeYears: '3 年後：研發零皺褶神級燙衣法，連精品西裝品牌都找你合作！'
  },
  {
    id: 'weeder',
    band: 0,
    tier: 1,
    emoji: '🌾',
    dept: '生態除障部',
    fancyTitle: '生態系非目標植物選擇性移除顧問',
    realTitle: '田裡拔草除草工',
    fancyDesc: '執行生態系競爭植物精準移除作業，優化主作物日照與土壤養分吸收率。',
    realDesc: '戴著斗笠蹲在田裡，頂著太陽把雜草一根一根拔乾淨！',
    salary: '⭐☆☆☆☆（免費大自然芬多精＋小麥色健康肌膚）',
    roast: '別人花錢去農場體驗一日農夫，你天天體驗還有錢拿！',
    threeYears: '3 年後：悟出有機種植祕訣，種出超甜水果變成團購爆款！'
  },
  {
    id: 'mascot-suit',
    band: 1,
    tier: 1,
    emoji: '🐻',
    dept: '仿生動力部',
    fancyTitle: '仿生吉祥物高溫密閉艙動力核心',
    realTitle: '大太陽穿布偶裝發糖果工讀生',
    fancyDesc: '於高溫密閉絨毛艙內提供人形動能，執行招手、跳舞與小朋友擊掌互動任務。',
    realDesc: '在 35 度大太陽底下穿超厚熊熊布偶裝，滿頭大汗在街上比愛心！',
    salary: '⭐☆☆☆☆（附贈免費三溫暖暴汗減脂）',
    roast: '裡面熱到懷疑人生，外面小朋友還在拼命拍你的頭說好可愛！',
    threeYears: '3 年後：體力練到像特種部隊，晉升大型主題樂園首席人偶編舞師！'
  },
  {
    id: 'ticket-tear',
    band: 2,
    tier: 1,
    emoji: '🎟️',
    dept: '暗光核驗部',
    fancyTitle: '暗光空間入場憑證微米分離專員',
    realTitle: '電影院門口撕票根工讀生',
    fancyDesc: '於暗光廊道精準核驗入場憑證，並以單手順暢力道完成微米鋸齒線之無損剝離。',
    realDesc: '站在電影院門口微笑說「請走右邊第三廳喔～」，順手把票根撕一半！',
    salary: '⭐☆☆☆☆（上班整天聞爆米花香，冷氣吹到爽）',
    roast: '每天看著大家進去看最新強片，你卻只能在外面聽音效猜劇情！',
    threeYears: '3 年後：光聽觀眾走出來聊天就能寫影評，變成百萬追蹤電影網紅！'
  },
  {
    id: 'traffic-cone',
    band: 1,
    tier: 1,
    emoji: '🚧',
    dept: '陣列定位部',
    fancyTitle: '都市幾何防禦節點空間部署師',
    realTitle: '路邊擺三角錐小弟',
    fancyDesc: '依都市道路安全規範精準計算等距節點，部署高反光橘色錐體防禦矩陣。',
    realDesc: '把一疊重重的橘色三角錐搬下車，一顆一顆排整齊圍起來！',
    salary: '⭐⭐☆☆☆（排得越直，強迫症路人越給你按讚）',
    roast: '整個馬路的交通動線都掌握在你手上，你就是道路結界師！',
    threeYears: '3 年後：成為大型馬拉松與跨年晚會御用動線總監！'
  },
  {
    id: 'elevator-btn',
    band: 3,
    tier: 1,
    emoji: '🛗',
    dept: '垂直運輸部',
    fancyTitle: '垂直重力艙座標輸入調度官',
    realTitle: '百貨公司按電梯專員',
    fancyDesc: '負責高載重鋼索升降艙之精準樓層指令輸入，與出入口安全時間差控管。',
    realDesc: '站在電梯裡面微笑鞠躬問「請問幾樓？」，然後優雅幫大家按按鈕！',
    salary: '⭐⭐☆☆☆（不用曬太陽，每天搭電梯上下班）',
    roast: '手指按按鈕的精準度跟鋼琴家一樣高，永遠不會按錯樓層！',
    threeYears: '3 年後：記憶力點滿，百貨公司 15 層樓所有專櫃位置倒背如流，升任樓管！'
  },
  {
    id: 'megaphone',
    band: 2,
    tier: 1,
    emoji: '📣',
    dept: '聲波促銷部',
    fancyTitle: '線下高頻率聲波場域影響力執行官',
    realTitle: '大賣場喊「跳樓大拍賣」叫賣員',
    fancyDesc: '運用丹田共鳴與手持擴音裝置，對半徑五十公尺內消費者實施節奏型聽覺轟炸。',
    realDesc: '拿著大聲公在門口狂喊「最後三天！買一送一！錯過再等一年喔！」',
    salary: '⭐⭐☆☆☆（肺活量練到可以直接去唱高音歌劇）',
    roast: '喊到連對面巷子的阿嬤都知道今天衛生紙特價 99 元！',
    threeYears: '3 年後：靠著超有魔性的叫賣聲轉戰直播帶貨，一小時賣空倉庫！'
  },
  {
    id: 'plastic-bag',
    band: 1,
    tier: 1,
    emoji: '🛍️',
    dept: '薄膜展開部',
    fancyTitle: '輕量級高分子載體結構展開技師',
    realTitle: '結帳台幫忙裝塑膠袋小幫手',
    fancyDesc: '克服靜電吸附物理阻力，在兩秒內將超薄高分子袋體展開並完成商品幾何堆疊。',
    realDesc: '站在收銀台旁邊搓半天把黏在一起的塑膠袋打開，幫客人把東西裝進去！',
    salary: '⭐☆☆☆☆（冬天手太乾的時候難度直接變地獄級）',
    roast: '永遠記得先把硬的放下面、雞蛋跟麵包放最上面，你是裝袋界俄羅斯方塊王！',
    threeYears: '3 年後：空間堆疊能力封神，被跨國物流公司挖角當貨櫃裝載顧問！'
  },
  {
    id: 'pool-leaves',
    band: 0,
    tier: 1,
    emoji: '🏊',
    dept: '水面攔截部',
    fancyTitle: '開放式藍海載體雜質攔截執行官',
    realTitle: '游泳池撈樹葉工讀生',
    fancyDesc: '手持長柄纖維濾網巡弋碧藍水面，即時打撈外來枯葉與落花以維持水質清澈。',
    realDesc: '拿著長長的撈網走在泳池邊，把飄在水面上的落葉跟小蟲子撈起來！',
    salary: '⭐☆☆☆☆（畫面看起來超像在度假，超 chill）',
    roast: '風一吹樹葉又掉下來，這是一份永遠不會失業的永續工作！',
    threeYears: '3 年後：順便考到救生員執照，變成渡假村海灘池畔首席管理員！'
  },
  {
    id: 'freezer-ice',
    band: 0,
    tier: 1,
    emoji: '🧊',
    dept: '低溫除障部',
    fancyTitle: '負溫環境固態水分子晶格清除師',
    realTitle: '超商幫冰箱鏟厚冰霜工讀生',
    fancyDesc: '於零下環境中以物理刮刀移除凝結水分子晶體，恢復商用冷凍設備最高熱交換效率。',
    realDesc: '拿著塑膠小鏟子對著冰櫃裡厚到像冰山的白霜狂敲狂鏟！',
    salary: '⭐☆☆☆☆（夏天做這份工作根本免費吹極地冷氣）',
    roast: '一鏟下去整片大冰塊掉下來的那一刻，爽感比捏泡泡紙還強十倍！',
    threeYears: '3 年後：鏟冰鏟出藝術感，轉行當飯店宴會廳頂級冰雕大師！'
  },
  {
    id: 'lights-off',
    band: 0,
    tier: 1,
    emoji: '💡',
    dept: '節能終端部',
    fancyTitle: '夜間建築立面光能終止執行長',
    realTitle: '下班最後一個關電燈的工讀生',
    fancyDesc: '於每日營運結束後巡檢全區照明迴路，執行精準斷電協議以達成企業淨零碳排目標。',
    realDesc: '等大家全部走光，一個人摸黑把整層樓的電燈開關啪啪啪全部關掉再鎖門！',
    salary: '⭐☆☆☆☆（關完最後一盞燈要以百米衝刺跑向電梯）',
    roast: '每次關完燈背後都覺得涼涼的，練就全世界最快的百米起跑速度！',
    threeYears: '3 年後：靠著超準時的節能管理，成為整棟智慧大樓的能源總管！'
  },
  {
    id: 'bike-pump',
    band: 1,
    tier: 1,
    emoji: '🚲',
    dept: '胎壓補給部',
    fancyTitle: '非動力載具環形氣室壓力校準師',
    realTitle: '腳踏車行幫忙打氣小弟',
    fancyDesc: '運用往復式活塞壓縮空氣，精準校準橡膠環形氣室磅數以降低滾動摩擦係數。',
    realDesc: '幫路過沒氣的腳踏車插上打氣筒，上下狂壓幫輪胎打飽氣！',
    salary: '⭐☆☆☆☆（免費練出超壯二頭肌跟核心力量）',
    roast: '按一下輪胎就知道缺幾磅氣，雙手自帶高精密壓力感測器！',
    threeYears: '3 年後：學會修遍所有高階公路車，自己開了人氣單車咖啡廳！'
  },
  {
    id: 'sweet-potato',
    band: 2,
    tier: 1,
    emoji: '🍠',
    dept: '熱力轉化部',
    fancyTitle: '低溫轉化碳水化合物熱輻射均勻師',
    realTitle: '路邊翻烤地瓜小幫手',
    fancyDesc: '於紅外線炭火爐中定時翻轉澱粉塊莖，催化麥芽糖慢速滲出至金黃焦香狀態。',
    realDesc: '戴著厚手套幫鐵桶裡冒煙的地瓜一顆一顆翻面，聞到肚子超餓！',
    salary: '⭐⭐☆☆☆（冬天手超暖，賣不完還能帶回家當宵夜）',
    roast: '冬天寒流來時，你是整條街上大家最想靠近的溫暖太陽！',
    threeYears: '3 年後：烤出流心蜜地瓜絕技，冬天排隊人潮繞街角兩圈！'
  },
  {
    id: 'bench-tester',
    band: 0,
    tier: 1,
    emoji: '🪑',
    dept: '人體工學部',
    fancyTitle: '戶外休憩節點熱舒適度長駐觀測員',
    realTitle: '公園長椅發呆測溫員',
    fancyDesc: '以人體恆溫系統實測戶外木質休憩設施之日照熱度、舒適度與松鼠干擾係數。',
    realDesc: '其實就是坐在公園長椅上放空吹風看鴿子，順便確認椅子會不會太燙！',
    salary: '⭐☆☆☆☆（薪水超微薄，但壓力指數直接歸零）',
    roast: '考低於 10 分抽到這份工作，其實某種程度上算是另類財富自由吧？！',
    threeYears: '3 年後：發呆時靈光一閃寫出暢銷療癒散文集，變成慢活哲學家！'
  },

  {
    id: 'brick-mover',
    band: 0,
    tier: 1,
    emoji: '🧱',
    dept: '空間位移部',
    fancyTitle: '耐高溫固化長方體材料空間位移工程師',
    realTitle: '工地搬磚小弟',
    fancyDesc: '執行高密度燒結矽酸鹽方塊之跨樓層垂直傳輸作業，奠定現代都市建築基礎結構。',
    realDesc: '頂著大太陽一疊一疊把重得要死的紅磚扛上樓，扛到肩膀紅腫快脫臼！',
    salary: '⭐☆☆☆☆（附贈免費鋼鐵背肌與日光浴）',
    roast: '履歷寫「耐高溫固化長方體材料空間位移工程師」，連獵頭都想挖角你！',
    threeYears: '3 年後：力氣大到單手扛水泥，成功升任工地最受敬重的王牌師傅！'
  },
  {
    id: 'fry-cook-junior',
    band: 0,
    tier: 1,
    emoji: '🍟',
    dept: '茄科熱力部',
    fancyTitle: '全球第三大茄科作物高熱切分執行師',
    realTitle: '速食店站油鍋炸薯條工讀生',
    fancyDesc: '精準監控馬鈴薯條狀結構於 175°C 熱油中之膨脹曲線，並即時灑落氯化鈉結晶。',
    realDesc: '逼逼叫一聲就把薯條籃撈起來甩油、撒鹽、裝袋，全身永遠一股炸油味！',
    salary: '⭐☆☆☆☆（下班坐捷運旁邊的人就知道你在哪打工）',
    roast: '全世界最香但也最容易被熱油噴到手背的職缺，鹽巴記得撒均勻！',
    threeYears: '3 年後：聽逼逼聲的反應速度超越職業電競選手，當上店裡排班值班經理！'
  },
  {
    id: 'netcafe-noodle',
    band: 0,
    tier: 1,
    emoji: '🍜',
    dept: '熱能終端部',
    fancyTitle: '分散式娛樂終端暨高熱能液態補給總監',
    realTitle: '網咖幫客人開機煮泡麵小弟',
    fancyDesc: '同步管理數十台高效能運算終端之網路延遲，並即時提供高熱量液態麵食補給。',
    realDesc: '半夜一邊幫打輸發火的客人重開機、擦黏黏的鍵盤，一邊衝進廚房幫他泡維力炸醬麵加蛋！',
    salary: '⭐☆☆☆☆（作息日夜顛倒，黑眼圈直接升級煙燻妝）',
    roast: '你煮的網咖泡麵加蛋加貢丸，比外面一碗兩百塊的拉麵還要香！',
    threeYears: '3 年後：靠著半夜煮泡麵絕技，自己開了一間超人氣宵夜泡麵吧！'
  },
  {
    id: 'receipt-stamp',
    band: 0,
    tier: 1,
    emoji: '🔖',
    dept: '憑證印記部',
    fancyTitle: '商業憑證授權認證執行專員',
    realTitle: '發票兌換台狂蓋「已領取」印章工讀生',
    fancyDesc: '以等速往復手臂動能將高分子油墨印記精準壓印於紙質交易憑證空白區域。',
    realDesc: '坐在小櫃檯前面「咚、咚、咚」一天蓋八百個紅色印章，蓋到手腕肌腱發炎！',
    salary: '⭐☆☆☆☆（人生第一次覺得蓋章蓋到像機器人）',
    roast: '如果蓋歪了蓋到條碼上面，客人跟主管都會用關愛的眼神看著你！',
    threeYears: '3 年後：蓋章精準度到達毫米級，轉職銀行行員手速全分行第一！'
  },
  {
    id: 'peel-garlic',
    band: 0,
    tier: 1,
    emoji: '🧄',
    dept: '植萃前處部',
    fancyTitle: '刺激性鱗莖植物外膜人工剝離技師',
    realTitle: '小吃攤蹲後場整天剝大蒜工讀生',
    fancyDesc: '在不破壞內部蒜素結構之前提下，徒手將數公斤辛香鱗莖之外層纖維薄膜徹底剝除。',
    realDesc: '蹲在小板凳上剝兩大麻布袋的大蒜，剝到十根指甲縫全都是辣到刺痛的大蒜味！',
    salary: '⭐☆☆☆☆（洗三天肥皂，睡覺還聞得到自己手指有蒜香）',
    roast: '以後吸血鬼看到你不用拿十字架，直接舉雙手就能把他燻退！',
    threeYears: '3 年後：學會一秒震飛蒜皮的隱藏技巧，變成中央廚房備料傳奇！'
  },
  {
    id: 'bubble-wrap-pack',
    band: 0,
    tier: 1,
    emoji: '🫧',
    dept: '緩衝封裝部',
    fancyTitle: '氣墊緩衝薄膜手動撕扯與防撞封裝員',
    realTitle: '網拍倉庫狂拉泡泡紙包貨小幫手',
    fancyDesc: '精算易碎商品表面積並部署均勻空氣囊袋防護層，確保跨區物流零碰撞損傷。',
    realDesc: '整天對著巨型泡泡紙捲「滋～刷！」狂纏膠帶，纏到連自己頭髮都黏住膠帶！',
    salary: '⭐☆☆☆☆（雙11跟618直接變成無情包貨機器）',
    roast: '規定不能偷偷捏泡泡紙，但你每天都還是忍不住偷偷捏破兩顆！',
    threeYears: '3 年後：雙手封箱快到像閃電，連膠帶斷點都能閉眼用牙齒精準咬斷！'
  },
  {
    id: 'umbrella-bag',
    band: 0,
    tier: 1,
    emoji: '🌂',
    dept: '入口防禦部',
    fancyTitle: '氣候異常應變建築入口防禦官',
    realTitle: '百貨公司門口幫客人套雨傘塑膠套工讀生',
    fancyDesc: '於暴雨天候在建築防線執行滴水載具即時包覆作業，守護大理石地磚摩擦係數。',
    realDesc: '下雨天站在門口吹風，彎腰把濕答答的雨傘一隻一隻塞進塑膠套裡，鞋子全濕透！',
    salary: '⭐☆☆☆☆（天氣越爛你越忙，出太陽反而閒到發慌）',
    roast: '你每天最真心的願望就是希望全台灣的雲都飄去別的地方！',
    threeYears: '3 年後：因為永遠面帶微笑招呼客人，被百貨公司升為門面服務組長！'
  },
  {
    id: 'hotel-sheet',
    band: 0,
    tier: 1,
    emoji: '🛏️',
    dept: '織品張力部',
    fancyTitle: '平面純棉紡織品四角張力繃緊專員',
    realTitle: '旅館房務整天彎腰拉床單員工',
    fancyDesc: '克服地心引力與巨大床墊摩擦阻力，將純白棉布四邊精準嵌合出鏡面級緊緻折角。',
    realDesc: '一天要換 20 間房的被套跟床單，甩到滿頭大汗、腰酸到晚上根本不敢翻身！',
    salary: '⭐☆☆☆☆（手速必須快到一間房 15 分鐘內清空！）',
    roast: '每次把超重床墊抬起來塞床單的那一秒，感覺自己都在參加舉重奧運！',
    threeYears: '3 年後：甩床單平整到像五星級飯店示範影片，當上房務主管！'
  },
  {
    id: 'gum-scraper',
    band: 0,
    tier: 1,
    emoji: '🪥',
    dept: '聚合物部',
    fancyTitle: '公共路面彈性聚合物結晶鏟除師',
    realTitle: '拿小鐵鏟蹲地上摳口香糖清潔工',
    fancyDesc: '運用高碳鋼微刃與物理槓桿原理，將長期黏著於柏油與石板之膠質異物徹底剝離。',
    realDesc: '蹲在人來人往的大馬路邊，拿著小鏟子拼命刮黏死在地上的黑色口香糖殘渣！',
    salary: '⭐☆☆☆☆（每刮掉一顆，都在替全人類的鞋底積陰德）',
    roast: '如果抓到是誰亂吐口香糖，你一定會想遞給他一把小鏟子一起蹲！',
    threeYears: '3 年後：手眼協調超強，意外發現自己超適合去當化石修復師！'
  },
  {
    id: 'label-peeler',
    band: 0,
    tier: 1,
    emoji: '🏷️',
    dept: '黏著對齊部',
    fancyTitle: '平面情報載體水平零誤差部署師',
    realTitle: '倉庫整天幫商品貼「特價 99 元」貼紙工讀生',
    fancyDesc: '於高速人工流水線中精準維持標籤水平角度零誤差，完成價格情報物理部署。',
    realDesc: '坐著連續貼了五千張橘色「特價」貼紙，貼到晚上作夢都在撕背膠！',
    salary: '⭐☆☆☆☆（眼睛快花掉、大拇指指紋都要被磨平了）',
    roast: '只要有一張貼歪了 5 度，強迫症同事就會在背後默默嘆一口氣！',
    threeYears: '3 年後：對齊功力到達印刷機等級，開了自己的文創貼紙設計工作室！'
  },

  {
    id: 'litter-scoop',
    band: 0,
    tier: 1,
    emoji: '💩',
    dept: '微粒回收部',
    fancyTitle: '超低溫生物代謝物動態移除師',
    realTitle: '寵物店鏟貓砂撿便工讀生',
    fancyDesc: '定期偵測生態沙盆中胺基酸副產物結晶，以多孔篩網執行高效率分層分離作業。',
    realDesc: '戴著兩層手套蹲在貓砂盆前，一邊閉氣一邊把結塊的便便跟尿塊鏟起來！',
    salary: '⭐☆☆☆☆（附贈終身免疫各種異味技能）',
    roast: '每天面對 30 隻主子的黃金產出，你的鼻子早已看破紅塵。',
    threeYears: '3 年後：學會用貓咪大便的形狀判斷牠心情好不好，變成貓界健康顧問！'
  },
  {
    id: 'trash-stomper',
    band: 0,
    tier: 1,
    emoji: '🗑️',
    dept: '空間降維部',
    fancyTitle: '非結構性固體廢棄物人工壓縮技師',
    realTitle: '餐廳後場踩扁垃圾袋小弟',
    fancyDesc: '運用人體重力加速度將多孔混合廢棄物體積縮減 60%，極大化回收桶空間利用率。',
    realDesc: '站在滿出來的垃圾桶上面瘋狂用力踩，祈禱垃圾袋不要在腳底破掉！',
    salary: '⭐☆☆☆☆（鞋子永遠洗不掉淡淡的酸味）',
    roast: '最刺激的極限運動：垃圾袋隨時會爆開噴到你小腿！',
    threeYears: '3 年後：練出驚人平衡感與鐵鞋神功，沒人敢跟你搶最後一袋垃圾！'
  },
  {
    id: 'wd40-sprayer',
    band: 1,
    tier: 1,
    emoji: '🧴',
    dept: '聲學潤滑部',
    fancyTitle: '大型金屬輪軸高頻摩擦靜音保養員',
    realTitle: '幫生鏽手推車噴潤滑油小幫手',
    fancyDesc: '針對旋轉軸承異常分貝來源進行精準油膜噴塗，全面優化空間移動靜音體驗。',
    realDesc: '拿著一罐 WD-40 追著吱吱叫的推車輪子跟鐵門狂噴！',
    salary: '⭐☆☆☆☆（噴完手上油膩膩，洗三次肥皂還滑滑的）',
    roast: '聲音聽起來超像特務，其實你只是在幫阿伯的鐵門止叫！',
    threeYears: '3 年後：光聽聲音就能判斷哪顆螺絲鬆了，成為整棟大樓最強維護王！'
  },
  {
    id: 'queue-sign',
    band: 1,
    tier: 1,
    emoji: '🪧',
    dept: '動線吞吐部',
    fancyTitle: '商業大樓高密度人員垂直吞吐引導員',
    realTitle: '百貨公司舉「電梯已滿」牌子工讀生',
    fancyDesc: '於垂直交通尖峰時段動態評估載重閾值，即時發布分流指引以降低擁擠焦慮。',
    realDesc: '站在電梯口微笑舉牌喊「不好意思滿囉～請搭下一班！」，手臂舉到快抽筋！',
    salary: '⭐☆☆☆☆（一天重複喊 500 遍同一句台詞）',
    roast: '明明看到後面還有空間，還是得微笑喊「滿囉」承受客人殺人的眼神！',
    threeYears: '3 年後：練出超強氣場，只要你一舉牌大家自動排隊不敢亂插！'
  },
  {
    id: 'box-breaker',
    band: 2,
    tier: 1,
    emoji: '📦',
    dept: '幾何解構部',
    fancyTitle: '三維瓦楞封裝結構降維解構官',
    realTitle: '倉庫整天拆快遞紙箱工讀生',
    fancyDesc: '手持精密單刃工具瓦解六面瓦楞結構，將三維立體封裝瞬間降維成平面堆疊矩陣。',
    realDesc: '拿著美工刀「刷！刷！」劃開幾百個紙箱，手指被紙邊割到貼滿 OK 繃！',
    salary: '⭐☆☆☆☆（紙箱割手的痛，只有做過的人才懂）',
    roast: '你拆過一萬個包裹，可惜裡面沒有一個是寄給你的！',
    threeYears: '3 年後：拆紙箱快到有殘影，成為物流中心傳說級「紙箱終結者」！'
  },
  {
    id: 'feather-duster',
    band: 2,
    tier: 1,
    emoji: '🪶',
    dept: '微塵動態部',
    fancyTitle: '室內微塵靜電吸附纖維揮舞師',
    realTitle: '賣場拿雞毛撢子掃灰塵小幫手',
    fancyDesc: '運用天然羽毛與靜電場交互作用，對展示型高價值表面執行無接觸式浮塵剝離。',
    realDesc: '整天拿著一把雞毛撢子在沙發跟櫃子上甩來甩去，灰塵飛滿臉狂打噴嚏！',
    salary: '⭐☆☆☆☆（過敏兒慎入，衛生紙包到飽）',
    roast: '其實灰塵沒有消失，它只是從這張桌子搬家到另一張桌子而已！',
    threeYears: '3 年後：雙手揮動優雅到像指揮交響樂，客人還以為你在表演藝術！'
  },
  {
    id: 'foodcourt-bussing',
    band: 3,
    tier: 2,
    emoji: ' trays'.replace(' trays', '🍽️'),
    dept: '液態回收部',
    fancyTitle: '多層平面載具動態平衡與回收總管',
    realTitle: '美食街端盤子收廚餘服務生',
    fancyDesc: '高速穿梭於高翻桌率場域，精準執行多層托盤平衡搬運與複合殘餘物分類清運。',
    realDesc: '端著又重又晃的托盤收走喝剩的湯跟骨頭，還要蹲著擦客人打翻的奶茶！',
    salary: '⭐⭐☆☆☆（手腕跟小腿練到比運動員還強）',
    roast: '最怕客人端一半把碗疊成比薩斜塔，你走一步心臟停一拍！',
    threeYears: '3 年後：單手端 8 個盤子穩如泰山，轉職飯店宴會廳領班！'
  },
  {
    id: 'self-checkout',
    band: 3,
    tier: 2,
    emoji: '🧾',
    dept: '終端安撫部',
    fancyTitle: '無人化光學感測終端危機協調官',
    realTitle: '站在自助結帳機旁一直說「請再掃一次」的店員',
    fancyDesc: '擔任人類與光學感測系統間的情感橋梁，即時介入「未知物品在打包區」之危機。',
    realDesc: '機器每 30 秒就逼逼叫紅燈，你得立刻小跑步過去刷卡解鎖：「不好意思再掃一次～」',
    salary: '⭐⭐☆☆☆（機器號稱自動化，結果你比人工結帳還累！）',
    roast: '機器一直對客人大喊「請移走未刷商品」，最後被罵的卻都是你！',
    threeYears: '3 年後：閉著眼睛都知道哪個條碼會掃不過，變成超商科技排障大神！'
  },
  {
    id: 'night-flagger',
    band: 4,
    tier: 2,
    emoji: '🦺',
    dept: '夜間安全部',
    fancyTitle: '高速通行道夜間螢光安全警示體',
    realTitle: '半夜站在工地旁揮指揮棒的舉旗工',
    fancyDesc: '披掛高反射光學纖維，於深夜交通節點以等速週期性揮動光柱守護施工場域安全。',
    realDesc: '穿著反光背心吹冷風站通宵，拿著紅燈棒揮到手快廢掉、蚊子一直飛進嘴裡！',
    salary: '⭐⭐☆☆☆（大夜班有微薄加給，但生理時鐘完全壞掉）',
    roast: '整條馬路空蕩蕩半台車都沒有，老闆還是規定你要一直揮！',
    threeYears: '3 年後：白天睡覺晚上精神超好，成功轉型夜間自由接案設計師！'
  },
  {
    id: 'lint-shaver',
    band: 4,
    tier: 2,
    emoji: '🧶',
    dept: '微距纖維部',
    fancyTitle: '纖維表面熵增微粒精準去除師',
    realTitle: '二手衣店整天幫毛衣剃毛球店員',
    fancyDesc: '操作高轉速微距刀網精準刮除纖維表面熵增結球，重塑衣料出廠級平滑手感。',
    realDesc: '拿著吱吱響的除毛球機對著幾十件起毛球的舊毛衣刮一整天，刮到手指發麻！',
    salary: '⭐⭐☆☆☆（安靜吹冷氣，但眼睛快看到脫窗）',
    roast: '看到一整顆圓圓的毛球被吸進去的那一秒，莫名有點上癮！',
    threeYears: '3 年後：眼光超毒辣，靠二手古着翻新在網路上開小店賺大錢！'
  },
  {
    id: 'meeting-cleanup',
    band: 5,
    tier: 2,
    emoji: '🍱',
    dept: '戰略撤離部',
    fancyTitle: '高階決策空間會後資源歸零執行官',
    realTitle: '幫主管收便當盒跟擦白板的菜鳥助理',
    fancyDesc: '於高階決策會議結束後十分鐘內完成空間淨空、殘餘液體處理與白板歸零重置。',
    realDesc: '開完會大家拍拍屁股走人，只有你留下來收 15 個油膩便當盒跟喝剩的珍奶杯！',
    salary: '⭐⭐☆☆☆（什麼雜事都要做，順便練就超強讀空氣能力）',
    roast: '主管說「這是很好的磨練」，其實只是懶得自己把便當盒丟掉！',
    threeYears: '3 年後：偷聽了三年高層開會，實力大增直接跳槽去當專案經理！'
  },
  {
    id: 'crowd-buffer',
    band: 5,
    tier: 2,
    emoji: ' Megaphone'.replace(' Megaphone', '🚧'),
    dept: '動能緩衝部',
    fancyTitle: '高密度動能場域安全邊界構築官',
    realTitle: '演唱會門口擋人喊「不要推」的工讀生',
    fancyDesc: '於高情緒密度場域構築人肉安全防線，即時吸收突發人群推擠動能並降溫衝突。',
    realDesc: '雙手張開站在鐵欄杆旁邊大喊「排好隊！不要推！」，結果背後一直被擠到快扁掉！',
    salary: '⭐⭐☆☆☆（可以免費聽兩秒彩排，但整場都要背對舞台）',
    roast: '偶像在後面唱歌全場尖叫，你只能在門口盯著地面大喊「黃線後退！」',
    threeYears: '3 年後：抗壓性點到滿格，成為大型音樂祭活動執行總監！'
  },

  {
    id: 'fan-adjuster',
    band: 1,
    tier: 1,
    emoji: '🪭',
    dept: '微氣流部',
    fancyTitle: '室內空氣動力微距調節執行官',
    realTitle: '幫老闆喬電風扇跟冷氣風向的菜鳥',
    fancyDesc: '即時感測管理階層體感溫差曲線，精密校準葉片擺頭角度以達成最適對流效率。',
    realDesc: '老闆喊熱你就把電風扇轉過去，喊冷你就立刻跑去把冷氣調高一度！',
    salary: '⭐☆☆☆☆（附贈超強察言觀色生存技能）',
    roast: '你比天氣預報還要敏感，老闆額頭冒一滴汗你就已經站起來了！',
    threeYears: '3 年後：因為太會照顧所有人情緒，意外成為辦公室人氣最高的公關！'
  },
  {
    id: 'chalk-eraser',
    band: 1,
    tier: 1,
    emoji: '🧽',
    dept: '粉塵清零部',
    fancyTitle: '單色固態鈣質微粒垂直清零員',
    realTitle: '下課幫忙擦黑板跟拍板擦的值日生',
    fancyDesc: '定期清空教學展示板表面碳酸鈣殘留影像，維持下一輪資訊投影之最高對比度。',
    realDesc: '拿著板擦上下狂刷黑板，還得跑去走廊把板擦拍到整隻手白白灰灰！',
    salary: '⭐☆☆☆☆（吸進去不少免費的知識粉末）',
    roast: '拍板擦拍到對面同學狂咳嗽，你本人看起來像剛從麵粉堆爬出來！',
    threeYears: '3 年後：擦黑板手速快到像閃電，變成全校老師最愛的超級小幫手！'
  },
  {
    id: 'toner-refill',
    band: 2,
    tier: 1,
    emoji: '🖨️',
    dept: '色漿補給部',
    fancyTitle: '植物纖維液態色漿即時補充專員',
    realTitle: '影印店整天補紙跟換碳粉匣員工',
    fancyDesc: '維持企業文件輸出鏈零中斷，快速排除多層紙張物理卡滯與黑色色粉耗竭危機。',
    realDesc: '機器又卡紙啦！蹲在影印機旁邊拉出皺巴巴的 A4 紙，換碳粉匣弄得滿手黑黑！',
    salary: '⭐⭐☆☆☆（一雙黑手是專業職人的榮譽勳章）',
    roast: '整個辦公室沒有人會修影印機，只有你伸手一拉奇蹟就發生了！',
    threeYears: '3 年後：修遍各種機器疑難雜症，自己開了高效數位輸出工作室！'
  },
  {
    id: 'coin-counter',
    band: 2,
    tier: 1,
    emoji: '🪙',
    dept: '硬幣核驗部',
    fancyTitle: '金屬幣值手動分揀與重量核驗官',
    realTitle: '每天徒手數一大桶零錢硬幣的店員',
    fancyDesc: '對大量循環金屬貨幣執行面額識別、十枚等量堆疊與異常偽幣篩檢作業。',
    realDesc: '倒出整袋叮叮噹噹的 10 元跟 50 元硬幣，數到手掌滿滿金屬銅臭味！',
    salary: '⭐⭐☆☆☆（每天經手一堆錢，可惜都不是自己的）',
    roast: '數到眼睛花掉差 10 塊，就得全部倒掉從頭再數一次！',
    threeYears: '3 年後：手指一抓就知道剛好幾顆硬幣，連點鈔機都佩服你的準度！'
  },
  {
    id: 'plant-waterer',
    band: 3,
    tier: 2,
    emoji: '🪴',
    dept: '生態灌溉部',
    fancyTitle: '社區微型生態系定時灌溉督導',
    realTitle: '早晚提著澆花壺幫花圃澆水小幫手',
    fancyDesc: '精準評估多物種土壤含水率變化，確保都市建築周圍葉綠素光合作用穩定運作。',
    realDesc: '提著兩桶重重的水繞著社區花圃一盆一盆澆，順便拔掉幾片枯黃的葉子！',
    salary: '⭐⭐☆☆☆（步調悠閒，每天跟植物聊天零壓力）',
    roast: '別人澆花都澆到死，你澆的每一盆綠蘿都長得跟叢林一樣茂盛！',
    threeYears: '3 年後：自學園藝美學，變身熱門居家陽台造景設計達人！'
  },
  {
    id: 'queue-caller',
    band: 4,
    tier: 2,
    emoji: '🔢',
    dept: '排隊策略部',
    fancyTitle: '線下場域排隊動能均勻分散策略師',
    realTitle: '排隊名店門口發號碼牌叫號的店員',
    fancyDesc: '於超高需求熱點精密控制進場流速，並即時安撫飢餓客群之等待焦慮情緒。',
    realDesc: '拿著平板喊「88 號兩位在嗎？不在過號囉！」，每天站著被問「還要等多久？」',
    salary: '⭐⭐☆☆☆（門神級存在，全店能不能順利翻桌靠你！）',
    roast: '客人說「我明明只遲到兩分鐘！」，你得微笑維持世界和平！',
    threeYears: '3 年後：超強控場力讓老闆直接提拔你當旗艦店值班店長！'
  },
  {
    id: 'mic-reminder',
    band: 5,
    tier: 2,
    emoji: '🔇',
    dept: '聲頻秩序部',
    fancyTitle: '遠端協作聲頻秩序與靜音提醒官',
    realTitle: '開視訊會議專門提醒「你沒開麥」的小助理',
    fancyDesc: '監測跨時區多點語音會議之傳輸訊號，精準排除無聲獨白與突發背景噪音事件。',
    realDesc: '主管講了三分鐘沒聲音，你鼓起勇氣舉手打字：「老闆…你好像忘記開麥克風了」',
    salary: '⭐⭐⭐☆☆（居家辦公吹冷氣，偶爾還會不小心憋笑到內傷）',
    roast: '會議裡最關鍵的救星，沒有你主管可能要對空氣講完一整場報告！',
    threeYears: '3 年後：熟悉所有遠端工具流程，晉升跨國專案協調經理！'
  },
  {
    id: 'pet-sitter',
    band: 6,
    tier: 3,
    emoji: '🐕',
    dept: '情感陪護部',
    fancyTitle: '跨物種情感投射與睡眠品質陪護師',
    realTitle: '到府遛狗陪貓咪玩的專業寵物保母',
    fancyDesc: '為離家主人之毛絨家庭成員提供定時戶外活動、情緒陪伴與精準飲食紀錄服務。',
    realDesc: '每天牽著可愛的柴犬跟柯基去公園散步、陪貓咪玩逗貓棒，還能賺零用錢！',
    salary: '⭐⭐⭐☆☆（療癒度 200%，毛孩爸媽超信任你）',
    roast: '這是人類少數「邊上班邊吸狗吸貓」還不用覺得愧疚的夢幻工作！',
    threeYears: '3 年後：熟客滿滿排到年底，成立超有愛毛孩安親班！'
  },
  {
    id: 'barista',
    band: 6,
    tier: 3,
    emoji: '☕',
    dept: '萃液風味部',
    fancyTitle: '咖啡因結晶高壓萃取風味校準官',
    realTitle: '精品咖啡店拉花咖啡師',
    fancyDesc: '精準控制 9 bar 水壓與 92°C 溫水穿越研磨粉層，並在乳脂表面繪製對稱幾何圖騰。',
    realDesc: '磨豆、壓粉、打出綿密奶泡，帥氣倒出一顆可愛愛心拉花給客人！',
    salary: '⭐⭐⭐☆☆（氣質滿分，每天整間店香到像電影場景）',
    roast: '新手拉花想拉天鵝結果變一顆馬鈴薯，客人還是會拍照說可愛！',
    threeYears: '3 年後：拿下國際拉花比賽冠軍，開了一間排隊巷弄質感咖啡廳！'
  },
  {
    id: 'physio',
    band: 7,
    tier: 4,
    emoji: '🦴',
    dept: '力學矯正部',
    fancyTitle: '人體骨骼力學偏移矯正與肌群重置師',
    realTitle: '物理治療師',
    fancyDesc: '透過解剖生物力學評估與徒手筋膜鬆動技術，協助患者恢復關節最高自由活動度。',
    realDesc: '溫柔按一下客人酸痛的肩膀跟腰，讓他瞬間哀嚎「啊啊啊好痛可是好爽！」',
    salary: '⭐⭐⭐⭐☆（超受現代低頭族跟運動員歡迎！）',
    roast: '只要你的雙手一按下去，全世界的上班族都會把你當神一樣供著！',
    threeYears: '3 年後：開了自己的質感運動復健診所，連職業選手都指定預約！'
  },
  {
    id: 'lawyer',
    band: 8,
    tier: 4,
    emoji: '⚖️',
    dept: '邏輯攻防部',
    fancyTitle: '法規邊界精準解析與邏輯攻防戰略官',
    realTitle: '頂尖王牌律師',
    fancyDesc: '於複雜條文與合約矩陣中構築嚴密邏輯防線，在談判與法庭上為客戶爭取壓倒性優勢。',
    realDesc: '穿超挺西裝翻遍厚厚法條、氣勢十足地在法庭上辯論，把對手講到啞口無言！',
    salary: '⭐⭐⭐⭐⭐（高薪＋超強氣場，連老闆都要敬你三分！）',
    roast: '吵架從來沒輸過，隨口說一句「根據第 X 條」對方瞬間安靜！',
    threeYears: '3 年後：成為頂尖事務所合夥人，連國際大企業都排隊請你當顧問！'
  },

  // === Tier 2 (R 街頭實戰 — 10 種) ===
  {
    id: 'delivery',
    band: 4,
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
    band: 5,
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
    band: 4,
    tier: 2,
    emoji: '🏪',
    dept: '零售終端部',
    fancyTitle: '全天候社區綜合補給終端指揮官',
    realTitle: '超商萬能店員',
    fancyDesc: '操作雷射光學辨識儀整合多元支付，並同步處理咖啡萃取、微波熱力學與物流交接。',
    realDesc: '結帳、泡拿鐵、煮茶葉蛋、找包裹、補貨、繳費，一個人當五個人用！',
    salary: '⭐⭐☆☆☆（技能樹點滿，什麼都會做）',
    roast: '超商店員根本是地球上最全能的職業，太空總署都該來挖角！',
    threeYears: '3 年後：練出閉眼 3 秒找到包裹的神技，直接晉升區域加盟大老闆！'
  },
  {
    id: 'boba-tea',
    band: 4,
    tier: 2,
    emoji: '🧋',
    dept: '飲品調配部',
    fancyTitle: '高頻振盪乳化植萃調配分析師',
    realTitle: '手搖飲搖茶店員',
    fancyDesc: '客製化調配單寧酸茶湯、木薯粉圓與蔗糖分子比例，執行高頻率震盪乳化製程。',
    realDesc: '背下「微糖少冰去珍珠加椰果」，瘋狂搖雪克杯練出二頭肌！',
    salary: '⭐⭐☆☆☆（員工福利：每天喝不完的珍奶）',
    roast: '全台灣上班族的續命恩人，沒有你下午三點大家都會當機！',
    threeYears: '3 年後：雙手臂力驚人，自創網美手搖品牌天天大排長龍！'
  },
  {
    id: 'car-wash',
    band: 4,
    tier: 2,
    emoji: '🚗',
    dept: '載具美學部',
    fancyTitle: '金屬曲面流體去汙與鏡面折射師',
    realTitle: '洗車美容店員',
    fancyDesc: '運用高壓流體沖刷與高分子聚合物鍍膜技術，還原金屬烤漆鏡面級反光係數。',
    realDesc: '拿高壓水槍噴泡沫、幫車子洗澡打蠟擦亮亮！',
    salary: '⭐⭐⭐☆☆（越貴的跑車收費越漂亮）',
    roast: '天天摸得到保時捷跟法拉利，只是鑰匙不是自己的而已！',
    threeYears: '3 年後：開了自己的頂級汽車鍍膜工作室，預約排到三個月後！'
  },
  {
    id: 'night-market',
    band: 5,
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
  {
    id: 'parking-guide',
    band: 3,
    tier: 2,
    emoji: '🅿️',
    dept: '靜態交通部',
    fancyTitle: '都市機動載具靜態空間引導官',
    realTitle: '停車場指揮交通員',
    fancyDesc: '手持發光信號棒協調多輛動力載具之轉彎半徑與泊車間距，防止物理碰撞發生。',
    realDesc: '拿著螢光棒吹哨子揮手：「來來來～左打到底～好！停！」',
    salary: '⭐⭐☆☆☆（哨子吹得超響，全場都聽你指揮）',
    roast: '手一舉起來連百萬超跑都得乖乖停下，氣場直接拉滿！',
    threeYears: '3 年後：指揮手勢優雅到像交響樂指揮家，紅到上新聞！'
  },
  {
    id: 'claw-restocker',
    band: 4,
    tier: 2,
    emoji: '🧸',
    dept: '引力娛樂部',
    fancyTitle: '三爪機械臂張力平衡與機率調校師',
    realTitle: '娃娃機台主補貨員',
    fancyDesc: '精密微調三爪機械臂張力係數與玩偶重心擺位，維持娛樂裝置最佳心跳平衡。',
    realDesc: '開玻璃門補娃娃、擺出看起來超好夾的位置，順便偷偷調一下爪力！',
    salary: '⭐⭐⭐☆☆（懂擺位真的會默默賺很爽）',
    roast: '你決定了多少路人今天能不能抱著卡比獸回家！',
    threeYears: '3 年後：開了一整間 24 小時零食夾娃娃樂園，天天客滿！'
  },
  {
    id: 'fish-seller',
    band: 3,
    tier: 2,
    emoji: '🐟',
    dept: '水域鮮食部',
    fancyTitle: '生鮮水域生物急速保鮮主理人',
    realTitle: '菜市場賣魚老闆助手',
    fancyDesc: '於碎冰低溫陣列中展演高蛋白海洋物種，並以精準刀工執行去鱗與解剖服務。',
    realDesc: '穿雨鞋在市場喊「現撈喔～新鮮海魚便宜賣，阿姨幫你多送兩隻蝦！」',
    salary: '⭐⭐⭐☆☆（早起很拚，但現金流超穩）',
    roast: '嘴甜喊一聲「美女姊姊」，整攤魚不到中午就全部秒殺！',
    threeYears: '3 年後：開了海產直播間，喊一聲「+1」一晚賣出上千箱海鮮！'
  },
  {
    id: 'laundry-pro',
    band: 3,
    tier: 2,
    emoji: '👕',
    dept: '家務美學部',
    fancyTitle: '高空懸掛織品光能乾燥管理員',
    realTitle: '家事代洗代摺達人',
    fancyDesc: '結合紫外線殺菌與空間摺疊幾何學，將凌亂衣櫃升級為精品展示級收納矩陣。',
    realDesc: '幫忙碌的上班族洗衣服、曬被子、把衣服摺得像豆腐塊一樣整齊！',
    salary: '⭐⭐⭐☆☆（現代懶人超多，預約根本排不完）',
    roast: '大家最討厭摺衣服，你只要會摺衣服就能成為大家眼中的神！',
    threeYears: '3 年後：成立「極致收納家政團隊」，客戶排隊排到半年後！'
  },

  // === Tier 3 (SR 專業技術 — 9 種) ===
  {
    id: 'baker',
    band: 6,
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
    band: 6,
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
    band: 5,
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
    band: 5,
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
    band: 6,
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
    band: 6,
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
  {
    id: 'nail-artist',
    band: 6,
    tier: 3,
    emoji: '💅',
    dept: '指尖微雕部',
    fancyTitle: 'UV 聚合樹脂微距平面藝術構築師',
    realTitle: '美甲師',
    fancyDesc: '於平方公分級角質表面以 UV 聚合膠繪製微距珠光藝術，大幅提升客戶心情指數。',
    realDesc: '幫客人修指甲、塗閃亮亮光療膠、貼蝴蝶結水鑽，聊八卦聊到忘記時間！',
    salary: '⭐⭐⭐⭐☆（手藝好客單價超高，自由度滿分）',
    roast: '一雙手就能畫出整片星空，根本是微距界的畢卡索！',
    threeYears: '3 年後：開了自己的質感美甲沙龍，網美預約要排三個月！'
  },
  {
    id: 'video-editor',
    band: 6,
    tier: 3,
    emoji: '🎬',
    dept: '節奏多巴胺部',
    fancyTitle: '動態影像節奏多巴胺調音師',
    realTitle: '短影音剪輯師',
    fancyDesc: '精準切分每 0.5 秒視覺轉場與音效卡點，讓觀眾手指停在螢幕上完全滑不走。',
    realDesc: '熬夜剪 Reels 跟 YouTube 影片、上搞笑字幕跟綜藝音效！',
    salary: '⭐⭐⭐⭐☆（遠端接案超彈性，爆紅片酬直接起飛）',
    roast: '看到路人跌倒，你腦中自動響起搞笑配樂跟慢動作重播！',
    threeYears: '3 年後：成為百萬訂閱頻道御用剪輯大神，成立自己的影像工作室！'
  },
  {
    id: 'pet-groomer',
    band: 5,
    tier: 3,
    emoji: '🐩',
    dept: '毛絨造型部',
    fancyTitle: '活體絨毛空氣動力學幾何雕塑師',
    realTitle: '寵物美容師',
    fancyDesc: '針對犬貓柔軟絨毛實施黃金比例圓弧修剪，打造走在路上回頭率 300% 的雲朵造型。',
    realDesc: '幫比熊犬跟貴賓狗洗澡吹毛，把牠們剪成一顆超圓超萌的棉花糖！',
    salary: '⭐⭐⭐☆☆（每天被可愛毛孩包圍，療癒度爆表）',
    roast: '雖然偶爾會被狗狗甩一身水，但剪完變棉花糖的那刻超有成就感！',
    threeYears: '3 年後：作品紅到國外寵物雜誌，變成超人氣寵物造型名師！'
  },

  // === Tier 4 (SSR 菁英高薪 — 8 種) ===
  {
    id: 'engineer',
    band: 7,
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
    band: 8,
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
    band: 8,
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
    band: 7,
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
    band: 8,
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
    band: 7,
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
  {
    id: 'interpreter',
    band: 7,
    tier: 4,
    emoji: '🎙️',
    dept: '聲波語意部',
    fancyTitle: '跨語言即時聲波語意轉換官',
    realTitle: '國際同步口譯員',
    fancyDesc: '於零點五秒延遲內將多國語系複雜論述即時解碼並優雅轉譯，串聯全球領袖對話。',
    realDesc: '坐在玻璃隔音室裡戴耳機，一邊聽英文日文一邊秒翻成流利中文！',
    salary: '⭐⭐⭐⭐⭐（按小時算高薪，大腦根本雙核心 CPU）',
    roast: '別人看外國電影要看字幕，你本人就是行走的即時字幕機！',
    threeYears: '3 年後：成為國際高峰會御用口譯，飛遍全球各大城市！'
  },
  {
    id: 'chip-engineer',
    band: 8,
    tier: 4,
    emoji: '🔬',
    dept: '奈米微影部',
    fancyTitle: '奈米級矽晶微影光刻領航師',
    realTitle: '半導體製程工程師',
    fancyDesc: '在比頭髮細一萬倍的矽晶圓上雕刻數百億顆電晶體，推動全球手機與電腦進化。',
    realDesc: '穿著全身無塵衣在科技廠顧機台，年終獎金領到讓朋友超羨慕！',
    salary: '⭐⭐⭐⭐⭐（科技業護國神山等級待遇！）',
    roast: '全世界每個人的手機裡，都藏著你細心雕出來的奈米小宇宙！',
    threeYears: '3 年後：晉升研發副理，股票分紅直接讓你提早買下夢想新房！'
  },

  // === Tier 5 (UR 傳說夢幻 — 8 種) ===
  {
    id: 'astronaut',
    band: 9,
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
    band: 9,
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
    band: 9,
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
    band: 9,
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
    band: 9,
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
    id: 'neurosurgeon',
    band: 9,
    tier: 5,
    emoji: '🧠',
    dept: '神經微創部',
    fancyTitle: '中樞神經迴路微創精準修復官',
    realTitle: '腦神經外科名醫',
    fancyDesc: '於顯微鏡下以次毫米級穩健雙手操刀人類最精密的大腦網路，改寫無數患者的生命軌跡。',
    realDesc: '戴著超高倍手術放大鏡專注開腦手術，穩到連手都不會抖一下！',
    salary: '⭐⭐⭐⭐⭐（頂尖實力與高薪的代表，純靠本事！）',
    roast: '你的雙手比精密機器手臂還穩，全醫院最讓人佩服的定海神針！',
    threeYears: '3 年後：創下高難度微創手術零失誤紀錄，成為國際醫學會議主講大師！'
  },
  {
    id: 'game-director',
    band: 9,
    tier: 5,
    emoji: '🎮',
    dept: '幻想造夢部',
    fancyTitle: '全球虛擬樂園沉浸體驗造夢師',
    realTitle: '世界級遊戲製作人',
    fancyDesc: '構築橫跨億萬玩家心靈的奇幻互動世界，讓全人類在你的創意宇宙裡歡笑冒險。',
    realDesc: '把腦子裡最酷的點子做成神級電玩，全球玩家搶著熬夜破關！',
    salary: '⭐⭐⭐⭐⭐（名留遊戲史，走到哪都有粉絲要簽名）',
    roast: '上班合法打電動還拿年度最佳遊戲大獎，人生贏家無誤！',
    threeYears: '3 年後：新作狂賣 2000 萬套，直接舉辦全球專屬玩家嘉年華！'
  },
  {
    id: 'bio-scientist',
    band: 9,
    tier: 5,
    emoji: '🧬',
    dept: '生命密碼部',
    fancyTitle: '跨世紀基因密碼生命解譯大師',
    realTitle: '諾貝爾級生技科學家',
    fancyDesc: '破解雙股螺旋深處的演化密碼，開發改變人類健康與壽命極限的奇蹟新科技。',
    realDesc: '在超先進實驗室裡解開生命奧祕，拯救無數人的超級大英雄！',
    salary: '⭐⭐⭐⭐⭐（榮譽、獎金與歷史地位全部拉滿）',
    roast: '名字直接印在未來小朋友的生物課本上，讓他們背你的名字！',
    threeYears: '3 年後：受邀前往瑞典領取世界最高榮譽科學獎章！'
  }
];

// Detailed 10-point career bands (0–9, 10–19, ..., 90–100)
// 0–9 分只能抽 Band 0 的 8 種基礎打工（沒得選・強制抽籤）；分數越高解鎖更多選項，高階靠實力職業機率越高！
const BRACKETS = [
  {
    id: 'b0', band: 0, min: 0, max: 9, slots: 0,
    label: '0～9 分・極限基礎打工', badge: '🎲 沒得選・硬抽',
    color: '#C93A3A', bg: '#FFECEC',
    weights: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 },
    bandWeights: { 0: 100 },
    comment: (s) => { const n = CAREERS.filter((c) => c.band === 0).length; return s === 0 ? `0 分！連選擇權都被沒收了，只能從這 ${n} 種基礎打工裡硬抽！` : `0～9 分沒有選擇權！只能從這個區間的 ${n} 種基礎打工隨機抽一個！`; }
  },
  {
    id: 'b1', band: 1, min: 10, max: 19, slots: 3,
    label: '10～19 分・體力新手區', badge: '😵 基礎打工池',
    color: '#D64D4D', bg: '#FFF0F0',
    weights: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 },
    bandWeights: { 0: 30, 1: 70 },
    comment: () => '好險有 10 分以上，多了一點新手打工可以抽，但還是要靠體力硬撐！'
  },
  {
    id: 'b2', band: 2, min: 20, max: 29, slots: 4,
    label: '20～29 分・街頭打拼區', badge: '😓 選擇仍有限',
    color: '#DF6442', bg: '#FFF2ED',
    weights: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 },
    bandWeights: { 0: 15, 1: 25, 2: 60 },
    comment: () => '解鎖了街頭跑腿跟基礎操作類打工，但高階職業還在鎖著喔！'
  },
  {
    id: 'b3', band: 3, min: 30, max: 39, slots: 4,
    label: '30～39 分・穩定基層區', badge: '🙂 基層服務池',
    color: '#D97724', bg: '#FFF6E8',
    weights: { 1: 55, 2: 45, 3: 0, 4: 0, 5: 0 },
    bandWeights: { 1: 15, 2: 25, 3: 60 },
    comment: () => '開始出現比較穩定的基層與服務職缺，不用只靠最硬核的打工囉！'
  },
  {
    id: 'b4', band: 4, min: 40, max: 49, slots: 5,
    label: '40～49 分・街頭實戰區', badge: '🛵 熱門服務業',
    color: '#CE8A1D', bg: '#FFF9E6',
    weights: { 1: 10, 2: 90, 3: 0, 4: 0, 5: 0 },
    bandWeights: { 2: 10, 3: 20, 4: 60, 5: 10 },
    comment: () => '進入街頭實戰區！外送、手搖飲、超商這些高人氣職業都解鎖啦！'
  },
  {
    id: 'b5', band: 5, min: 50, max: 59, slots: 6,
    label: '50～59 分・差點及格區', badge: '😅 接近及格池',
    color: '#7A9A2B', bg: '#F3F9E6',
    weights: { 1: 0, 2: 50, 3: 50, 4: 0, 5: 0 },
    bandWeights: { 4: 20, 5: 60, 6: 20 },
    comment: (s) => s === 59 ? '59 分！就差 1 分及格超可惜！不過已經能抽到不錯的入門技術職了！' : '開始有機會抽到設計、客服、寵物美容等專業入門職！'
  },
  {
    id: 'b6', band: 6, min: 60, max: 69, slots: 6,
    label: '60～69 分・及格技術區', badge: '🛠️ 專業手藝開跑',
    color: '#2F8A68', bg: '#E8F8F0',
    weights: { 1: 0, 2: 10, 3: 80, 4: 10, 5: 0 },
    bandWeights: { 5: 15, 6: 65, 7: 20 },
    comment: () => '及格萬歲！烘焙、美髮、冷氣技師、影音剪輯等一技之長職業大開門！'
  },
  {
    id: 'b7', band: 7, min: 70, max: 79, slots: 7,
    label: '70～79 分・專業菁英區', badge: '💼 專業菁英池',
    color: '#2579A8', bg: '#EAF5FF',
    weights: { 1: 0, 2: 0, 3: 25, 4: 75, 5: 0 },
    bandWeights: { 6: 15, 7: 60, 8: 25 },
    comment: () => '很厲害！軟體工程師、建築師、獸醫、物理治療師都在獎池裡等你抽！'
  },
  {
    id: 'b8', band: 8, min: 80, max: 89, slots: 8,
    label: '80～89 分・高薪王牌區', badge: '✈️ 頂尖高薪群',
    color: '#6B48C8', bg: '#F3EEFF',
    weights: { 1: 0, 2: 0, 3: 0, 4: 70, 5: 30 },
    bandWeights: { 7: 15, 8: 55, 9: 30 },
    comment: () => '超強學霸！民航機師、牙醫師、半導體工程師機率超高，還有機會衝上頂尖傳說職！'
  },
  {
    id: 'b9', band: 9, min: 90, max: 100, slots: 9,
    label: '90～100 分・頂尖實力區', badge: '👑 頂尖實力・純靠本事',
    color: '#B57A10', bg: '#FFF8DC',
    weights: { 1: 0, 2: 0, 3: 0, 4: 20, 5: 80 },
    bandWeights: { 8: 20, 9: 80 },
    comment: (s) => s === 100 ? '滿分 100！！90% 機率直接抽出靠個人實力拼出來的頂尖夢幻職業！' : '90 分以上全部靠本事！太空人、AI 科學家、腦神經外科名醫等你來抽！'
  }
];

const LOCK_THRESHOLDS = [0, 0, 0, 20, 40, 50, 70, 80, 90];

function getBracket(score) {
  return BRACKETS.find((b) => score >= b.min && score <= b.max) || BRACKETS[0];
}

function getBandWeights(score) {
  if (score === 100) return { 8: 10, 9: 90 };
  return { ...getBracket(score).bandWeights };
}

function getOddsForScore(score) {
  const bw = getBandWeights(score);
  const tierTotals = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const [bStr, w] of Object.entries(bw)) {
    const b = Number(bStr);
    const jobs = CAREERS.filter((c) => c.band === b);
    if (!jobs.length || !w) continue;
    for (const j of jobs) {
      tierTotals[j.tier] += w / jobs.length;
    }
  }
  const rounded = {};
  let sum = 0;
  for (let t = 1; t <= 5; t++) {
    rounded[t] = Math.round(tierTotals[t]);
    sum += rounded[t];
  }
  // Adjust rounding drift to sum to 100%
  if (sum !== 100) {
    const maxT = [5, 4, 3, 2, 1].sort((a, b) => rounded[b] - rounded[a])[0];
    rounded[maxT] += (100 - sum);
  }
  return rounded;
}

function pickWeightedKey(weightObj) {
  const entries = Object.entries(weightObj).filter(([, w]) => w > 0);
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * total;
  for (const [k, w] of entries) {
    r -= w;
    if (r <= 0) return Number(k);
  }
  return Number(entries[0]?.[0] ?? 0);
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

// Genuine weighted random draw by 10-point band!
function rollCareers(score) {
  const bracket = getBracket(score);
  const bw = getBandWeights(score);
  const odds = getOddsForScore(score);
  const count = bracket.slots;
  const picked = [];
  const usedIds = new Set();

  for (let i = 0; i < count; i++) {
    let targetBand = pickWeightedKey(bw);
    let pool = CAREERS.filter((c) => c.band === targetBand && !usedIds.has(c.id));
    if (pool.length === 0) {
      pool = CAREERS.filter((c) => (bw[c.band] || 0) > 0 && !usedIds.has(c.id));
    }
    if (pool.length === 0) {
      pool = CAREERS.filter((c) => !usedIds.has(c.id));
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) {
      picked.push(chosen);
      usedIds.add(chosen.id);
    }
  }

  return { bracket, odds, cards: picked };
}


// Extra multi-column reality details: boss/customer yelling, humble pain points, and tiny perks!
const JOB_REALITY = {
  'fan-adjuster': {
    boss: '「現在風太強吹到我紙飛起來了！轉左邊 15 度、風量改弱風！」',
    pain: '站起來坐下重複三十次，感覺自己根本是人類版的冷氣遙控器。',
    perk: '至少你吹得到辦公室裡最涼快的一陣冷氣風！'
  },
  'chalk-eraser': {
    boss: '「黑板邊緣還有上一節的數學公式沒擦乾淨！再踮高一點擦！」',
    pain: '擦完黑板打噴嚏出來都是粉灰，制服袖子永遠白一塊灰一塊。',
    perk: '順便把老師寫得亂七八糟的塗鴉全部清空，莫名有種掌控感！'
  },
  'toner-refill': {
    boss: '「老闆急著要 50 份會議簡報！影印機怎麼又卡紙了，快點修好！」',
    pain: '碳粉灑在襯衫上越擦越黑，整隻手看起來像剛去挖完煤礦。',
    perk: '成功把卡紙一整張完整拉沒破的瞬間，爽感直接滿格！'
  },
  'coin-counter': {
    boss: '「這袋怎麼少了 30 塊？全部倒出來再給我一顆一顆重數！」',
    pain: '數到兩眼發直、手指全是金屬味，一不小心手滑整疊 10 元滾得滿地都是。',
    perk: '聽著硬幣嘩啦啦整齊排好，有一種數金庫的莫名快感！'
  },
  'plant-waterer': {
    boss: '「門口那盆琴葉榕葉子垂下來了，是不是昨天忘記澆水？」',
    pain: '大熱天提著兩大桶水繞社區走一圈，手臂酸得像剛練完二頭肌。',
    perk: '清晨陽光灑在花圃露水上，空氣超清新像在森林散步！'
  },
  'queue-caller': {
    boss: '「後面排到轉角了！去安撫一下客人，順便確認每個人都填好人數！」',
    pain: '連站五小時喊到嗓子冒煙，還要笑著處理「我朋友在路上可以先坐嗎？」',
    perk: '下班後老闆直接招待你吃店裡最搶手的招牌餐點！'
  },
  'mic-reminder': {
    boss: '「剛剛我講這麼久都沒聲音？你怎麼不早三秒提醒我啦！」',
    pain: '整場會議神經緊繃盯著所有人的靜音圖示，連去倒水都怕錯過。',
    perk: '開完會把電腦一蓋，直接倒回沙發上繼續追劇！'
  },
  'pet-sitter': {
    boss: '「我們家寶貝比較膽小，記得散步不要走太快、多拍幾張照片傳給我喔！」',
    pain: '遇到超熱情的大型犬暴衝，差點被牠直接拖著在公園跑百米！',
    perk: '整天被可愛的狗狗貓貓瘋狂撒嬌蹭腿，心情好到飛起來！'
  },
  'barista': {
    boss: '「這杯拿鐵的奶泡太厚了，微調一下再出一杯完美愛心給 3 號桌！」',
    pain: '尖峰時段一次 15 杯訂單湧進來，蒸汽機嘶嘶響個不停，圍裙全沾滿咖啡點。',
    perk: '下班幫自己特調一杯超好喝冰燕麥拿鐵，幸福感直接爆表！'
  },
  'physio': {
    boss: '「醫生～我這邊腰扭到了好痛，拜託你救救我，下禮拜還要打球呢！」',
    pain: '整天站著用專業手法替患者放鬆筋膜，下班自己反而最想找人按肩膀。',
    perk: '看到原本彎腰走路的人笑著挺直走出診所，成就感超滿！'
  },
  'lawyer': {
    boss: '「老闆，這份合約我看過了——想接不想接都由我決定，你的條件得再加一點！」',
    pain: '唯一的煩惱是案件排太滿，連睡覺都在幫客戶推演最完美的辯護策略。',
    perk: '專業實力讓所有人都敬重你，一開口全場自動安靜聽你說話！'
  },

  'brick-mover': {
    boss: '「這堆磚五點前要搬到三樓！年輕人不要一直喘，喝口水繼續扛！」',
    pain: '扛到隔天起床連刷牙都舉不起右手，洗澡時肩膀被磚頭磨到一碰水就刺痛。',
    perk: '收工喝一罐冰涼汽水配便當，那一口喝下去感覺整個人又活過來了！'
  },
  'fry-cook-junior': {
    boss: '「薯條好了沒！前面七號餐已經等兩分鐘了，快點倒出來甩油！」',
    pain: '手臂被熱油啪滋噴到三個紅點，一整天熱氣撲臉，皮膚出油出到可以再炸一盤。',
    perk: '剛炸起來金黃酥脆的最後兩根薯條，偷偷塞進嘴裡幸福感爆表！'
  },
  'netcafe-noodle': {
    boss: '「12 號機客人喊泡麵等太久了！順便去把 7 號機的奶茶杯跟菸灰缸收掉！」',
    pain: '半夜三點被輸掉排位的客人迁怒拍桌，還得微笑問他「要不要加顆半熟蛋？」',
    perk: '深夜安靜沒人點餐時，可以偷偷開一台空機看免費動畫！'
  },
  'receipt-stamp': {
    boss: '「不要蓋到條碼！那張報廢了重填申請單，速度再快一點後面在排隊！」',
    pain: '連蓋三小時印章右手虎口抽筋，紅印泥還不小心抹到自己鼻頭變成小丑。',
    perk: '坐著吹冷氣不用日曬雨淋，偶爾跟阿伯阿嬤聊兩句就過一小時。'
  },
  'peel-garlic': {
    boss: '「晚餐備料要用到三公斤！現在才剝半袋，你是在幫大蒜做臉部 SPA 嗎？」',
    pain: '蒜汁噴進眼睛辣到邊哭邊剝，指甲縫痛到晚上滑手機都在隱隱發熱。',
    perk: '蹲久了終於把整盆剝得白白淨淨，老闆賞你一碗免費燙青菜加滷蛋！'
  },
  'bubble-wrap-pack': {
    boss: '「這個玻璃杯只纏兩層一定會破！重包！還有這箱今天一定要趕上物流車！」',
    pain: '雙11 爆單一天包 400 件，膠帶聲音「吱——！」在腦海裡環繞整整三天。',
    perk: '趁主管轉頭的那一秒，「啪！啪！啪！」偷偷捏爆三顆大泡泡超舒壓！'
  },
  'umbrella-bag': {
    boss: '「地板有兩滴水了！客人滑倒誰負責？雨傘套快點雙手遞過去！」',
    pain: '暴雨天門口風吹雨打，褲管全濕黏在腿上，還要一直蹲下來撿掉地上的濕塑膠套。',
    perk: '有可愛小朋友主動說「謝謝哥哥／姊姊」，瞬間覺得雨天也沒那麼討厭！'
  },
  'hotel-sheet': {
    boss: '「這間床角皺掉了！客人在大廳等 check-in 了，三分鐘內重拉到跟豆腐一樣方！」',
    pain: '床墊重到像塞了石頭，一天彎腰抬 60 次，晚上躺到自己床上直接秒睡。',
    perk: '偶爾退房的客人會留下整齊的小費跟可愛感謝紙條！'
  },
  'gum-scraper': {
    boss: '「廣場入口那幾顆黑色的特別明顯，刮到看不出來為止！」',
    pain: '蹲到兩隻腳完全失去知覺，路人走過去低頭看你一眼，心酸程度直接破表。',
    perk: '把整塊地磚刮回乾乾淨淨的瞬間，自己看了都覺得超有成就感！'
  },
  'label-peeler': {
    boss: '「第三排有五張貼歪了！全部撕下來重貼，不要浪費貼紙！」',
    pain: '重複同一個動作三千次，眼前開始出現橘色「99元」殘影，手指乾到裂開。',
    perk: '可以安靜戴耳機聽自己喜歡的音樂，默默就把一天撐過去了！'
  },

  'litter-scoop': {
    boss: '「這盆怎麼還有兩顆小的沒鏟？味道都飄到櫃檯了，眼睛放亮一點！」',
    pain: '蹲到腳麻站不起來，剛鏟乾淨回頭一看，貓咪當著你的面又再上一次。',
    perk: '偶爾會被店裡的小奶貓蹭腿撒嬌，瞬間忘記剛剛在鏟什麼！'
  },
  'trash-stomper': {
    boss: '「別怕髒！用力踩進去，能少用一個垃圾袋就是幫公司省錢！」',
    pain: '用力一踩「噗滋」一聲，不明湯汁直接從袋口噴上你的褲管。',
    perk: '把原本三袋壓成一袋，莫名有種把地球救了的錯覺。'
  },
  'wd40-sprayer': {
    boss: '「二樓那扇門還是有聲音啊！噴準一點，別噴得整地滑滑的！」',
    pain: '整雙手沾滿洗不掉的油味，去買便當老闆還以為你是修車廠師傅。',
    perk: '吱吱叫的門瞬間安靜下來，耳朵得到極致救贖！'
  },
  'queue-sign': {
    boss: '「不能靠牆站！雙手舉高一點，微笑不要掉下來！」',
    pain: '連站四小時手臂酸到抖個不停，還被趕時間的客人兇「為什麼不能再擠一個人？」',
    perk: '下班把沉重的牌子放下的那一秒，覺得整個人輕得像要飛起來！'
  },
  'box-breaker': {
    boss: '「後門又卸了兩百箱貨！五點前全部拆完壓平，不然不用走了！」',
    pain: '大拇指被紙箱邊割出三道超痛的小傷口，碰到肥皂跟酒精直接眼淚飆出來。',
    perk: '把整座紙箱山變成一整疊超整齊的紙板，強迫症大滿足！'
  },
  'feather-duster': {
    boss: '「角落那層灰塵你沒看到嗎？整間店給我從頭再掃一遍！」',
    pain: '連打 15 個噴嚏，衛生紙塞滿口袋，眼神已經完全渙散。',
    perk: '沒客人時可以偷偷假裝自己是武林高手在揮拂塵。'
  },
  'foodcourt-bussing': {
    boss: '「那桌客人剛走！三秒內擦乾淨，後面的客人等著坐呢！」',
    pain: '剛擦完一張桌子，轉頭就看到另一桌小孩把整碗牛肉麵打翻在地。',
    perk: '收桌的時候永遠不用跟客人尬聊，默默戴口罩做自己的事。'
  },
  'self-checkout': {
    boss: '「怎麼又在排隊了？你走動快一點，不要只顧著盯一台機器！」',
    pain: '一天說了 600 次「請再掃一次」，客人氣得對著你吼「你們這機器怎麼這麼爛！」',
    perk: '不用自己狂刷商品，偶爾遇到會自己操作的客人簡直像天使！'
  },
  'night-flagger': {
    boss: '「誰叫你把手放低休息的？保持警戒，揮給大家看！」',
    pain: '凌晨三點冷風直吹，兩眼發直站著差點睡著，還被經過的蚊子圍攻。',
    perk: '早上收工直接去買第一爐熱騰騰的豆漿油條，全世界都在睡覺只有你在享受！'
  },
  'lint-shaver': {
    boss: '「這件毛衣領口還有一堆小毛球，客戶要求跟全新的一樣，重剃！」',
    pain: '手腕震動震到整隻手都在麻，眼睛盯著毛衣看到出現疊影。',
    perk: '倒出滿滿一盒毛球的時候，莫名覺得超有療癒成就感。'
  },
  'meeting-cleanup': {
    boss: '「順便幫我把剛剛的白板拍下來整理好，對了這杯珍奶我沒喝完麻煩倒掉！」',
    pain: '明明自己也是付一樣的學費畢業，結果上班都在幫別人收雞腿便當骨頭。',
    perk: '會議室剩下來沒人拿的全新點心跟小蛋糕，全部歸你！'
  },
  'crowd-buffer': {
    boss: '「全部人往前頂住！不要讓他們衝破封鎖線，大聲一點喊！」',
    pain: '喉嚨喊到完全沒聲音，肩膀被擠到瘀青，只能背對舞台聞旁邊人的汗味。',
    perk: '散場後撿到沒人要的限量螢光棒，當作今天的戰利品！'
  },
  // Band 8 & 9 — 霸氣反轉！實力強到可以開除老闆！
  'astronaut': {
    boss: '「地球總部嗎？不好意思訊號不好，這個任務我想做不做都由我決定！」',
    pain: '唯一的煩惱是太空食物不能加九層塔跟珍奶，回地球第一件事先吃爆夜市。',
    perk: '站在地球外面俯瞰全人類，連老闆都要排隊等你的太空通話時間！'
  },
  'ai-scientist': {
    boss: '「老闆，我開除你！想做不做都由我！科技巨頭拿十倍年薪排隊等我點頭呢！」',
    pain: '唯一的煩惱是開信箱都是世界各地寄來的挖角信，刪到手酸。',
    perk: 'AI 幫你把繁雜的事都做完，天天睡到自然醒喝抹茶！'
  },
  'ceo': {
    boss: '「這裡沒有誰能管我，我才是老闆！想開除誰就開除誰，想放假就放假！」',
    pain: '唯一的煩惱是公司賺太多，不知道要買哪一座海島當員工旅遊景點。',
    perk: '開發表會全場起立鼓掌，整個產業都要看你的臉色！'
  },
  'michelin-chef': {
    boss: '「這道菜今天我心情好才做！不滿意？抱歉，請出門右轉，後面排到明年！」',
    pain: '唯一的煩惱是追求完美到連一滴醬汁擺偏 1 毫米都要重做。',
    perk: '全球美食家都得預約半年才吃得到你親手端出的料理！'
  },
  'marine-scientist': {
    boss: '「不好意思，我現在在海溝三千公尺下，訊號收不到，不想回你訊息！」',
    pain: '唯一的煩惱是潛艇裡不能外送鹽酥雞，只能看深海發光水母解悶。',
    perk: '發現的新物種全部用你自己的名字命名，直接留名地球歷史！'
  },
  'game-director': {
    boss: '「老闆，再囉嗦我就帶整個團隊自立門戶，連你都被我開除！」',
    pain: '唯一的煩惱是玩家每天都在敲碗問「下一代什麼時候出啦！」',
    perk: '上班合法打電動，還能在全球百萬玩家面前接受歡呼！'
  },
  'bio-scientist': {
    boss: '「別催我的進度，這項研究想做不做都由我說了算，全世界都在等我發表！」',
    pain: '唯一的煩惱是諾貝爾獎致詞要準備英文還是中文比較帥。',
    perk: '一輩子的研究成果印在全世界教科書上，受盡全人類敬重！'
  },
  'neurosurgeon': {
    boss: '「進手術室只有我說了算！院長太吵一樣請他出去，想開哪一台由我決定！」',
    pain: '唯一的煩惱是雙手太珍貴，連削蘋果都要小心翼翼保護手指。',
    perk: '純靠頂尖實力救回無數生命，走到哪裡大家都對你鞠躬致敬！'
  },
  // Band 0 (0–9 分 — 最卑微、最容易被老闆罵！)
  'dishwasher': {
    boss: '「動作快一點！後面還有三疊碗沒洗，這個盤子油成這樣你是用眼睛洗的嗎？重洗！」',
    pain: '冬天用冷水洗到十根手指又紅又皺，圍裙全濕透，還被濺到一臉廚餘水。',
    perk: '偶爾廚師會偷偷留一碗邊角料滷肉飯給你墊肚子。'
  },
  'sweeper': {
    boss: '「剛掃完怎麼地上又有紙屑？風吹的？那你就跟在風後面再掃一次！」',
    pain: '彎腰掃地掃到腰快斷掉，路人還邊走邊直接從你剛掃好的垃圾堆踩過去。',
    perk: '每天準時下班，順便達成日行 15,000 步不用花錢上健身房。'
  },
  'toilet-cleaner': {
    boss: '「三號門怎麼還有一點味道？客人都在皺眉了，拿刷子再給我蹲下去刷一遍！」',
    pain: '遇到沒公德心的客人留下一團恐怖現場，屏住呼吸邊乾嘔邊把地板刷乾淨。',
    perk: '手握全棟最高潔癖標準，只要戴上耳機刷地沒人敢靠近打擾你。'
  },
  'weeder': {
    boss: '「這一整排雜草今天不拔完不能收工！太陽大？那我幫你把草帽壓低一點好了！」',
    pain: '蹲在泥土裡拔草三小時，站起來眼前一片黑，小腿還被小黑蚊咬成紅豆冰。',
    perk: '收工時喝一瓶冰涼運動飲料，那個爽度比中獎還誇張。'
  },
  'pool-leaves': {
    boss: '「剛才不是撈乾淨了嗎？風一吹又飄十片下來！別發呆，快點再繞泳池走三圈！」',
    pain: '頂著 37 度大太陽舉著長網子撈樹葉，汗滴進眼睛痛到睜不開。',
    perk: '偶爾可以偷偷把腳伸進冰涼的池水邊緣降溫一秒。'
  },
  'freezer-ice': {
    boss: '「這個冰霜厚到門都關不起來了，半小時內鏟不完，今天飲料你請客！」',
    pain: '手凍到像兩塊冷凍貢丸，小冰屑一直飛進領口裡，打噴嚏打不停。',
    perk: '整片厚冰塊「喀啦」掉下來的瞬間，比捏一百顆泡泡紙還療癒！'
  },
  'bench-tester': {
    boss: '「叫你測溫度不是叫你睡著！口水都滴到椅子上了，扣半小時薪水！」',
    pain: '大太陽把木椅曬到燙屁股，還要硬撐著微笑寫「本小時座椅體感：微燙」。',
    perk: '雖然薪水少得可憐，但至少真的沒什麼業績壓力。'
  },
  'lights-off': {
    boss: '「昨天三樓走廊的廁所燈沒關！你知道一度電多少錢嗎？今晚全棟再多檢查兩遍！」',
    pain: '整層樓烏漆嘛黑只剩逃生綠光，關完最後一盞燈要百米衝刺衝進電梯。',
    perk: '一個人獨佔空蕩蕩的整棟樓，偶爾可以偷偷大喊一聲測試回音。'
  },
  // Band 1 (10–19 分)
  'flyer': {
    boss: '「怎麼一小時才發掉 20 張？笑大聲一點！不要站著像電線桿一樣！」',
    pain: '微笑遞出 50 張傳單被 48 個人當空氣，好不容易拿去的那張 3 秒後躺在垃圾桶。',
    perk: '終於有一位可愛阿嬤溫柔接過去還說「辛苦囉」。'
  },
  'cart-herder': {
    boss: '「B2 那邊又塞車了！你不會一次多推五台喔？速度太慢了！」',
    pain: '大太陽下推著 15 台像火車一樣歪掉的推車，還差點擦到旁邊的進口車。',
    perk: '練出超穩核心與鐵腿，走起路來都自帶風。'
  },
  'plastic-bag': {
    boss: '「客人後面排一排了！一個袋子開這麼久？先舔手指啊（開玩笑別真的舔）！」',
    pain: '冬天手太乾搓半天打不開塑膠袋，後面客人嘆氣的白眼像雷射一樣射在背上。',
    perk: '把整籃雜貨塞得像藝術品一樣穩固，成就感莫名爆棚。'
  },
  'mascot-suit': {
    boss: '「不能拿頭套下來透氣！小朋友在看！再跳三遍可愛的舞！」',
    pain: '布偶裝裡面熱到像移動烤箱，汗流到眼睛都睜不開，頭套還被熊孩子用力拍打。',
    perk: '在裡面偷偷翻白眼、做鬼臉，外面永遠沒人發現！'
  },
  'traffic-cone': {
    boss: '「歪了！第三顆歪了兩公分！全部給我重排到跟尺量的一樣直！」',
    pain: '大太陽下扛著一疊超重的橡膠三角錐來回奔跑，手套裡全是沙子。',
    perk: '排成一條完美筆直的橘色線，強迫症看了超滿足。'
  },
  'bike-pump': {
    boss: '「這個客人趕時間，打氣打快一點！不要只用嘴巴喘氣！」',
    pain: '幫二十台輪胎全扁的腳踏車狂打氣，隔天雙手酸到連湯匙都拿不穩。',
    perk: '客人連聲說「謝謝帥哥／美女」心情瞬間好一半。'
  },
  // Band 2 (20–29 分)
  'window-cleaner': {
    boss: '「那邊逆光還有一條水痕！客人從裡面看超明顯，再爬上去擦一次！」',
    pain: '擦完兩大面落地窗手快抬不起來，剛擦亮不到五分鐘就開始飄毛毛雨。',
    perk: '玻璃亮到透明的那一刻，自己照鏡子都覺得帥氣。'
  },
  'ironing': {
    boss: '「客人的襯衫領子沒燙平！你燙壞一件賠十件薪水喔！」',
    pain: '站在蒸氣熨斗旁邊滿頭大汗，手背不小心燙到一小條紅紅的印子。',
    perk: '皺巴巴的衣服一滑過變筆挺，超級解壓！'
  },
  'recycler': {
    boss: '「這個寶特瓶裡面還有半口飲料你沒倒？重新拆開分類！」',
    pain: '夏天回收場味道超重，還要把一座小山高的紙箱一個個割開壓扁綁緊。',
    perk: '偶爾撿到全新未拆的小擺飾或舊書，像在尋寶一樣。'
  },
  'ticket-tear': {
    boss: '「不要只顧著看海報！那位沒買票的差點走進去了，眼睛睜大！」',
    pain: '假日尖峰連站四小時撕了 800 張票，嘴角笑到快僵硬抽筋。',
    perk: '整天吹著電影院超強冷氣，空氣裡永遠是甜滋滋焦糖爆米花香。'
  },
  'megaphone': {
    boss: '「聲音太小了！對面馬路都聽不到！大聲喊『最後一天』！」',
    pain: '喊到下午三點喉嚨沙啞到像鴨子叫，路人經過還掩住耳朵加速跑掉。',
    perk: '老闆看你喊得這麼賣力，終於賞你一盒超商潤喉糖。'
  },
  'sweet-potato': {
    boss: '「這顆烤焦了！你要常翻面啊！烤焦的自己買回家吃！」',
    pain: '鐵桶旁邊熱到臉紅通通，不小心沒戴好手套還被地瓜燙到「啊」一聲。',
    perk: '寒流來的晚上聞著蜜地瓜香氣，整個人都是暖呼呼的。'
  }
};

function getJobReality(job) {
  if (JOB_REALITY[job.id]) return JOB_REALITY[job.id];
  if (job.band <= 3) {
    return {
      boss: '「手腳再俐落一點！排隊的人越來越多，不要讓客人等太久！」',
      pain: '工時長、體力消耗大，偶爾還得低頭微笑賠不是，下班只想立刻躺平。',
      perk: '領薪水當天直接去夜市大吃一頓慰勞自己！'
    };
  }
  if (job.band <= 5) {
    return {
      boss: '「這組客人比較趕，你多盯一下細節，下班前一定要弄好喔！」',
      pain: '偶爾遇到超難搞的奧客或突發狀況，只能深呼吸告訴自己「為了薪水忍住」。',
      perk: '累積了超強實戰經驗，已經開始能獨當一面啦！'
    };
  }
  if (job.band <= 7) {
    return {
      boss: '「客戶說很喜歡你的提案，不過…能再微調一版，明天早上給嗎？」',
      pain: '需要動腦跟技術，雖然薪水不錯，但偶爾還是會熬夜改稿或修 Bug。',
      perk: '專業實力看得見，老闆跟客戶都開始尊重你的意見囉！'
    };
  }
  return {
    boss: '「老闆，我開除你！這份工作想做不做都由我決定，外面一堆公司搶著要我！」',
    pain: '站得越高責任越重，唯一的煩惱是邀約太多、行程排到明年。',
    perk: '靠硬實力贏得最高薪與絕對話語權，出國度假頭等艙起跳！'
  };
}

export function mount(container, ctx) {
  let score = 59;
  let dex = loadDex();
  let currentRoll = null;
  let selectedJob = null;
  let showThreeYears = false;
  let showOddsModal = false;
  let showDexModal = false;
  let rollingTimer = null;

  if (dex.size > 0 && dex.size > (ctx.getBest(0) || 0)) {
    ctx.setBest(dex.size);
  }

  container.innerHTML = `
    <div id="fc-root" style="position:relative;width:100%;height:100%;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#F5F9F1 0%,#ECF4E6 100%);padding:max(74px,calc(env(safe-area-inset-top) + 66px)) 16px 36px;box-sizing:border-box;font-family:var(--font-body);">
      <style>
        #fc-root * { box-sizing: border-box; }
        .fc-wrap { max-width: 780px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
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
        .fc-comment { font-size: 14.5px; font-weight: 700; color: #3D503D; line-height: 1.45; }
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

        .fc-grid-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 4px; flex-wrap: wrap; }
        .fc-grid-title { font-family: var(--font-display); font-size: 18px; font-weight: 800; color: #2E402E; }
        .fc-grid-sub { font-size: 13px; font-weight: 700; color: #647A64; }

        .fc-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 12px; }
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
        .fc-rev-fancy { font-size: 13px; font-weight: 800; color: #7C8F7C; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .fc-rarity-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 900; border: 1.5px solid; }
        .fc-rev-real-wrap { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
        .fc-rev-real-lbl { font-size: 13px; font-weight: 800; padding: 2px 9px; border-radius: 999px; background: #FF785A; color: #fff; }
        .fc-rev-real { font-family: var(--font-display); font-size: 28px; font-weight: 900; color: #243524; }
        .fc-rev-new { font-size: 12px; font-weight: 800; padding: 3px 9px; border-radius: 999px; background: #FFD166; color: #6B4400; }

        .fc-compare { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        @media (max-width: 560px) { .fc-compare { grid-template-columns: 1fr; } }
        .fc-cmp-box { border-radius: 16px; padding: 12px 14px; font-size: 13.5px; line-height: 1.5; font-weight: 600; }
        .fc-cmp-fancy { background: #F0F8EE; border: 2px solid #C6DFC0; color: #2A4A2E; }
        .fc-cmp-real { background: #FFF2EE; border: 2px solid #FBC7B8; color: #6E2D1E; }
        .fc-cmp-lbl { font-size: 12px; font-weight: 800; margin-bottom: 4px; opacity: 0.85; }

        .fc-reality-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        @media (max-width: 580px) { .fc-reality-grid { grid-template-columns: 1fr; } }
        .fc-real-item { border-radius: 16px; padding: 12px 14px; font-size: 13.5px; line-height: 1.5; font-weight: 700; display: flex; flex-direction: column; gap: 4px; }
        .fc-real-lbl { font-size: 12px; font-weight: 900; opacity: 0.9; }
        .fc-r-daily { background: #FFF2EE; border: 2px solid #FBC7B8; color: #6E2D1E; }
        .fc-r-boss { background: #FFECEF; border: 2px solid #F5A3B2; color: #7E1D32; }
        .fc-r-pain { background: #F1F2F8; border: 2px solid #C8CEE0; color: #36415E; }
        .fc-r-perk { background: #EEF9F2; border: 2px solid #B6E3C7; color: #1E5A38; }

        .fc-meta-box { background: #FFF9E6; border: 2px solid #F2D785; border-radius: 16px; padding: 12px 14px; font-size: 13.5px; color: #5C4308; font-weight: 700; display: flex; flex-direction: column; gap: 6px; }
        .fc-future-box { background: #EEF6FF; border: 2.5px solid #9AC8F5; border-radius: 16px; padding: 13px 15px; font-size: 14px; font-weight: 800; color: #1E4B7A; line-height: 1.5; animation: fcPopIn 0.25s ease; }

        .fc-rev-actions { display: flex; flex-wrap: wrap; gap: 10px; }
        .fc-btn { flex: 1; min-width: 140px; padding: 12px 14px; border-radius: 16px; border: none; font-family: var(--font-display); font-size: 15px; font-weight: 800; cursor: pointer; transition: transform 0.1s; }
        .fc-btn:active { transform: translateY(2px); }
        .fc-btn-purple { background: #8E5CE6; color: #fff; box-shadow: 0 4px 0 #6638B8; }
        .fc-btn-blue { background: #4DA3FF; color: #fff; box-shadow: 0 4px 0 #2A78CC; }
        .fc-btn-mint { background: #3FC198; color: #fff; box-shadow: 0 4px 0 #238E6B; }
        .fc-btn-cream { background: #FFF; color: #384E38; border: 2.5px solid #C8DFC2; box-shadow: 0 4px 0 #C8DFC2; }

        .fc-modal { position: fixed; inset: 0; z-index: 80; background: rgba(30,45,30,0.48); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 14px; }
        .fc-modal-card { width: 100%; max-width: 680px; max-height: 86vh; background: #FFFDF7; border: 3px solid #C8DFC2; border-radius: 26px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.24); }
        .fc-modal-head { padding: 15px 18px; background: #EFF7EC; border-bottom: 2px solid #D4E6CF; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .fc-modal-body { padding: 16px 18px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }

        .fc-odds-row { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; border-radius: 14px; border: 2px solid #E3ECE0; background: #fff; }
        .fc-odds-row.hit { border-color: #FF8E72; background: #FFF6F2; box-shadow: 0 0 0 2px rgba(255,142,114,0.2); }
        .fc-odds-top { display: flex; align-items: center; justify-content: space-between; font-size: 13.5px; font-weight: 800; gap: 8px; }
        .fc-bar-bg { height: 10px; border-radius: 999px; background: #EDF3EB; overflow: hidden; }
        .fc-bar-fill { height: 100%; border-radius: 999px; transition: width 0.3s ease; }

        .fc-table { width: 100%; border-collapse: collapse; font-size: 12px; font-weight: 700; text-align: center; }
        .fc-table th, .fc-table td { padding: 7px 4px; border-bottom: 1.5px solid #E3ECE0; }
        .fc-table th { background: #F1F8EE; color: #365036; font-weight: 800; }
        .fc-table tr.cur td { background: #FFF4DF; color: #8A4F00; font-weight: 900; }

        .fc-dex-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
        .fc-dex-item { border-radius: 16px; padding: 12px; border: 2px solid #D5E5D0; background: #fff; display: flex; flex-direction: column; gap: 4px; }
        .fc-dex-item.locked { background: #F2F5F0; border-style: dashed; color: #8A9A8A; }

        .fc-lotto-banner { background: #FFF0EE; border: 2.5px solid #FF9A8B; border-radius: 18px; padding: 12px 15px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; color: #9C2C1E; font-weight: 800; font-size: 14px; }
        .fc-lotto-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 8px; }
        @media (max-width: 520px) { .fc-lotto-grid { grid-template-columns: 1fr 1fr; gap: 7px; } }
        .fc-lotto-item { background: #fff; border: 2.5px solid #D5E4D0; border-radius: 16px; padding: 10px 10px; display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 800; color: #2F412F; line-height: 1.25; transition: transform 0.08s, border-color 0.08s, background 0.08s, box-shadow 0.08s; }
        .fc-lotto-item.active { background: #FFF1D6; border-color: #FF944D; transform: scale(1.04); box-shadow: 0 0 0 3px rgba(255,148,77,0.32); z-index: 2; }
        .fc-lotto-item.picked { background: #FFE6DE; border-color: #FF5D3A; color: #9B240C; transform: scale(1.04); box-shadow: 0 0 0 4px rgba(255,93,58,0.28); z-index: 3; }

        /* Desktop & large touchscreen PC enlargement */
        @media (min-width: 900px) {
          .fc-wrap { max-width: 1180px; gap: 22px; }
          .fc-title-pill { font-size: 21px; padding: 10px 22px; }
          .fc-dex-btn { font-size: 18px; padding: 10px 20px; }

          .fc-paper { padding: 28px 32px 30px; border-radius: 30px; }
          .fc-score-badge { padding: 12px 24px; border-radius: 24px; }
          .fc-score-input { width: 126px; font-size: 66px; }
          .fc-score-unit { font-size: 26px; }
          .fc-tier-tag { font-size: 16px; padding: 6px 16px; }
          .fc-comment { font-size: 19px; line-height: 1.5; }
          .fc-slot-meter { font-size: 16px; gap: 8px; }
          .fc-dot { width: 18px; height: 18px; }

          .fc-slider-wrap { margin-top: 22px; gap: 14px; }
          .fc-step-btn { width: 56px; height: 56px; font-size: 22px; border-radius: 16px; }
          .fc-slider { height: 18px; }

          .fc-presets { margin-top: 16px; gap: 10px; }
          .fc-chip { font-size: 16px; padding: 10px 18px; }

          .fc-go-btn { margin-top: 22px; padding: 18px 26px; font-size: 26px; border-radius: 24px; }

          .fc-grid-title { font-size: 24px; }
          .fc-grid-sub { font-size: 16px; }

          .fc-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
          .fc-card { padding: 22px 20px; gap: 12px; border-radius: 26px; }
          .fc-card-emoji { width: 48px !important; height: 48px !important; font-size: 26px !important; }
          .fc-card-dept { font-size: 13.5px; padding: 4px 12px; }
          .fc-card-fancy { font-size: 22px; line-height: 1.35; }
          .fc-card-cta { font-size: 15px; }

          .fc-card-locked { min-height: 176px; padding: 22px 18px; border-radius: 26px; }
          .fc-card-locked .lk-ico { font-size: 34px; }
          .fc-card-locked .lk-txt { font-size: 17px; }
          .fc-card-locked .lk-sub { font-size: 14px; }

          .fc-lotto-banner { font-size: 18px; padding: 16px 22px; border-radius: 22px; }
          .fc-lotto-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
          .fc-lotto-item { font-size: 17.5px; padding: 16px 16px; gap: 12px; border-radius: 20px; line-height: 1.3; }
          .fc-lotto-item > span:first-child { font-size: 32px !important; }

          .fc-reveal { padding: 30px 30px; gap: 20px; border-radius: 30px; }
          .fc-rev-ico { width: 92px; height: 92px; font-size: 52px; border-radius: 28px; }
          .fc-rev-fancy { font-size: 17px; }
          .fc-rarity-pill { font-size: 14.5px; padding: 4px 13px; }
          .fc-rev-real-lbl { font-size: 16px; padding: 4px 12px; }
          .fc-rev-real { font-size: 38px; }
          .fc-rev-new { font-size: 14px; padding: 4px 12px; }
          .fc-cmp-box { font-size: 17px; padding: 16px 18px; border-radius: 20px; line-height: 1.6; }
          .fc-cmp-lbl { font-size: 15px; margin-bottom: 6px; }
          .fc-real-item { font-size: 16.5px; padding: 16px 18px; border-radius: 20px; line-height: 1.55; gap: 6px; }
          .fc-real-lbl { font-size: 14.5px; }
          .fc-meta-box { font-size: 17px; padding: 16px 20px; border-radius: 20px; gap: 8px; }
          .fc-future-box { font-size: 18px; padding: 18px 20px; border-radius: 20px; }
          .fc-btn { font-size: 18.5px; padding: 15px 18px; border-radius: 18px; }

          .fc-modal-card { max-width: 880px !important; border-radius: 30px; border-width: 4px; }
          .fc-modal-head { padding: 20px 26px; }
          .fc-modal-head > div { font-size: 23px !important; }
          .fc-modal-head button { font-size: 16px !important; padding: 8px 18px !important; }
          .fc-modal-body { padding: 26px 28px; gap: 18px; }

          .fc-odds-top { font-size: 17px; }
          .fc-odds-top > span:last-child { font-size: 20px !important; }
          .fc-table { font-size: 14.5px; }
          .fc-table th, .fc-table td { padding: 10px 8px; }
          .fc-table td:last-child { font-size: 14px !important; line-height: 1.55 !important; }

          .fc-dex-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 14px; }
          .fc-dex-item { padding: 16px; border-radius: 18px; }
        }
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
                <span>分數等級：</span>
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
            <button class="fc-chip" type="button" data-val="5">💀 5 分</button>
            <button class="fc-chip" type="button" data-val="25">😵 25 分</button>
            <button class="fc-chip" type="button" data-val="55">😅 55 分</button>
            <button class="fc-chip" type="button" data-val="68">🙂 68 分</button>
            <button class="fc-chip" type="button" data-val="84">😎 84 分</button>
            <button class="fc-chip" type="button" data-val="100">👑 100 分</button>
            <button id="fc-rand" class="fc-chip rand" type="button">🎲 隨機抽分</button>
          </div>

          <button id="fc-go" class="fc-go-btn" type="button">🔮 揭曉我的未來職業！</button>
        </section>

        <div id="fc-stage"></div>
      </div>

      <div id="fc-popup-modal" class="fc-modal" style="display:none;z-index:75;"></div>
      <div id="fc-odds-modal" class="fc-modal" style="display:none;z-index:85;"></div>
      <div id="fc-dex-modal" class="fc-modal" style="display:none;z-index:85;"></div>
    </div>
  `;

  const scoreInput = container.querySelector('#fc-score-input');
  const sliderEl = container.querySelector('#fc-slider');
  const tierTagEl = container.querySelector('#fc-tier-tag');
  const commentEl = container.querySelector('#fc-comment');
  const dotsEl = container.querySelector('#fc-dots');
  const slotTxtEl = container.querySelector('#fc-slot-txt');
  const goBtn = container.querySelector('#fc-go');
  const stageEl = container.querySelector('#fc-stage');
  const dexBtn = container.querySelector('#fc-dex-btn');
  const dexCountEl = container.querySelector('#fc-dex-count');
  const popupModalEl = container.querySelector('#fc-popup-modal');
  const oddsModalEl = container.querySelector('#fc-odds-modal');
  const dexModalEl = container.querySelector('#fc-dex-modal');

  function setScore(val, playTick = false) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(val) || 0)));
    score = clamped;
    scoreInput.value = String(score);
    sliderEl.value = String(score);
    const b = getBracket(score);
    scoreInput.style.color = b.color;
    tierTagEl.textContent = `${b.badge} · ${b.label}`;
    tierTagEl.style.background = b.bg;
    tierTagEl.style.color = b.color;
    commentEl.textContent = b.comment(score);

    const bw = getBandWeights(score);
    const poolCount = CAREERS.filter((c) => (bw[c.band] || 0) > 0).length;
    dotsEl.innerHTML = '';
    for (let i = 0; i < 10; i++) {
      const d = document.createElement('span');
      d.className = `fc-dot${i <= b.band ? ' on' : ''}`;
      dotsEl.appendChild(d);
    }
    slotTxtEl.textContent = `獎池共 ${poolCount} 種可能（全部列出直接抽！）`;
    goBtn.textContent = score < 10
      ? `🎲 列出 0～9 分全部 ${poolCount} 種・強制抽籤！`
      : `🎲 列出 ${b.min}～${b.max} 分全部 ${poolCount} 種・開始抽籤！`;
    if (playTick) ctx.sound.click();
  }

  function renderCards(shuffling = false) {
    if (!currentRoll) {
      stageEl.innerHTML = `
        <div style="text-align:center;padding:24px 16px;color:#6A806A;font-size:14px;font-weight:700;">
          👆 拖動滑桿或點選分數，再按「揭曉我的未來職業」！分數越高可選越多、稀有好職業機率越高喔！
        </div>
      `;
      return;
    }

    const { cards } = currentRoll;
    const lockedCount = 9 - cards.length;

    let html = `
      <div class="fc-grid-head">
        <div class="fc-grid-title">🎯 ${score} 分可選的未來職業（點一張簽約！）</div>
        <div class="fc-grid-sub">已解鎖 ${cards.length} / 9 格・選完可看機率表</div>
      </div>
      <div class="fc-cards">
    `;

    cards.forEach((job, idx) => {
      html += `
        <button class="fc-card${shuffling ? ' shuffling' : ''}" type="button" data-idx="${idx}">
          <div class="fc-card-top">
            <span class="fc-card-emoji" style="width:36px;height:36px;border-radius:12px;background:#FFF4EC;border:2px dashed #FFBDA8;display:grid;place-items:center;font-size:20px;font-weight:900;color:#E0603E;">？</span>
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
          <div class="lk-sub">需要 ${req} 分以上解鎖！</div>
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

    const r = RARITY[job.tier];
    if (job.tier === 5) {
      ctx.sound.firework();
      ctx.scorePop?.(`UR ${job.realTitle}！`, { sub: `${job.emoji} 傳說夢幻大獎！`, theme: 'gold', duration: 1300 });
    } else if (job.tier === 4) {
      ctx.sound.win();
      ctx.scorePop?.(`SSR ${job.realTitle}！`, { sub: `${job.emoji} 恭喜錄取高薪職缺！`, theme: 'gold', duration: 1200 });
    } else if (job.tier === 3) {
      ctx.sound.bigEat();
      ctx.scorePop?.(`SR ${job.realTitle}！`, { sub: `${job.emoji} 專業技術職！`, theme: 'mint', duration: 1100 });
    } else {
      ctx.sound.pop();
      ctx.scorePop?.(`其實是…\n${job.realTitle}！`, { sub: `${job.emoji} ${r.code} ${r.name}`, theme: 'coral', duration: 1200 });
    }

    renderReveal(isNew);
  }

  function renderReveal(isNew = false) {
    const job = selectedJob;
    if (!job) return;
    const r = RARITY[job.tier];
    const rollOdds = currentRoll?.odds || getOddsForScore(score);
    const hitPct = rollOdds[job.tier] ?? 0;

    stageEl.innerHTML = `
      <div class="fc-reveal">
        <div class="fc-rev-head">
          <div class="fc-rev-ico">${job.emoji}</div>
          <div style="flex:1;min-width:180px;">
            <div class="fc-rev-fancy">
              <span class="fc-rarity-pill" style="background:${r.bg};color:${r.color};border-color:${r.border};">${r.emoji} ${r.code} ${r.name}（機率 ${hitPct}%）</span>
              <span>✨ ${job.fancyTitle}</span>
            </div>
            <div class="fc-rev-real-wrap">
              <span class="fc-rev-real-lbl">翻譯成人話</span>
              <span class="fc-rev-real">${job.realTitle}</span>
              ${isNew ? '<span class="fc-rev-new">NEW 收錄圖鑑！</span>' : ''}
            </div>
          </div>
        </div>

        <div class="fc-cmp-box fc-cmp-fancy">
          <div class="fc-cmp-lbl">📜 徵才簡章這樣寫</div>
          <div>${job.fancyDesc}</div>
        </div>

        <div class="fc-reality-grid">
          <div class="fc-real-item fc-r-daily">
            <div class="fc-real-lbl">😂 實際日常</div>
            <div>${job.realDesc}</div>
          </div>
          <div class="fc-real-item fc-r-boss">
            <div class="fc-real-lbl">😤 ${job.band <= 5 ? '老闆／客人會這樣罵' : job.band >= 8 ? '😎 你對老闆說（霸氣反轉）' : '客人／老闆會這樣說'}</div>
            <div>${getJobReality(job).boss}</div>
          </div>
          <div class="fc-real-item fc-r-pain">
            <div class="fc-real-lbl">🥲 ${job.band <= 5 ? '最卑微／崩潰瞬間' : '高壓／小煩惱'}</div>
            <div>${getJobReality(job).pain}</div>
          </div>
          <div class="fc-real-item fc-r-perk">
            <div class="fc-real-lbl">🍜 下班小確幸</div>
            <div>${getJobReality(job).perk}</div>
          </div>
        </div>

        <div class="fc-meta-box">
          <div>💰 薪資潛力：${job.salary}</div>
          <div>💬 命運吐槽：${job.roast}</div>
        </div>

        ${showThreeYears ? `<div class="fc-future-box">⏳ ${job.threeYears}</div>` : ''}

        <div class="fc-rev-actions">
          ${job.band >= 8 ? `<button id="fc-fire-boss" class="fc-btn" type="button" style="background:linear-gradient(180deg,#FFD166,#F0A500);color:#5A3500;box-shadow:0 4px 0 #C47E00;">😎 開除老闆！</button>` : ''}
          <button id="fc-odds-btn" class="fc-btn fc-btn-purple" type="button">📊 查看機率表</button>
          ${!showThreeYears ? `<button id="fc-3yr" class="fc-btn fc-btn-blue" type="button">🎰 3 年後發展</button>` : ''}
          <button id="fc-back-cards" class="fc-btn fc-btn-cream" type="button">↩️ 看其他選項</button>
          <button id="fc-reroll" class="fc-btn fc-btn-mint" type="button">🔄 換分數重測</button>
        </div>
      </div>
    `;

    const fireBtn = stageEl.querySelector('#fc-fire-boss');
    if (fireBtn) {
      fireBtn.addEventListener('click', () => {
        ctx.sound.firework();
        ctx.scorePop?.('我開除你！😎', { sub: '想做不做都由我！', theme: 'gold', duration: 1300 });
      });
    }

    stageEl.querySelector('#fc-odds-btn').addEventListener('click', () => {
      ctx.sound.click();
      showOddsModal = true;
      renderOddsModal();
    });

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

  function renderOddsModal() {
    if (!showOddsModal) {
      oddsModalEl.style.display = 'none';
      return;
    }
    oddsModalEl.style.display = 'flex';
    const b = currentRoll?.bracket || getBracket(score);
    const odds = currentRoll?.odds || getOddsForScore(score);
    const hitTier = selectedJob?.tier || null;

    const sampleExamples = {
      1: '洗碗工、掃地工、公廁清潔、拔草、發傳單、收手推車、擦玻璃、警衛…',
      2: '美食外送員、超商店員、手搖飲、洗車、鹽酥雞、夜市老闆…',
      3: '麵包師傅、髮型師、早餐店老闆、美甲師、冷氣師傅、影音剪輯…',
      4: '軟體工程師、建築師、獸醫師、同步口譯員、民航機師、牙醫師、半導體工程師…',
      5: '太空人、AI 科學家、科技 CEO、米其林主廚、深海科學家、遊戲製作人、腦神經外科名醫…'
    };

    oddsModalEl.innerHTML = `
      <div class="fc-modal-card" style="max-width:720px;">
        <div class="fc-modal-head">
          <div style="font-family:var(--font-display);font-size:18px;font-weight:800;color:#2E402E;">📊 10 段分數職業分類＆機率表（本次 ${score} 分）</div>
          <button id="fc-odds-close" type="button" style="border:none;background:#fff;border:2px solid #C8DFC2;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;color:#2E402E;">關閉 ✕</button>
        </div>
        <div class="fc-modal-body">
          <div style="font-size:13px;font-weight:700;color:#4B614B;background:#F3FAF0;border:2px solid #CFE3CA;border-radius:14px;padding:10px 12px;line-height:1.5;">
            🎯 目前分數 <b>${score} 分</b>（${b.label}）：分數越高，<b>獎池等級越高</b>，越容易直接抽出靠個人實力的 <b>SSR / UR 高階職業</b>！
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            ${[5, 4, 3, 2, 1].map((t) => {
              const r = RARITY[t];
              const pct = odds[t] || 0;
              const isHit = hitTier === t;
              return `
                <div class="fc-odds-row${isHit ? ' hit' : ''}">
                  <div class="fc-odds-top">
                    <span style="color:${r.color};">${r.emoji} ${r.code} ${r.name}${isHit ? ' 🎯 你剛抽到這個！' : ''}</span>
                    <span style="font-family:var(--font-display);font-size:16px;color:${pct > 0 ? r.color : '#9AA69A'};">${pct}%</span>
                  </div>
                  <div class="fc-bar-bg">
                    <div class="fc-bar-fill" style="width:${pct}%;background:${r.color};"></div>
                  </div>
                  <div style="font-size:11.5px;color:#6A7D6A;font-weight:600;">代表職業：${sampleExamples[t]}</div>
                </div>
              `;
            }).join('')}
          </div>

          <div>
            <div style="font-family:var(--font-display);font-size:15px;font-weight:800;color:#2E402E;margin-bottom:6px;">🗂️ 詳細 10 分段職業分類總表（0～100 分）</div>
            <div style="overflow-x:auto;border:2px solid #D8E7D4;border-radius:14px;background:#fff;">
              <table class="fc-table" style="text-align:left;">
                <thead>
                  <tr>
                    <th style="text-align:center;white-space:nowrap;">分數</th>
                    <th style="text-align:center;white-space:nowrap;">獎池</th>
                    <th>專屬區間職業（共 ${CAREERS.length} 種・全靠實力）</th>
                  </tr>
                </thead>
                <tbody>
                  ${BRACKETS.map((row) => {
                    const isCur = row.band === b.band;
                    const jobs = CAREERS.filter((c) => c.band === row.band);
                    const jobNames = jobs.map((j) => `${j.emoji}${j.realTitle}`).join('、');
                    return `
                      <tr class="${isCur ? 'cur' : ''}">
                        <td style="text-align:center;white-space:nowrap;font-weight:800;">${row.min}～${row.max}</td>
                        <td style="text-align:center;white-space:nowrap;">${CAREERS.filter((c) => (row.bandWeights[c.band] || 0) > 0).length}種</td>
                        <td style="font-size:11.5px;line-height:1.45;">${jobNames}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    oddsModalEl.querySelector('#fc-odds-close').addEventListener('click', () => {
      showOddsModal = false;
      renderOddsModal();
    });
  }

  function openUnderTenPopup(job, isNew = false, revealed = false) {
    selectedJob = job;
    const r = RARITY[job.tier];
    popupModalEl.style.display = 'flex';

    if (!revealed) {
      // 第一階段：只彈出好聽的名字，不劇透真相！
      popupModalEl.innerHTML = `
        <div class="fc-modal-card" style="max-width:520px;border-color:#FF9A76;">
          <div class="fc-modal-head" style="background:#FFF3EB;border-bottom-color:#FBC8B8;">
            <div style="font-family:var(--font-display);font-size:18px;font-weight:900;color:#B83B1D;">🎉 命運分配結果出爐！</div>
            <button id="fc-pop-close" type="button" style="border:none;background:#fff;border:2px solid #F5B5A2;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;color:#9C2C1E;">先看列表 ✕</button>
          </div>
          <div class="fc-modal-body" style="align-items:center;text-align:center;padding:28px 22px;gap:16px;">
            <div style="font-size:13px;font-weight:800;color:#2F7A48;background:#EFF7EC;padding:4px 12px;border-radius:999px;border:1.5px solid #C6DFC0;">${job.dept}</div>
            <div id="fc-pop-teaser" style="cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;">
              <div style="width:92px;height:92px;border-radius:28px;background:#FFF4EC;border:3.5px dashed #FFBDA8;display:grid;place-items:center;font-size:48px;font-weight:900;color:#E0603E;box-shadow:0 8px 20px rgba(255,120,90,0.15);">？</div>
              <div style="font-family:var(--font-display);font-size:clamp(22px,6vw,28px);font-weight:900;color:#233323;line-height:1.3;">${job.fancyTitle}</div>
              <div style="font-size:13.5px;font-weight:700;color:#6E7F6E;">聽起來超厲害對吧…？點下去看看實際上在做什麼！</div>
            </div>
            <button id="fc-pop-reveal" class="fc-go-btn" type="button" style="margin-top:4px;font-size:18px;padding:14px 18px;">✨ 點擊揭曉職業真相！</button>
          </div>
        </div>
      `;

      const doReveal = () => {
        showThreeYears = false;
        const newlyUnlocked = !dex.has(job.id);
        if (newlyUnlocked) {
          dex.add(job.id);
          saveDex(dex);
          dexCountEl.textContent = `${dex.size}/${CAREERS.length}`;
          if (dex.size > (ctx.getBest(0) || 0)) ctx.setBest(dex.size);
        }
        ctx.sound.bigEat();
        ctx.scorePop?.(`其實是…\n${job.realTitle}！`, {
          sub: `${job.emoji} ${r.code} ${r.name}`,
          theme: 'coral',
          duration: 1200
        });
        openUnderTenPopup(job, newlyUnlocked, true);
      };

      popupModalEl.querySelector('#fc-pop-close').addEventListener('click', () => {
        popupModalEl.style.display = 'none';
      });
      popupModalEl.querySelector('#fc-pop-reveal').addEventListener('click', doReveal);
      popupModalEl.querySelector('#fc-pop-teaser').addEventListener('click', doReveal);
      return;
    }

    // 第二階段：揭曉完整職業細節
    popupModalEl.innerHTML = `
      <div class="fc-modal-card" style="max-width:600px;border-color:#FF8E72;">
        <div class="fc-modal-head" style="background:#FFF0EA;border-bottom-color:#FBC8B8;">
          <div style="font-family:var(--font-display);font-size:18px;font-weight:900;color:#B83B1D;">🔍 職業真相大公開！</div>
          <button id="fc-pop-close" type="button" style="border:none;background:#fff;border:2px solid #F5B5A2;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;color:#9C2C1E;">回全部列表 ✕</button>
        </div>
        <div class="fc-modal-body">
          <div class="fc-rev-head">
            <div class="fc-rev-ico">${job.emoji}</div>
            <div style="flex:1;min-width:180px;">
              <div class="fc-rev-fancy">
                <span class="fc-rarity-pill" style="background:${r.bg};color:${r.color};border-color:${r.border};">${r.emoji} ${r.code} ${r.name}（機率 ${(currentRoll?.odds || getOddsForScore(score))[job.tier] ?? 0}%）</span>
                <span>✨ ${job.fancyTitle}</span>
              </div>
              <div class="fc-rev-real-wrap">
                <span class="fc-rev-real-lbl">翻譯成人話</span>
                <span class="fc-rev-real">${job.realTitle}</span>
                ${isNew ? '<span class="fc-rev-new">NEW 收錄圖鑑！</span>' : ''}
              </div>
            </div>
          </div>

          <div class="fc-cmp-box fc-cmp-fancy">
            <div class="fc-cmp-lbl">📜 徵才簡章這樣寫</div>
            <div>${job.fancyDesc}</div>
          </div>

          <div class="fc-reality-grid">
            <div class="fc-real-item fc-r-daily">
              <div class="fc-real-lbl">😂 實際日常</div>
              <div>${job.realDesc}</div>
            </div>
            <div class="fc-real-item fc-r-boss">
              <div class="fc-real-lbl">😤 ${job.band <= 5 ? '老闆／客人會這樣罵' : job.band >= 8 ? '😎 你對老闆說（霸氣反轉）' : '客人／老闆會這樣說'}</div>
              <div>${getJobReality(job).boss}</div>
            </div>
            <div class="fc-real-item fc-r-pain">
              <div class="fc-real-lbl">🥲 ${job.band <= 5 ? '最卑微／崩潰瞬間' : '高壓／小煩惱'}</div>
              <div>${getJobReality(job).pain}</div>
            </div>
            <div class="fc-real-item fc-r-perk">
              <div class="fc-real-lbl">🍜 下班小確幸</div>
              <div>${getJobReality(job).perk}</div>
            </div>
          </div>

          <div class="fc-meta-box">
            <div>💰 薪資潛力：${job.salary}</div>
            <div>💬 命運吐槽：${job.roast}</div>
          </div>

          ${showThreeYears ? `<div class="fc-future-box">⏳ ${job.threeYears}</div>` : ''}

          <div class="fc-rev-actions">
            ${job.band >= 8 ? `<button id="fc-pop-fire-boss" class="fc-btn" type="button" style="background:linear-gradient(180deg,#FFD166,#F0A500);color:#5A3500;box-shadow:0 4px 0 #C47E00;">😎 開除老闆！</button>` : ''}
            <button id="fc-pop-odds" class="fc-btn fc-btn-purple" type="button">📊 查看機率表</button>
            ${!showThreeYears ? `<button id="fc-pop-3yr" class="fc-btn fc-btn-blue" type="button">🎰 3 年後發展</button>` : ''}
            <button id="fc-pop-again" class="fc-btn fc-btn-mint" type="button">🎲 不服再抽一次！</button>
          </div>
        </div>
      </div>
    `;

    popupModalEl.querySelector('#fc-pop-close').addEventListener('click', () => {
      popupModalEl.style.display = 'none';
    });
    const popFireBtn = popupModalEl.querySelector('#fc-pop-fire-boss');
    if (popFireBtn) {
      popFireBtn.addEventListener('click', () => {
        ctx.sound.firework();
        ctx.scorePop?.('我開除你！😎', { sub: '想做不做都由我！', theme: 'gold', duration: 1300 });
      });
    }
    popupModalEl.querySelector('#fc-pop-odds').addEventListener('click', () => {
      ctx.sound.click();
      showOddsModal = true;
      renderOddsModal();
    });
    const btn3 = popupModalEl.querySelector('#fc-pop-3yr');
    if (btn3) {
      btn3.addEventListener('click', () => {
        showThreeYears = true;
        ctx.sound.win();
        ctx.scorePop?.('3 年後大逆轉！', { theme: 'gold', duration: 900 });
        openUnderTenPopup(job, false, true);
      });
    }
    popupModalEl.querySelector('#fc-pop-again').addEventListener('click', () => {
      popupModalEl.style.display = 'none';
      triggerRoll();
    });
  }

  function runUnderTenLottery() {
    const b = getBracket(score);
    const bw = getBandWeights(score);
    const pool = CAREERS.filter((c) => (bw[c.band] || 0) > 0);
    // Weighted pick obeying the score's exact band probability!
    const targetBand = pickWeightedKey(bw);
    const bandPool = pool.filter((c) => c.band === targetBand);
    const winner = bandPool.length > 0
      ? bandPool[Math.floor(Math.random() * bandPool.length)]
      : pool[Math.floor(Math.random() * pool.length)];
    const winnerIdx = Math.max(0, pool.findIndex((c) => c.id === winner.id));

    currentRoll = { bracket: b, odds: getOddsForScore(score), cards: pool };
    selectedJob = null;
    showThreeYears = false;
    popupModalEl.style.display = 'none';

    const bannerStyle = `background:${b.bg};border-color:${b.color};color:${b.color};`;
    const bannerTxt = score < 10
      ? `⚠️ ${score} 分（0～9 分）！沒得選，以下全部 ${pool.length} 種基礎打工直接抽（下方每格都能點開看！）`
      : `🎯 ${score} 分（${b.label}）全部 ${pool.length} 種可能都在這！（下方每格都能點開看！）`;

    stageEl.innerHTML = `
      <div class="fc-lotto-banner" style="${bannerStyle}">
        <span>${bannerTxt}</span>
        <button id="fc-lotto-reroll" type="button" style="border:none;background:${b.color};color:#fff;border-radius:999px;padding:6px 14px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,0.2);">🎲 再抽一次</button>
      </div>
      <div class="fc-lotto-grid">
        ${pool.map((j, i) => `
          <button class="fc-lotto-item" type="button" data-lidx="${i}" style="cursor:pointer;text-align:left;">
            <span style="width:28px;height:28px;border-radius:10px;background:#FFF4EC;border:2px dashed #FFBDA8;display:grid;place-items:center;font-size:15px;font-weight:900;color:#E0603E;flex-shrink:0;">？</span>
            <span>${j.fancyTitle}</span>
          </button>
        `).join('')}
      </div>
    `;

    stageEl.querySelector('#fc-lotto-reroll').addEventListener('click', () => triggerRoll());

    // 每次抽完，下方所有卡片都維持隱藏中；點下去會先顯示好聽頭銜，再按一次才揭曉真相！
    const items = [...stageEl.querySelectorAll('.fc-lotto-item')];
    items.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.lidx);
        const job = pool[idx];
        if (!job) return;
        ctx.sound.click();
        showThreeYears = false;
        openUnderTenPopup(job, false, false);
      });
    });

    let step = 0;
    const totalSteps = 14;
    let lastIdx = -1;

    const hop = () => {
      if (lastIdx >= 0 && items[lastIdx]) items[lastIdx].classList.remove('active');
      if (step < totalSteps) {
        let nextIdx = Math.floor(Math.random() * pool.length);
        if (nextIdx === lastIdx && pool.length > 1) nextIdx = (nextIdx + 1) % pool.length;
        items[nextIdx]?.classList.add('active');
        lastIdx = nextIdx;
        ctx.sound.click();
        step += 1;
        const delay = Math.round(60 + (step / totalSteps) * 140);
        rollingTimer = setTimeout(hop, delay);
      } else {
        items[winnerIdx]?.classList.add('picked');
        items[winnerIdx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        ctx.sound.pop();
        // 先用好聽的名字彈出來，不提前劇透！
        ctx.scorePop?.(`✨ ${winner.fancyTitle}！`, {
          sub: '點擊揭曉真相！',
          theme: 'gold',
          duration: 1100
        });

        rollingTimer = setTimeout(() => {
          openUnderTenPopup(winner, !dex.has(winner.id), false);
        }, 320);
      }
    };

    ctx.sound.pop();
    rollingTimer = setTimeout(hop, 70);
  }

  function triggerRoll() {
    clearTimeout(rollingTimer);
    popupModalEl.style.display = 'none';
    selectedJob = null;

    // 全部 0～100 分統一採用「列出全部可能 → 跑馬燈抽籤 → 先彈好聽頭銜 → 點開看真相」！
    runUnderTenLottery();
    return;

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
        const b = currentRoll.bracket;
        ctx.scorePop?.(`${b.slots} 個職業可選！`, {
          sub: b.slots === 9 ? '學霸特權！9 格全開 👑' : '快挑一個最順眼的頭銜！',
          theme: b.slots >= 8 ? 'gold' : b.slots <= 3 ? 'coral' : 'mint',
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
    dexModalEl.innerHTML = `
      <div class="fc-modal-card">
        <div class="fc-modal-head">
          <div style="font-family:var(--font-display);font-size:18px;font-weight:800;color:#2E402E;">📚 未來職業圖鑑（${dex.size} / ${CAREERS.length}）</div>
          <button id="fc-dex-close" type="button" style="border:none;background:#fff;border:2px solid #C8DFC2;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;color:#2E402E;">關閉 ✕</button>
        </div>
        <div class="fc-modal-body">
          <div class="fc-dex-grid">
            ${CAREERS.map((c) => {
              const r = RARITY[c.tier];
              const unlocked = dex.has(c.id);
              if (unlocked) {
                return `
                  <div class="fc-dex-item" style="border-color:${r.border};">
                    <div style="display:flex;align-items:center;justify-content:space-between;">
                      <span style="font-size:22px;">${c.emoji}</span>
                      <span style="font-size:11px;font-weight:900;color:${r.color};background:${r.bg};padding:2px 8px;border-radius:999px;">${r.emoji} ${r.code}</span>
                    </div>
                    <div style="font-size:13px;font-weight:800;color:#233323;line-height:1.3;">${c.fancyTitle}</div>
                    <div style="font-size:12px;font-weight:800;color:#E86240;">＝ ${c.realTitle}</div>
                  </div>
                `;
              }
              return `
                <div class="fc-dex-item locked">
                  <div style="display:flex;align-items:center;justify-content:space-between;">
                    <span style="font-size:18px;">🔒</span>
                    <span style="font-size:11px;font-weight:800;color:${r.color};">${r.code} ${r.name}</span>
                  </div>
                  <div style="font-size:13px;font-weight:800;">尚未解鎖</div>
                  <div style="font-size:11px;font-weight:700;">多多嘗試不同分數吧！</div>
                </div>
              `;
            }).join('')}
          </div>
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

  popupModalEl.addEventListener('click', (e) => {
    if (e.target === popupModalEl) {
      popupModalEl.style.display = 'none';
    }
  });

  oddsModalEl.addEventListener('click', (e) => {
    if (e.target === oddsModalEl) {
      showOddsModal = false;
      renderOddsModal();
    }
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
