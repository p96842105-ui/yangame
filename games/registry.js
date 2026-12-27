// ============================================================================
// Yangame Game Registry — Single Source of Truth (Style 08 Collectible Cards)
// 12 款全數可遊玩！新增遊戲只要加 1 個資料夾並在這裡登記即可。
// ============================================================================

import * as ballEat from './ball-eat/game.js';
import * as gliderStars from './glider-stars/game.js';
import * as miniGolf from './mini-golf/game.js';
import * as parabolaToss from './parabola-toss/game.js';
import * as candyBilliards from './candy-billiards/game.js';
import * as cuteDiving from './cute-diving/game.js';
import * as fruitMerge from './fruit-merge/game.js';
import * as slingshotBlocks from './slingshot-blocks/game.js';
import * as rainbowSled from './rainbow-sled/game.js';
import * as game2048 from './game-2048/game.js';
import * as gameReaction from './game-reaction/game.js';
import * as gameMemory from './game-memory/game.js';

export const CATEGORIES = [
  { id: 'all', label: '全部卡牌' },
  { id: 'physics', label: '物理手感' },
  { id: 'action', label: '動作吞噬' },
  { id: 'puzzle', label: '益智動腦' },
  { id: 'reflex', label: '反應挑戰' }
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
    description: '吃掉小球球慢慢長大，閃開超大球，長大後把全場吸光！',
    bestFormat: (v) => `最大尺寸 ${v}`,
    module: ballEat
  },
  {
    id: 'glider-stars',
    title: '雲端滑翔吃星星',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    featured: true,
    edgeToEdge: true,
    coverImg: './assets/cover-glider-stars.jpg',
    bgColor: '#E6F5FF',
    borderColor: '#72C8F0',
    footerBg: '#E6F5FF',
    footerColor: '#2579A8',
    emoji: '🪂',
    description: '按住俯衝加速、放開滑翔拉升，乘著氣流吃滿星星糖！',
    bestFormat: (v) => `最高 ${v} 分`,
    module: gliderStars
  },
  {
    id: 'mini-golf',
    title: '口袋 Q 版高爾夫',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-mini-golf.jpg',
    bgColor: '#E9F9E5',
    borderColor: '#7FD184',
    footerBg: '#E9F9E5',
    footerColor: '#2E7D32',
    emoji: '⛳',
    description: '向後拉線蓄力反彈牆壁，挑戰 5 洞最少桿數進洞！',
    bestFormat: (v) => `最佳 ${v} 桿`,
    module: miniGolf
  },
  {
    id: 'parabola-toss',
    title: '拋物線集氣投球',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-parabola-toss.jpg',
    bgColor: '#FFF3D6',
    borderColor: '#FFD166',
    footerBg: '#FFF3D6',
    footerColor: '#9A6700',
    emoji: '🏀',
    description: '拉線瞄準拋物線、注意風向，拼空心刷網連擊高分！',
    bestFormat: (v) => `最高 ${v} 分`,
    module: parabolaToss
  },
  {
    id: 'candy-billiards',
    title: '糖果撞球碰碰樂',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-candy-billiards.jpg',
    bgColor: '#E5F6F3',
    borderColor: '#6ED4B4',
    footerBg: '#E5F6F3',
    footerColor: '#1B8265',
    emoji: '🎱',
    description: '拉線撞擊糖果球連鎖進袋，挑戰最少出桿清台！',
    bestFormat: (v) => `最佳 ${v} 桿`,
    module: candyBilliards
  },
  {
    id: 'cute-diving',
    title: '花式跳水大挑戰',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-cute-diving.jpg',
    bgColor: '#DFF7FA',
    borderColor: '#5AD2E6',
    footerBg: '#DFF7FA',
    footerColor: '#1D7C8C',
    emoji: '🤿',
    description: '空中按住抱膝翻滾、放開筆直入水，拼完美壓水花！',
    bestFormat: (v) => `最高 ${v} 分`,
    module: cuteDiving
  },
  {
    id: 'fruit-merge',
    title: 'Q 彈合成大西瓜',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-fruit-merge.jpg',
    bgColor: '#FFF0F5',
    borderColor: '#FF9EB8',
    footerBg: '#FFF0F5',
    footerColor: '#C43B60',
    emoji: '🍉',
    description: '丟下 Q 彈水果球滾動碰撞，相同水果啵一聲合成大西瓜！',
    bestFormat: (v) => `最高 ${v} 分`,
    module: fruitMerge
  },
  {
    id: 'slingshot-blocks',
    title: '彈弓打積木堡壘',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-slingshot-blocks.jpg',
    bgColor: '#FFF6D6',
    borderColor: '#F6BD3A',
    footerBg: '#FFF6D6',
    footerColor: '#9E6B00',
    emoji: '🎯',
    description: '拉動彈弓發射小黃雞，撞倒積木塔打破全部氣球目標！',
    bestFormat: (v) => `最高 ${v} 分`,
    module: slingshotBlocks
  },
  {
    id: 'rainbow-sled',
    title: '彩虹雪橇彈跳坡',
    category: 'physics',
    categoryLabel: '物理',
    stars: '★★★',
    status: 'playable',
    edgeToEdge: true,
    coverImg: './assets/cover-rainbow-sled.jpg',
    bgColor: '#FFEFF5',
    borderColor: '#FFA6C1',
    footerBg: '#FFEFF5',
    footerColor: '#B83B64',
    emoji: '🛷',
    description: '下坡按住俯衝加速、上坡放開飛高，30 秒衝出最遠距離！',
    bestFormat: (v) => `最遠 ${v}m`,
    module: rainbowSled
  },
  {
    id: 'game-2048',
    title: 'Q 萌 2048',
    category: 'puzzle',
    categoryLabel: '益智',
    stars: '★★☆',
    status: 'playable',
    bgColor: '#E3F4FF',
    borderColor: '#89CFF0',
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
  }
];
