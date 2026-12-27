# Yangame — 可愛 Q 版小遊戲樂園

電腦滑鼠鍵盤、手機觸控皆可遊玩的純前端小遊戲大廳，上架於 **GitHub Pages**，只要有網址就能直接開玩！

## 專案結構（模組化、好維護）

```text
yangame/
├── index.html          # 大廳入口
├── core/
│   ├── styles.css      # 統一 Q 版設計系統（色票、圓角、按鈕、手機響應式）
│   ├── sound.js        # Web Audio API 輕量可愛音效（免外部音檔）
│   ├── storage.js      # 統一 localStorage 存檔與高分紀錄
│   └── lobby.js        # 大廳 UI 與遊戲動態載入／切換控制器
├── assets/             # 吉祥物與遊戲封面圖
└── games/
    ├── registry.js     # 遊戲清冊（所有遊戲的單一設定檔）
    ├── ball-eat/       # 主打遊戲：Q 球大吞噬
    ├── game-2048/      # Q 萌 2048
    ├── game-reaction/  # 閃電反應王
    └── game-memory/    # 甜點記憶翻牌
```

## 如何新增一款小遊戲？

1. 在 `games/<新遊戲id>/game.js` 建立模組，匯出 `mount(container, ctx)` 並回傳清理函式 `destroy()`。
2. 在 `games/registry.js` 的 `GAMES` 陣列新增一筆資料（名稱、分類、封面圖、`modulePath`）。
3. 推送到 GitHub 的 `main` 分支，GitHub Pages 約 1 分鐘內就會自動更新公開網址！
