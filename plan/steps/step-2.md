# 第2步执行计划 · 领域模型 / tick / Zustand

## 1) 目标与范围

* ✅ 在 `src/domain` 写出**纯函数领域层**（类型、常量、tick算法、动作效果）。
* ✅ 在 `src/state` 建立 **Zustand store**（含 `tick()` 与基础动作 `feed/wash/play/toggleSleep`）。
* ✅ 单元测试覆盖：tick 衰减、睡眠恢复、动作上限/下限与副作用、exp 增长。
* ❌ 不做：前台计时器/离线补算（放到**第4步**）、本地存档（放到**第5步**）、成长进化（放到**第7步**）。

## 2) 影响面（新增/修改文件清单）

* **新增**
  * `src/domain/types.ts`：领域类型（`Species/Stage/Pet`）。
  * `src/domain/constants.ts`：全局常量与数值参数。
  * `src/domain/math.ts`：工具函数（`clamp`, `round2`）。
  * `src/domain/tick.ts`：**纯函数**：`tickPet(pet: Pet, elapsedSec: number, now: number): Pet`。
  * `src/domain/actions.ts`：**纯函数**：`applyAction(pet: Pet, action: 'feed'|'wash'|'play'|'toggleSleep', now:number): Pet`。
  * `src/state/petStore.ts`：Zustand store（`usePetStore`），含 `tick()` 与各动作。
  * `tests/unit/tick.spec.ts`：tick 行为测试。
  * `tests/unit/actions.spec.ts`：动作与边界测试。
* **修改**
  * `package.json`：添加 `zustand` 依赖。
  * `plan/steps/step-2.md`：本执行计划。

## 3) 变更要点（逐文件"结构化纲要"）

> 仅给**函数签名/关键逻辑/约束**，不贴整段代码；Cline 按此实现。

### 3.1 `src/domain/types.ts`

* 导出：
  ```ts
  export type Species = 'cat';
  export type Stage = 'baby' | 'teen' | 'adult';
  export interface Pet {
    id: string;
    species: Species;
    stage: Stage;       // 本步固定 'baby'
    exp: number;        // >=0
    hunger: number;     // 0..100  (值越大=越饱)
    hygiene: number;    // 0..100
    fun: number;        // 0..100
    energy: number;     // 0..100
    isSleeping: boolean;
    createdAt: number;  // epoch ms
    lastTickAt: number; // epoch ms
    version: 1;
  }
  export function newPet(now:number): Pet; // 生成默认宠物
  ```
* `newPet(now)`：填充默认值（`hunger/hygiene/fun/energy = 70`，`exp=0`，`stage='baby'`，`isSleeping=false`，`timestamps=now`）。

### 3.2 `src/domain/constants.ts`

* 界限：
  ```ts
  export const MIN = 0, MAX = 100;
  ```
* 衰减/恢复速率（**每秒**，可为小数；用于 tick）：
  ```ts
  export const DECAY = {
    hunger: 0.05,   // 每秒-0.05 → 每分钟约 -3
    hygiene: 0.03,  // 每分钟约 -1.8
    fun: 0.04,      // 每分钟约 -2.4
    energyAwake: 0.05,  // 醒着时能量下降
    energySleep: 0.08,  // 睡觉时能量恢复
  } as const;
  ```
* 动作增量（一次性效果；可为正负）：
  ```ts
  export const ACTION = {
    feed:   { hunger:+25, hygiene:-5,  fun:+0,  energy:+0, exp:+5 },
    wash:   { hunger:+0,  hygiene:+30, fun:-5,  energy:-5, exp:+5 },
    play:   { hunger:-5,  hygiene:-5,  fun:+25, energy:-10,exp:+5 },
    // toggleSleep 不直接改数值，只切换 isSleeping
  } as const;
  ```
* 其他：
  ```ts
  export const MAX_OFFLINE_HOURS = 24; // 本步暂不用，留给第4步
  ```

### 3.3 `src/domain/math.ts`

* `clamp(v, MIN, MAX)`：裁剪到 `[0,100]`。
* `round2(v)`：保留两位小数（便于测试断言）。

### 3.4 `src/domain/tick.ts`

* 纯函数 `tickPet(pet, elapsedSec, now)`：
  * 前置：`if (elapsedSec <= 0) return { ...pet, lastTickAt: now }`
  * 计算：
    * `hunger/hygiene/fun` **统一按衰减**：`value -= rate * elapsedSec`
    * `energy`：`isSleeping ? energy += DECAY.energySleep * elapsedSec : energy -= DECAY.energyAwake * elapsedSec`
  * 全部字段用 `clamp`，并 `round2`（测试更稳定）。
  * 更新 `lastTickAt = now`。
  * **不修改**：`id/species/stage/createdAt/version`。
* 纯度要求：无副作用、不读写外部。

### 3.5 `src/domain/actions.ts`

* 纯函数 `applyAction(pet, action, now)`：
  * `toggleSleep`：`isSleeping = !isSleeping`，`lastTickAt = now`，其它不变。
  * `feed/wash/play`：
    * 从 `ACTION[action]` 读取增量，按字段叠加。
    * 叠加后 `clamp` + `round2`。
    * `exp += ACTION[action].exp`。
    * `lastTickAt = now`（动作发生的时间）。
* **不在这里**调用 `tickPet`（计时与离线统一在第4步接入）。

### 3.6 `src/state/petStore.ts`

* 依赖 `zustand`：`create()`。
* 接口：
  ```ts
  export interface PetState {
    pet: Pet;
    tick: (now:number)=>void;              // 计算 elapsed = (now - pet.lastTickAt)/1000 → 调用 tickPet
    feed: (now:number)=>void;
    wash: (now:number)=>void;
    play: (now:number)=>void;
    toggleSleep: (now:number)=>void;
    reset: (now:number)=>void;             // newPet(now)
  }
  export const usePetStore = create<PetState>(...);
  ```
* 约束：
  * `tick()` 内部**仅**基于 `pet.lastTickAt` 与 `now` 推进状态；不得设置定时器。
  * 动作方法调用 `applyAction`；**不做** UI 通知或持久化（第5步处理）。

### 3.7 `tests/unit/tick.spec.ts`

* 用 `newPet(0)` 初始化基准；`now` 使用可读的毫秒数（如 `t=60000` 表示 60s）。
* 用例示例（文字描述，Cline据此实现）：
  1. **60 秒衰减**：`elapsed=60s` 后
     * `hunger` ≈ `70 - 60*0.05 = 67`
     * `hygiene` ≈ `70 - 60*0.03 = 68.2`
     * `fun` ≈ `70 - 60*0.04 = 67.6`
     * `energy`（醒着）≈ `70 - 60*0.05 = 67`
     * 断言使用 `toBeCloseTo`，保留两位。
  2. **睡眠恢复**：设 `isSleeping=true`，`elapsed=120s`
     * `energy` 增加 ≈ `+9.6`，但不超过 100。
  3. **边界裁剪**：极长 `elapsed`（如 999999s），所有数值在 `[0,100]` 内，且 `lastTickAt` 更新为 `now`。

### 3.8 `tests/unit/actions.spec.ts`

* 用例示例：
  1. **feed 上限裁剪**：`hunger=95` 时 feed → `hunger=100`；`hygiene` 相应 -5 不低于 0；`exp` +5。
  2. **play 多重影响**：`fun +25`、`energy -10`、`hunger -5`，全部裁剪到范围内。
  3. **toggleSleep 切换**：`false→true→false` 状态翻转；`lastTickAt` 更新为动作时间。
  4. **wash 副作用**：`hygiene +30`，同时 `energy -5` `fun -5`，裁剪有效。

## 4) 测试计划（断言要点）

* tick 与动作均为**纯函数**，测试仅对**返回值**断言，不依赖 Store。
* Store 层可加一条轻量测试（可选）：`usePetStore.getState().tick(now)` 能正确推进 `lastTickAt` 与数值。
* 覆盖率目标：不强求阈值，但至少 8～10 条断言（便于回归）。

## 5) 运行与验证命令（Codespaces 友好）

```bash
# 依赖
pnpm add zustand

# 写入/更新上述文件...

# 运行单测
pnpm test

# 构建以保证 TS 正确（无必要 UI 变动）
pnpm build
```

## 6) 验收标准（Given-When-Then）

* **Given** 初始宠物 `70/70/70/70`，**When** 对 60 秒调用 `tickPet`，**Then** 四项按常量正确变化（用例1通过）。
* **Given** `isSleeping=true`，**When** 对 120 秒调用 `tickPet`，**Then** `energy` 增加且 ≤100（用例2通过）。
* **Given** `hunger=95`，**When** `applyAction(feed)`，**Then** `hunger=100` 且 `exp` +5（用例通过）。
* 所有单测通过，`pnpm build` 通过。

## 7) 回滚点与风险

* 回滚：完成后 `git commit -m "feat(step-2): domain + tick + store"`；失败则 `git restore -SW :/`。
* 风险：
  * 小数精度引发断言抖动 → 已用 `round2`+`toBeCloseTo`。
  * 语义歧义（"hunger 高=更饱"）→ 已在常量注释明确；UI 文案后续统一为"饱腹度"。
