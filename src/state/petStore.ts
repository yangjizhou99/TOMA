// change: 创建 Zustand store 管理宠物状态
import { create } from 'zustand';
import { Pet, newPet } from '../../src/domain/types';
import { tickPet } from '../../src/domain/tick';
import { applyAction } from '../../src/domain/actions';

export interface PetState {
  pet: Pet;
  tick: (now: number) => void;
  feed: (now: number) => void;
  wash: (now: number) => void;
  play: (now: number) => void;
  toggleSleep: (now: number) => void;
  reset: (now: number) => void;
}

export const usePetStore = create<PetState>((set) => ({
  pet: newPet(Date.now()),
  tick: (now) => {
    set((state) => ({
      pet: tickPet(
        state.pet,
        (now - state.pet.lastTickAt) / 1000,
        now
      )
    }));
  },
  feed: (now) => {
    set((state) => ({
      pet: applyAction(state.pet, 'feed', now)
    }));
  },
  wash: (now) => {
    set((state) => ({
      pet: applyAction(state.pet, 'wash', now)
    }));
  },
  play: (now) => {
    set((state) => ({
      pet: applyAction(state.pet, 'play', now)
    }));
  },
  toggleSleep: (now) => {
    set((state) => ({
      pet: applyAction(state.pet, 'toggleSleep', now)
    }));
  },
  reset: (now) => {
    set({ pet: newPet(now) });
  }
}));
