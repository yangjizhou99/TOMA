// change: 实现动作效果
import { Pet } from './types';
import { ACTION } from './constants';
import { clamp, round2 } from './math';

export function applyAction(
  pet: Pet,
  action: 'feed' | 'wash' | 'play' | 'toggleSleep',
  now: number
): Pet {
  if (action === 'toggleSleep') {
    return {
      ...pet,
      isSleeping: !pet.isSleeping,
      lastTickAt: now
    };
  }

  const effect = ACTION[action];
  return {
    ...pet,
    hunger: round2(clamp(pet.hunger + effect.hunger, 0, 100)),
    hygiene: round2(clamp(pet.hygiene + effect.hygiene, 0, 100)),
    fun: round2(clamp(pet.fun + effect.fun, 0, 100)),
    energy: round2(clamp(pet.energy + effect.energy, 0, 100)),
    exp: pet.exp + effect.exp,
    lastTickAt: now
  };
}
