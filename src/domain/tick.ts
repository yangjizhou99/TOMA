// change: 实现tick算法
import { Pet } from './types';
import { DECAY } from './constants';
import { clamp, round2 } from './math';

export function tickPet(pet: Pet, elapsedSec: number, now: number): Pet {
  if (elapsedSec <= 0) {
    return { ...pet, lastTickAt: now };
  }

  // 计算属性变化
  const hunger = round2(clamp(pet.hunger - DECAY.hunger * elapsedSec, 0, 100));
  const hygiene = round2(clamp(pet.hygiene - DECAY.hygiene * elapsedSec, 0, 100));
  const fun = round2(clamp(pet.fun - DECAY.fun * elapsedSec, 0, 100));

  // 能量根据睡眠状态变化
  const energyChange = pet.isSleeping 
    ? DECAY.energySleep * elapsedSec 
    : -DECAY.energyAwake * elapsedSec;
  const energy = round2(clamp(pet.energy + energyChange, 0, 100));

  return {
    ...pet,
    hunger,
    hygiene,
    fun,
    energy,
    lastTickAt: now
  };
}
