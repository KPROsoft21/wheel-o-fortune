export const WEDGE_COUNT = 24
export const WEDGE_ARC = Math.PI * 2 / WEDGE_COUNT
const FULL_TURN = Math.PI * 2

export function wedgeIndexAtPointer(angle) {
  const normalized = ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN
  const relativeAngle = ((3 * Math.PI / 2) - normalized + FULL_TURN) % FULL_TURN
  return Math.floor(relativeAngle / WEDGE_ARC) % WEDGE_COUNT
}

export function makeSpin(initialAngle = 0, random = Math.random) {
  return {
    angle: initialAngle,
    velocity: 0.38 + random() * 0.18,
    decay: 0.9885 + random() * 0.003,
    flapperFlex: 0,
    boundary: Math.floor(initialAngle / WEDGE_ARC),
  }
}

export function advanceSpin(spin, frames = 1) {
  const frameCount = Math.max(0, Math.min(frames, 3))
  const angle = spin.angle + spin.velocity * frameCount
  const boundary = Math.floor(angle / WEDGE_ARC)
  const crossings = Math.max(0, boundary - spin.boundary)
  const flapperFlex = crossings
    ? -0.52 * Math.min(spin.velocity * 4, 1)
    : spin.flapperFlex + (0 - spin.flapperFlex) * 0.35
  const velocity = spin.velocity * Math.pow(spin.decay, frameCount)
  return { ...spin, angle, velocity, flapperFlex, boundary, crossings, stopped: velocity < 0.0008 }
}
