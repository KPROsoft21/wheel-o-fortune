import { expect, it, vi } from 'vitest'
import { drawWheel } from './WheelCanvas'

it('draws all 24 crisp pegs and resets motion blur before hardware', () => {
  const arcs = []
  const ctx = {
    filter: 'none',
    arc: vi.fn((x, y, radius) => arcs.push({ x, y, radius })),
    clearRect: vi.fn(),
    createRadialGradient: () => ({ addColorStop() {} }),
    createLinearGradient: () => ({ addColorStop() {} }),
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke() {},
    save() {}, restore() {}, translate() {}, rotate() {},
    strokeText() {}, fillText() {},
  }
  const wedges = Array.from({ length: 18 }, (_, index) => 500 + index * 50).concat([
    'BANKRUPT', 'MILLION DOLLAR', 'FREE PLAY', 'WILD CARD', '$1000 GIFT', 'LOSE A TURN',
  ])
  drawWheel(ctx, wedges, 0.5, -0.2, 0.5)
  expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 420, 420)
  expect(arcs.filter(({ radius }) => radius === 4.5)).toHaveLength(24)
  expect(ctx.filter).toBe('none')
})
