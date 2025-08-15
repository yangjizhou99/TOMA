# 一、MVP PRD（像素風養寵物 · 類拓麻歌子）

**1) 產品目標（≤3）**

* 超輕量瀏覽器養寵：打開即玩、無需註冊、離線可用。
* 明確的「照料循環」：餵食/清潔/陪玩/睡覺 → 數值增長 → 成長進化。
* 可驗證的最小閉環：狀態隨時間衰減；操作有反饋；本地自動保存。

**2) MVP 範圍**

* 必須有：單隻寵物（先貓），四項數值（飢餓/清潔/快樂/能量），四個動作（餵/洗/玩/睡），時間流逝（前台定時 + 離線補算），本地存檔（localStorage），基礎像素風 UI（先佔位，後續換像素精靈）。
* 可延後：多品種、多房間、飾品、排行榜/雲存檔、音效與通知、PWA 安裝包。
* 不做：多人交互、內購、複雜戰鬥/社交。

**3) 用戶故事（Given-When-Then，可自動化測試）**

* 領養：Given 新用戶，When 打開頁面，Then 默認生成一隻「baby cat」，四項數值為初始值且顯示在首頁。
* 餵食：Given 寵物飢餓<100，When 點擊「餵食」，Then 飢餓↑固定值（上限100）並出現短暫反饋。
* 時間衰減：Given 上次打開是 T0，When 再次打開（當前 T1），Then 四項數值按 (T1-T0) 計算衰減。
* 睡眠：Given 點擊「睡覺」，When 進入睡眠，Then 能量緩慢恢復、其餘數值照常衰減；再次點擊則喚醒。
* 存檔：Given 操作後，When 刷新頁面，Then 之前的狀態被恢復。

**4) 技術與邊界**

* 前端：Next.js + TypeScript + pnpm + Tailwind（UI），Zustand（狀態），Vitest（單測），Playwright（E2E），GitHub Actions（CI），Vercel（部署）。
* 數據模型（草案）

  ```ts
  type Species = 'cat';
  type Stage = 'baby' | 'teen' | 'adult';

  interface Pet {
    id: string;
    species: Species;
    stage: Stage;
    exp: number;
    hunger: number;   // 0~100
    hygiene: number;  // 0~100
    fun: number;      // 0~100
    energy: number;   // 0~100
    isSleeping: boolean;
    createdAt: number;   // epoch ms
    lastTickAt: number;  // epoch ms
    version: 1;
  }
  ```
* 時間機制：激活時 `setInterval(1s)`；離線用 `now - lastTickAt` 進行補算（上限比如24小時，防「過度死亡」）。
* 性能：首屏 < 2s（緩存後 < 1s），包體 < 300KB（不含框架）；無阻塞長任務。
* 可觀測：控制台打印關鍵生命週期（dev），CI 產出 Playwright HTML 報告與 trace。
