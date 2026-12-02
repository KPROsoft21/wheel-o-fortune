import { useEffect, useRef, useState } from 'react'
import WheelCanvas, { wheelLabel } from './WheelCanvas'
import { advanceSpin, makeSpin, wedgeIndexAtPointer } from './wheelPhysics'
import { playBankruptWhistle, playBuzzer, playPegClick, playSwoosh, playWinChime } from './soundEngine'
import './RollingWheelStage.css'

function springMotion(element, fromX, fromRotation, toX, toRotation) {
  if (!element) return () => {}
  let x = fromX
  let rotation = fromRotation
  let xVelocity = 0
  let rotationVelocity = 0
  let previousTime
  let frame
  const start = performance.now()

  function step(time) {
    const dt = Math.min((time - (previousTime ?? time)) / 1000, 0.04)
    previousTime = time
    xVelocity += ((toX - x) * 85 - xVelocity * 15) * dt
    rotationVelocity += ((toRotation - rotation) * 85 - rotationVelocity * 15) * dt
    x += xVelocity * dt
    rotation += rotationVelocity * dt
    element.style.transform = `translateX(${x}px) rotate(${rotation}deg)`
    if (time - start < 700) frame = requestAnimationFrame(step)
    else element.style.transform = `translateX(${toX}px) rotate(${toRotation}deg)`
  }

  element.style.transform = `translateX(${fromX}px) rotate(${fromRotation}deg)`
  frame = requestAnimationFrame(step)
  return () => {
    cancelAnimationFrame(frame)
    element.style.transform = `translateX(${toX}px) rotate(${toRotation}deg)`
  }
}

function RollingWheelStage({ wedges, initialAngle = 0, onComplete }) {
  const [phase, setPhase] = useState('ROLLING_IN')
  const [readout, setReadout] = useState(() => wheelLabel(wedges[wedgeIndexAtPointer(initialAngle)]))
  const [landed, setLanded] = useState(null)
  const wheelRef = useRef(null)
  const canvasRef = useRef(null)
  const landedAngleRef = useRef(initialAngle)

  useEffect(() => {
    if (phase !== 'ROLLING_IN') return undefined
    playSwoosh('in')
    const cancel = springMotion(wheelRef.current, window.innerWidth, 720, 0, 0)
    const timer = window.setTimeout(() => setPhase('SPINNING'), 700)
    return () => { cancel(); window.clearTimeout(timer) }
  }, [phase])

  useEffect(() => {
    if (phase !== 'SPINNING') return undefined
    let spin = makeSpin(initialAngle)
    let frame
    let previousTime
    let previousWedge = wedgeIndexAtPointer(spin.angle)

    function animate(time) {
      const frames = previousTime === undefined ? 1 : (time - previousTime) / (1000 / 60)
      previousTime = time
      spin = advanceSpin(spin, frames)
      canvasRef.current?.draw(spin.angle, spin.flapperFlex, spin.velocity)
      if (spin.crossings) {
        for (let index = 0; index < spin.crossings; index += 1) playPegClick(spin.velocity * 3)
      }
      const wedgeIndex = wedgeIndexAtPointer(spin.angle)
      if (wedgeIndex !== previousWedge) {
        setReadout(wheelLabel(wedges[wedgeIndex]))
        previousWedge = wedgeIndex
      }
      if (spin.stopped) {
        const value = wedges[wedgeIndex]
        landedAngleRef.current = spin.angle
        setReadout(wheelLabel(value))
        setLanded(value)
        if (value === 'BANKRUPT') playBankruptWhistle()
        else if (value === 'LOSE A TURN') playBuzzer()
        else playWinChime()
        setPhase('LANDED')
      } else {
        frame = requestAnimationFrame(animate)
      }
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [phase, initialAngle, wedges])

  useEffect(() => {
    if (phase !== 'LANDED') return undefined
    const duration = 1400 + Math.floor(Math.random() * 401)
    const timer = window.setTimeout(() => setPhase('ROLLING_OUT'), duration)
    return () => window.clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'ROLLING_OUT') return undefined
    playSwoosh('out')
    const cancel = springMotion(wheelRef.current, 0, 0, -window.innerWidth, -720)
    const timer = window.setTimeout(() => onComplete(landed, landedAngleRef.current), 700)
    return () => { cancel(); window.clearTimeout(timer) }
  }, [phase, landed, onComplete])

  return <div className="rolling-wheel-stage" data-phase={phase} role="dialog" aria-modal="true" aria-label="Wheel spin stage">
    <div className="rolling-stage-content">
      <p className="rolling-stage-banner">WHEEL OF FORTUNE <span>·</span> SPIN THE WHEEL</p>
      <div className="rolling-wheel-body" ref={wheelRef}>
        <WheelCanvas ref={canvasRef} wedges={wedges} angle={initialAngle} readout={readout} />
      </div>
      {phase === 'LANDED' && <div className="wheel-result-badge" role="status">{wheelLabel(landed)}</div>}
      <p className="stage-phase-label">{phase === 'SPINNING' ? 'THE WHEEL IS SPINNING' : phase === 'LANDED' ? 'THE WHEEL HAS LANDED' : 'WHEEL OF FORTUNE'}</p>
    </div>
  </div>
}

export default RollingWheelStage
