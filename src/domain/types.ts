// change: 定义领域模型类型和创建函数
export type Species = 'cat';
export type Stage = 'baby' | 'teen' | 'adult';

export interface Pet {
  id: string;
  species: Species;
  stage: Stage;       // 本步固定 'baby'
  exp: number;        // >=0
  hunger: number;     // 0..100 (值越大=越饱)
  hygiene: number;    // 0..100
  fun: number;        // 0..100
  energy: number;     // 0..100
  isSleeping: boolean;
  createdAt: number;  // epoch ms
  lastTickAt: number; // epoch ms
  version: 1;
}

export function newPet(now: number): Pet {
  return {
    id: crypto.randomUUID(),
    species: 'cat',
    stage: 'baby',
    exp: 0,
    hunger: 70,
    hygiene: 70,
    fun: 70,
    energy: 70,
    isSleeping: false,
    createdAt: now,
    lastTickAt: now,
    version: 1
  };
}
