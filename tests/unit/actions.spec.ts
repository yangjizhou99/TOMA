import { describe, it, expect } from 'vitest'
import { newPet } from '../../../src/domain/types'
import { applyAction } from '../../../src/domain/actions'
import { ACTION } from '../../../src/domain/constants'

describe('applyAction', () => {
  it('feed上限裁剪', () => {
    const pet = { ...newPet(0), hunger: 95 }
    const result = applyAction(pet, 'feed', 1000)
    
    expect(result.hunger).toBe(100)
    expect(result.hygiene).toBe(65)
    expect(result.exp).toBe(5)
    expect(result.lastTickAt).toBe(1000)
  })

  it('play多重影响', () => {
    const pet = newPet(0)
    const result = applyAction(pet, 'play', 2000)
    
    expect(result.fun).toBe(95)
    expect(result.energy).toBe(60)
    expect(result.hunger).toBe(65)
    expect(result.exp).toBe(5)
    expect(result.lastTickAt).toBe(2000)
  })

  it('toggleSleep切换', () => {
    const pet = newPet(0)
    const result1 = applyAction(pet, 'toggleSleep', 3000)
    const result2 = applyAction(result1, 'toggleSleep', 4000)
    
    expect(result1.isSleeping).toBe(true)
    expect(result2.isSleeping).toBe(false)
    expect(result1.lastTickAt).toBe(3000)
    expect(result2.lastTickAt).toBe(4000)
  })

  it('wash副作用', () => {
    const pet = { ...newPet(0), hygiene: 80 }
    const result = applyAction(pet, 'wash', 5000)
    
    expect(result.hygiene).toBe(100)
    expect(result.energy).toBe(65)
    expect(result.fun).toBe(65)
    expect(result.exp).toBe(5)
    expect(result.lastTickAt).toBe(5000)
  })
})
