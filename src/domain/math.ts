// change: 数学工具函数
export function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

export function round2(v: number): number {
  return Math.round(v * 100) / 100;
}
