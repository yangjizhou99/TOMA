# 第3步执行计划 · 基础 UI（未接入计时器/存档/像素精灵）

## 1) 目标与范围

* ✅ 在首页渲染宠物当前数值（饱腹度/清洁度/快乐值/能量）与睡眠状态。
* ✅ 提供四个操作按钮：Feed / Wash / Play / Sleep|Wake（切换）。
* ✅ 连接 Zustand `usePetStore`（调用 `feed/wash/play/toggleSleep/reset`）。
* ✅ 提供**无障碍可测**的状态条与数值文本，便于 E2E 读取。
* ✅ 新增 1 条 E2E：点击 Feed 后，“饱腹度”数值上升且不超过 100。
* ❌ 不做：前台计时器（第4步）、离线补算（第4步）、本地存档（第5步）、像素 sprite（第6步）。

## 2) 影响面（文件清单）

* **新增**

  * `src/components/StatBar.tsx`：通用状态条组件（可访问的 `role="progressbar"`）。
  * `src/components/ActionPad.tsx`：操作面板（四个按钮）。
* **修改**

  * `src/app/page.tsx`：接入 store、渲染 StatBar & ActionPad。
  * `tests/e2e/ui-actions.spec.ts`：E2E：点击 Feed → 饱腹度上升。
  * `plan/steps/step-3.md`：把本执行计划写入（留档）。
* **不修改**：领域层与 store 的函数签名（沿用第2步）。

## 3) 变更要点（逐文件“结构化纲要”）

### 3.1 `src/components/StatBar.tsx`

* 顶部加 `"use client"`。
* Props：

  ```ts
  interface StatBarProps {
    label: 'Hunger' | 'Hygiene' | 'Fun' | 'Energy';
    value: number;              // 0..100
    testId?: string;            // 例如 "stat-hunger"
  }
  ```
* 结构：

  * 外层 `<div>`：显示 `label` 与百分数字样（`{value}%`，保留0位或1位小数均可）。
  * 进度条容器：Tailwind 实现（圆角、浅灰背景）。
  * 进度条填充：宽度 `style={{width: value + '%'}}`。
  * **无障碍**：在**容器**或**填充**元素上设置

    * `role="progressbar"`
    * `aria-label={label}`
    * `aria-valuemin={0}` `aria-valuemax={100}` `aria-valuenow={Math.round(value)}`
  * 在数值文本旁渲染一个 `<span data-testid="${testId}-value">`，内容为数字（如 `70`），用于 E2E 直接解析。
* 样式建议（Tailwind）：容器 `h-3 rounded-2xl bg-slate-200`, 填充 `h-3 rounded-2xl bg-blue-500`.

### 3.2 `src/components/ActionPad.tsx`

* `"use client"`。
* 从 `usePetStore()` 取 `feed/wash/play/toggleSleep/pet`。
* 渲染按钮（shadcn/ui 可选；如未装，原生 `<button>` 即可）：

  * `<button aria-label="Feed"  data-testid="btn-feed">Feed</button>`
  * `<button aria-label="Wash"  data-testid="btn-wash">Wash</button>`
  * `<button aria-label="Play"  data-testid="btn-play">Play</button>`
  * `<button aria-label={pet.isSleeping ? 'Wake' : 'Sleep'} data-testid="btn-sleep">`

    * 文本：`pet.isSleeping ? 'Wake' : 'Sleep'`
* 点击事件：使用 `Date.now()` 作为 `now` 传给 store 方法。例如：

  * `onClick={() => feed(Date.now())}`
* 可选 UX：

  * 若 `pet.isSleeping`，按钮文案切换为 `Wake`，但本步**不禁用**其他按钮（规则约束放第8步）。
* 布局：4列或2×2 网格，按钮加基础样式（圆角、边框、hover）。

### 3.3 `src/app/page.tsx`

* 顶部 `"use client"`（需要使用 store）。
* 从 `usePetStore()` 读取 `pet` 与 `reset`。
* 页面结构：

  * `<h1>Pixel Pet</h1>`
  * 宠物概要：`species` / `stage` / `isSleeping ? 'Sleeping' : 'Awake'`
  * 4 个 `StatBar`：

    * Hunger → `testId="stat-hunger"`
    * Hygiene → `testId="stat-hygiene"`
    * Fun → `testId="stat-fun"`
    * Energy → `testId="stat-energy"`
  * `<ActionPad />`
  * “Reset”按钮（开发期辅助）：`onClick={() => reset(Date.now())}`
* 暂不接入 `tick()` 定时器（第4步统一处理）。

### 3.4 `tests/e2e/ui-actions.spec.ts`

* 目标：验证点击 Feed 后饱腹度↑，且 ≤100。
* 步骤（文字描述，Cline据此实现）：

  1. `page.goto('/')`
  2. 读取 `data-testid="stat-hunger-value"` 的文本，`const before = Number(text)`
  3. 点击 `data-testid="btn-feed"`
  4. 读取新的 `stat-hunger-value`，`const after = Number(text)`
     断言：`after > before` 且 `after <= 100`
* 选择器说明：统一用 `getByTestId` 或 `locator('[data-testid=...]')`；按钮亦可用 `getByRole('button', { name: 'Feed' })` 作为备选。
* 报告：沿用第1步 Playwright 配置（HTML + trace）。

## 4) 测试计划

* **E2E**（新增）：`ui-actions.spec.ts` 的 “feed increases hunger” 用例。
* **单测**：第1、2步已有。本步可不强制增加单测；若要加，可对 `StatBar` 渲染做一个轻量断言（可选）。
* 验收脚本顺序：

  1. `pnpm test`（保持通过）
  2. 后台 `pnpm dev` → `pnpm e2e`
  3. `pnpm build`

## 5) 运行与验证命令（Codespaces 友好）

```bash
# 无需新依赖（已装 testing-library / playwright / tailwind）
# 写入/更新上述文件后：
pnpm test
pnpm dev &           # 后台启动；Cline 可用其“后台任务”能力或等端口就绪
pnpm e2e             # 生成 HTML 报告与 trace
pnpm build
```

## 6) 验收标准（Given-When-Then）

* **Given** 打开首页看到四个状态条，**When** 点击 `Feed`，**Then** 饱腹度数值上升并 `≤100`。
* **Given** `Sleep|Wake` 按钮根据状态切换文案，**When** 点击，**Then** `isSleeping` 在 UI 文本中变化（Awake/Sleeping）。

## 7) 回滚与风险

* 回滚：`git commit -m "feat(step-3): basic UI & actions"`；失败则 `git restore -SW :/`。
* 风险：

  * 由于未接入计时器，数值仅因动作变化 → 属于设计内，E2E 不依赖时间流逝。
  * Playwright 在 Codespaces 中端口未就绪 → 运行 E2E 前需确保 dev 已监听（Cline 应在日志中等待 “ready on …:3000” 关键字或延时 2–3s）。
