import { describe, expect, it } from 'vitest'
import { advanceSpin, makeSpin, WEDGE_ARC, wedgeIndexAtPointer } from './wheelPhysics'

describe('broadcast wheel physics', () => {
  it('maps the top pointer to the wedge beneath it', () => {
    expect(wedgeIndexAtPointer(0)).toBe(18)
    for (let index = 0; index < 24; index += 1) {
      const angle = 3 * Math.PI / 2 - (index + 0.5) * WEDGE_ARC
      expect(wedgeIndexAtPointer(angle)).toBe(index)
    }
  })

  it('deflects on peg crossings, decays, and eventually stops', () => {
    let spin = makeSpin(0, () => 0)
    expect(spin.velocity).toBeCloseTo(0.38)
    expect(spin.decay).toBeCloseTo(0.9885)
    spin = advanceSpin(spin)
    expect(spin.crossings).toBeGreaterThan(0)
    expect(spin.flapperFlex).toBeLessThan(0)
    const firstVelocity = spin.velocity
    spin = advanceSpin(spin)
    expect(spin.velocity).toBeLessThan(firstVelocity)
    for (let frame = 0; frame < 1000 && !spin.stopped; frame += 1) spin = advanceSpin(spin)
    expect(spin.stopped).toBe(true)
    expect(wedgeIndexAtPointer(spin.angle)).toBeGreaterThanOrEqual(0)
    expect(wedgeIndexAtPointer(spin.angle)).toBeLessThan(24)
  })
})
