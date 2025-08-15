// change: 定义领域模型常量
export const MIN = 0, MAX = 100;

// 每秒衰减/恢复速率
export const DECAY = {
  hunger: 0.05,   // 每秒-0.05 → 每分钟约 -3
  hygiene: 0.03,  // 每分钟约 -1.8
  fun: 0.04,      // 每分钟约 -2.4
  energyAwake: 0.05,  // 醒着时能量下降
  energySleep: 0.08,  // 睡觉时能量恢复
} as const;

// 动作一次性效果
export const ACTION = {
  feed:   { hunger:+25, hygiene:-5,  fun:+0,  energy:+0, exp:+5 },
  wash:   { hunger:+0,  hygiene:+30, fun:-5,  energy:-5, exp:+5 },
  play:   { hunger:-5,  hygiene:-5,  fun:+25, energy:-10,exp:+5 },
  // toggleSleep 不直接改数值，只切换 isSleeping
} as const;

// 最大离线时间(小时) - 本步暂不用，留给第4步
export const MAX_OFFLINE_HOURS = 24;
