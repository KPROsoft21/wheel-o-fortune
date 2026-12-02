// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import RollingWheelStage from './RollingWheelStage'
import { playPegClick } from './soundEngine'
import { wedgeIndexAtPointer } from './wheelPhysics'

vi.mock('./WheelCanvas', async () => {
  const React = await import('react')
  return {
    wheelLabel: (value) => typeof value === 'number' ? `$${value.toLocaleString()}` : value,
    default: React.forwardRef(function FakeWheelCanvas({ readout }, ref) {
      React.useImperativeHandle(ref, () => ({ draw() {} }))
      return <div><canvas aria-label="24-wedge Wheel of Fortune wheel" /><div className="wheel-canvas-readout">FLAPPER ON: {readout}</div></div>
    }),
  }
})

vi.mock('./soundEngine', () => ({
  playPegClick: vi.fn(), playSwoosh: vi.fn(), playBankruptWhistle: vi.fn(), playBuzzer: vi.fn(), playWinChime: vi.fn(),
}))

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(0)
  vi.stubGlobal('requestAnimationFrame', (callback) => setTimeout(() => callback(performance.now()), 16))
  vi.stubGlobal('cancelAnimationFrame', (handle) => clearTimeout(handle))
})

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers() })

it('rolls in, spins past pegs, shows the result, and rolls out with the landed wedge', async () => {
  const wedges = Array.from({ length: 24 }, (_, index) => 500 + index * 50)
  const onComplete = vi.fn()
  const { container } = render(<RollingWheelStage wedges={wedges} onComplete={onComplete} />)
  expect(screen.getByRole('dialog', { name: 'Wheel spin stage' }).dataset.phase).toBe('ROLLING_IN')
  for (let second = 0; second < 16 && !onComplete.mock.calls.length; second += 1) {
    await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  }
  expect(playPegClick).toHaveBeenCalled()
  expect(onComplete).toHaveBeenCalledTimes(1)
  const [value, angle] = onComplete.mock.calls[0]
  expect(value).toBe(wedges[wedgeIndexAtPointer(angle)])
  expect(container.querySelector('.wheel-canvas-readout').textContent).toContain('FLAPPER ON:')
})
