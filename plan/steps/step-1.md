# 第1步「執行計劃」

> 目標：在 **GitHub Codespaces** 中搭好 Next 項目，接好 **Vitest/Playwright/CI**，並通過基礎的單測與 E2E 煙測。
> 範圍外：不寫業務邏輯、不接 Zustand、不寫 sprite。

## 1) 目標與範圍

* ✅ 創建 `pixel-pet` 工程、安裝依賴、加入腳本與 CI。
* ✅ 提供最小頁面（含 `<h1>Pixel Pet</h1>`）。
* ✅ 單測：1 條「環境正常」sanity 測試。
* ✅ E2E：訪問首頁，斷言標題存在（生成 HTML 報告 + trace）。
* ❌ 不涉及任何遊戲邏輯與存檔。

## 2) 影響面（文件列表）

* 新建：`docs/PRD.md`（把上面 PRD 原文寫入，便於留檔）
* 新建：`plan/steps/step-1.md`（把本執行計劃寫入）
* 腳手架：`pnpm dlx create-next-app@latest pixel-pet --ts --tailwind --eslint --app --src-dir`
* 修改/新增：

  * `src/app/page.tsx`：加入 `<h1>Pixel Pet</h1>` 與佔位文案。
  * `tests/unit/sanity.spec.ts`：1 條真斷言。
  * `tests/e2e/smoke.spec.ts`：訪問 `/` 斷言標題存在。
  * `playwright.config.ts`：`baseURL` 從 env 讀取，默認 `http://localhost:3000`。
  * `scripts/smoke-ci.mjs`：啟動 dev、探測端口、用 Playwright 打開首頁並收集 Console/請求錯誤到 `artifacts/`。
  * `package.json`：加入前述 scripts。
  * `.github/workflows/ci.yml`：安裝 → vitest → playwright（保存報告）→ build。

## 3) 變更要點（逐文件綱要）

* `src/app/page.tsx`

  * 組件：默認導出 Home。內容含：`<h1>Pixel Pet</h1>` 與一段描述文本。
* `tests/unit/sanity.spec.ts`

  * 用例名：`'environment works'`
  * 斷言：`expect(1 + 1).toBe(2)`；附一條 DOM 渲染小斷言可選。
* `tests/e2e/smoke.spec.ts`

  * 步驟：`page.goto('/')` → `getByRole('heading', { name: /pixel pet/i })` 存在。
* `playwright.config.ts`

  * `use: { baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000' }`
  * 輸出報告：`reporter: [['html', { open: 'never' }]]`
* `scripts/smoke-ci.mjs`

  * 邏輯（偽代碼）：

    1. `spawn('pnpm', ['dev'])` 後台起服務；監聽輸出匹配端口（默認 3000）。
    2. 輪詢 `GET /` 直到 200 或超時 60s。
    3. 調用 `npx playwright test --reporter=html --trace=on`。
    4. 收集 Console/Network 失敗到 `artifacts/smoke-*.log`。
    5. 退出碼：若任一步失敗 → `process.exit(1)`。
* `.github/workflows/ci.yml`

  * 觸發：push/pull\_request。
  * 任務：setup-node、安裝 pnpm、`pnpm i --frozen-lockfile`、`pnpm test`、`pnpm e2e`、`pnpm build`。
  * 上傳：`playwright-report`、`test-results` 作為 artifacts。

## 4) 測試計劃

* 單測（Vitest）

  * `environment works`：簡單數值斷言通過即可。
* E2E（Playwright）

  * `home shows title`：訪問根路徑，標題存在。
* 驗收腳本順序

  1. `pnpm test`
  2. 後台 `pnpm dev` → `pnpm e2e`
  3. `pnpm run dev:check`（若存在）
  4. `pnpm build`

## 5) 運行與驗證命令（Codespaces 友好）

```
pnpm dlx create-next-app@latest pixel-pet --ts --tailwind --eslint --app --src-dir
cd pixel-pet
pnpm add -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom playwright @playwright/test
pnpm dlx playwright install --with-deps
# 寫入/更新上述文件...
pnpm test
pnpm dev &  (或使用 nohup / tmux，在 Cline 中後台運行即可)
pnpm e2e
pnpm run dev:check || true   # 若腳本存在則運行
pnpm build
```

## 6) 驗收標準（G/W/T）

* Given 全新倉庫，When 跑 `pnpm test`，Then 所有單測通過（≥1）。
* Given dev server 運行，When 跑 `pnpm e2e`，Then `home shows title` 通過並生成 HTML 報告與 trace。
* Given CI，When push 到 main，Then CI 通過並上傳 E2E 報告為 artifact。

## 7) 回滾與風險

* 回滾：`git restore -SW :/` 回到上一次提交。
* 風險：Playwright 在 Codespaces 缺依賴 → 已用 `--with-deps` 安裝；二進制依賴卡頓 → 當前步驟無 sharp/oxide，風險低。
