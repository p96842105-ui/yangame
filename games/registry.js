// ============================================================================
// Yangame Game Registry — Single Source of Truth
// 新增一款小遊戲只要：
// 1. 在 games/<game-id>/game.js 匯出 mount(container, ctx) 並回傳 destroy()
// 2. 在下方 GAMES 陣列加一筆設定即可自動出現在大廳！
// ============================================================================

import * as ballEat from './ball-eat/game.js';
import * as game2048 from './game-2048/game.js';
import * as gameReaction from './game-reaction/game.js';
import * as gameMemory from './game-memory/game.js';

export const CATEGORIES = [
  { id: 'all', label: '全部遊戲' },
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
    categoryLabel: '動作吞噬',
    status: 'playable',
    featured: true,
    coverImg: './assets/cover-ball-eat.jpg',
    bgColor: '#FFE8D6',
    emoji: '🫧',
    description: '化身可愛小球球！吃掉比自己小的球球變大，小心閃開巨大球，長大後把全場通通吸光！',
    tags: ['主打', '滑鼠 / 觸控', '成長吞噬'],
    bestFormat: (v) => `最大尺寸 ${v}`,
    module: ballEat
  },
  {
    id: 'game-2048',
    title: 'Q 萌 2048',
    category: 'puzzle',
    categoryLabel: '益智動腦',
    status: 'playable',
    bgColor: '#E3F4FF',
    emoji: '🧁',
    description: '滑動合併相同數字方塊，挑戰合成 2048！支援電腦方向鍵與手機直接滑動。',
    tags: ['益智', '滑動操作'],
    bestFormat: (v) => `最高 ${v} 分`,
    module: game2048
  },
  {
    id: 'game-reaction',
    title: '閃電反應王',
    category: 'reflex',
    categoryLabel: '反應挑戰',
    status: 'playable',
    bgColor: '#E0F9F1',
    emoji: '⚡',
    description: '盯緊螢幕！變綠色的瞬間馬上點下去，測測看你的毫秒反應神經有多快！',
    tags: ['毫秒計時', '超紓壓'],
    bestFormat: (v) => `最快 ${v} ms`,
    module: gameReaction
  },
  {
    id: 'game-memory',
    title: '甜點記憶翻牌',
    category: 'puzzle',
    categoryLabel: '益智動腦',
    status: 'playable',
    bgColor: '#FFF0F5',
    emoji: '🍓',
    description: '翻開可愛小圖示找出全部成對的夥伴，挑戰最少步數通關！',
    tags: ['記憶力', '輕鬆玩'],
    bestFormat: (v) => `最佳 ${v} 步`,
    module: gameMemory
  },
  {
    id: 'snake',
    title: '貪吃毛毛蟲',
    category: 'action',
    categoryLabel: '動作吞噬',
    status: 'upcoming',
    bgColor: '#EAFBE7',
    emoji: '🐛',
    description: '吃掉小水果越變越長的 Q 版貪食蛇，支援手機虛擬方向鍵。',
    tags: ['經典', '籌備中']
  },
  {
    id: 'whack-a-mole',
    title: '打地鼠大作戰',
    category: 'reflex',
    categoryLabel: '反應挑戰',
    status: 'upcoming',
    bgColor: '#FFF6D6',
    emoji: '🐹',
    description: '限時 30 秒狂點探頭的小倉鼠，別打到戴安全帽的炸彈鼠喔！',
    tags: ['手速', '籌備中']
  },
  {
    id: 'catch-star',
    title: '接星星小雲朵',
    category: 'action',
    categoryLabel: '動作吞噬',
    status: 'upcoming',
    bgColor: '#E8F3FF',
    emoji: '☁️',
    description: '左右滑動小雲朵接住掉下來的星星糖，閃開烏雲閃電！',
    tags: ['休閒', '籌備中']
  },
  {
    id: 'tictactoe',
    title: '貓狗井字棋',
    category: 'puzzle',
    categoryLabel: '益智動腦',
    status: 'upcoming',
    bgColor: '#FDEEE7',
    emoji: '🐱',
    description: '支援單人對戰 AI 或跟朋友雙人同機對決的可愛井字棋。',
    tags: ['雙人同機', '籌備中']
  }
];
