import { describe, it, expect } from 'vitest'
import { newPet } from '../../../src/domain/types'
import { tickPet } from '../../../src/domain/tick' 
import { DECAY } from '../../../src/domain/constants'

describe('tickPet', () => {
  it('60秒衰减', () => {
    const pet = newPet(0)
    const result = tickPet(pet, 60, 60000)
    
    expect(result.hunger).toBeCloseTo(70 - 60 * DECAY.hunger, 2)
    expect(result.hygiene).toBeCloseTo(70 - 60 * DECAY.hygiene, 2)
    expect(result.fun).toBeCloseTo(70 - 60 * DECAY.fun, 2)
    expect(result.energy).toBeCloseTo(70 - 60 * DECAY.energyAwake, 2)
    expect(result.lastTickAt).toBe(60000)
  })

  it('睡眠恢复', () => {
    const pet = { ...newPet(0), isSleeping: true }
    const result = tickPet(pet, 120, 120000)
    
    expect(result.energy).toBeCloseTo(70 + 120 * DECAY.energySleep, 2)
    expect(result.energy).toBeLessThanOrEqual(100)
    expect(result.lastTickAt).toBe(120000)
  })

  it('边界裁剪', () => {
    const pet = newPet(0)
    const result = tickPet(pet, 999999, 999999000)
    
    expect(result.hunger).toBe(0)
    expect(result.hygiene).toBe(0)
    expect(result.fun).toBe(0)
    expect(result.energy).toBe(0)
    expect(result.lastTickAt).toBe(999999000)
  })
})
