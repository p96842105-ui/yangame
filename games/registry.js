// ============================================================================
// Yangame Game Registry — Single Source of Truth (Style 08 Collectible Cards)
// 新增一款小遊戲只要：
// 1. 在 games/<game-id>/game.js 匯出 mount(container, ctx) 並回傳 destroy()
// 2. 在上方 import 並在 GAMES 陣列加一筆卡片設定即可自動出現在大廳！
// ============================================================================

import * as ballEat from './ball-eat/game.js';
import * as game2048 from './game-2048/game.js';
import * as gameReaction from './game-reaction/game.js';
import * as gameMemory from './game-memory/game.js';

export const CATEGORIES = [
  { id: 'all', label: '全部卡牌' },
  { id: 'physics', label: '物理手感' },
  { id: 'action', label: '動作吞噬' },
  { id: 'puzzle', label: '益智動腦' },
  { id: 'reflex', label: '反應挑戰' },
  { id: 'upcoming', label: '籌備中' }
];

export const GAMES = [
  {
    id: 'ball-eat',
    title: 'Q 球大吞噬',
    category: 'action',
    categoryLabel: '吞噬',
    stars: '★★★',
    status: 'playable',
    featured: true,
    edgeToEdge: true,
    coverImg: './assets/cover-ball-eat.jpg',
    bgColor: '#FFE8D6',
    borderColor: '#FF9A76',
    footerBg: '#FFE8D6',
    footerColor: '#C84B24',
    emoji: '🫧',
    description: '吃掉小球球慢慢長大，小心閃開超大球，長大後把全場通通吸光！',
    bestFormat: (v) => `最大尺寸 ${v}`,
    module: ballEat
  },
  {
    id: 'game-2048',
    title: 'Q 萌 2048',
    category: 'puzzle',
    categoryLabel: '益智',
    stars: '★★☆',
    status: 'playable',
    bgColor: '#E3F4FF',
    borderColor: '#72C8F0',
    footerBg: '#E3F4FF',
    footerColor: '#2579A8',
    emoji: '🧁',
    description: '滑動合併相同數字方塊，挑戰合成 2048！',
    bestFormat: (v) => `最高 ${v} 分`,
    module: game2048
  },
  {
    id: 'game-reaction',
    title: '閃電反應王',
    category: 'reflex',
    categoryLabel: '反應',
    stars: '★★☆',
    status: 'playable',
    bgColor: '#E0F9F1',
    borderColor: '#6ED4B4',
    footerBg: '#E0F9F1',
    footerColor: '#1B8265',
    emoji: '⚡',
    description: '變薄荷綠的瞬間立刻點下去，測出你的毫秒極限！',
    bestFormat: (v) => `最快 ${v} ms`,
    module: gameReaction
  },
  {
    id: 'game-memory',
    title: '甜點記憶翻牌',
    category: 'puzzle',
    categoryLabel: '益智',
    stars: '★★☆',
    status: 'playable',
    bgColor: '#FFF0F5',
    borderColor: '#FF9EB8',
    footerBg: '#FFF0F5',
    footerColor: '#C43B60',
    emoji: '🍓',
    description: '翻開甜點找出全部成對夥伴，挑戰最少步數！',
    bestFormat: (v) => `最佳 ${v} 步`,
    module: gameMemory
  },
  // Upcoming Physics Games (ready to pick & build!)
  {
    id: 'glider-stars',
    title: '雲端滑翔吃星星',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'upcoming',
    bgColor: '#E6F5FF',
    borderColor: '#89CFF0',
    footerBg: '#F0F7FC',
    footerColor: '#5B7C94',
    emoji: '🪂',
    description: '乘著上升氣流滑翔，在雲海裡收集星星糖！'
  },
  {
    id: 'mini-golf',
    title: '口袋Ｑ版高爾夫',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'upcoming',
    bgColor: '#E9F9E5',
    borderColor: '#8CD790',
    footerBg: '#F1F8EF',
    footerColor: '#4E7D52',
    emoji: '⛳',
    description: '拉線蓄力反彈牆壁，一桿進洞超紓壓！'
  },
  {
    id: 'parabola-toss',
    title: '拋物線集氣投球',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'upcoming',
    bgColor: '#FFF3D6',
    borderColor: '#FFD166',
    footerBg: '#FBF6E8',
    footerColor: '#9A6700',
    emoji: '🏀',
    description: '按住集氣瞄準拋物線，考慮風向精準投籃進框！'
  },
  {
    id: 'candy-billiards',
    title: '糖果撞球碰碰樂',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★☆',
    status: 'upcoming',
    bgColor: '#F3ECFF',
    borderColor: '#B8A2F2',
    footerBg: '#F6F2FD',
    footerColor: '#6955A3',
    emoji: '🎱',
    description: '拖曳瞄準撞擊連鎖進袋，享受清脆碰撞手感！'
  },
  {
    id: 'cute-diving',
    title: '花式跳水大挑戰',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'upcoming',
    bgColor: '#DFF7FA',
    borderColor: '#6DD3CE',
    footerBg: '#EEF9FA',
    footerColor: '#367A77',
    emoji: '🤿',
    description: '空中翻滾轉體後完美垂直入水，拼滿分零水花！'
  }
];
