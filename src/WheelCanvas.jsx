import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { WEDGE_ARC, WEDGE_COUNT } from './wheelPhysics'
import './WheelCanvas.css'

const SIZE = 420
const CENTER = SIZE / 2
const RADIUS = 176
const colors = [
  '#e11d48', '#f59e0b', '#0284c7', '#7c3aed', '#000000', '#16a34a',
  '#db2777', '#9333ea', '#ffffff', '#eab308', '#047857', '#f43f5e',
  '#059669', '#ea580c', '#10b981', '#c026d3', '#ca8a04', '#8b5cf6',
  '#f97316', '#15803d', '#be123c', '#0891b2', '#f59e0b', '#2563eb',
]

export function wheelLabel(value) {
  return typeof value === 'number' ? `$${value.toLocaleString()}` : value
}

function sector(ctx, start, end, fill, stroke = '#451a03') {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.arc(0, 0, RADIUS, start, end)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1.25
  ctx.stroke()
}

function characterAlongSpoke(ctx, character, angle, distance, color, size) {
  ctx.save()
  ctx.translate(Math.cos(angle) * distance, Math.sin(angle) * distance)
  ctx.rotate(angle + Math.PI / 2)
  ctx.font = `900 ${size}px Rowdies, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 4.5
  ctx.strokeStyle = '#050505'
  ctx.shadowColor = 'rgba(0,0,0,.75)'
  ctx.shadowBlur = 5
  ctx.shadowOffsetY = 2
  ctx.strokeText(character, 0, 0)
  ctx.fillStyle = color
  ctx.fillText(character, 0, 0)
  ctx.restore()
}

function spokeText(ctx, value, angle, color, size = 21, start = 151, step = 22) {
  const letters = [...value]
  letters.forEach((character, index) => characterAlongSpoke(ctx, character, angle, start - index * step, color, size))
}

function stackedText(ctx, lines, angle, color = '#fff') {
  ctx.save()
  ctx.rotate(angle + Math.PI / 2)
  ctx.font = '700 15px "Chakra Petch", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#050505'
  ctx.lineWidth = 4.5
  lines.forEach((line, index) => {
    const y = -143 + index * 28
    ctx.strokeText(line, 0, y, 44)
    ctx.fillStyle = Array.isArray(color) ? color[index] : color
    ctx.fillText(line, 0, y, 44)
  })
  ctx.restore()
}

function miniBankrupt(ctx, angle) {
  ctx.save()
  ctx.font = '700 7px "Chakra Petch", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ;[...'BANKRUPT'].forEach((character, index) => {
    const distance = 158 - index * 10
    ctx.save()
    ctx.translate(Math.cos(angle) * distance, Math.sin(angle) * distance)
    ctx.rotate(angle + Math.PI / 2)
    ctx.lineWidth = 1
    ctx.strokeStyle = '#000'
    ctx.strokeText(character, 0, 0)
    ctx.fillStyle = '#fff'
    ctx.fillText(character, 0, 0)
    ctx.restore()
  })
  ctx.restore()
}

function drawWedge(ctx, value, index) {
  const start = index * WEDGE_ARC
  const end = start + WEDGE_ARC
  const mid = start + WEDGE_ARC / 2
  const fill = value === 'BANKRUPT' ? '#000000' : value === 'MILLION DOLLAR' ? '#000000' : colors[index]
  sector(ctx, start, end, fill)

  if (value === 'MILLION DOLLAR') {
    sector(ctx, start + WEDGE_ARC * 0.22, start + WEDGE_ARC * 0.78, '#059669', '#fbbf24')
    miniBankrupt(ctx, start + WEDGE_ARC * 0.11)
    miniBankrupt(ctx, start + WEDGE_ARC * 0.89)
    stackedText(ctx, ['ONE MILLION', '$500'], mid, ['#fef08a', '#fff'])
    return
  }
  if (value === 'BANKRUPT') {
    spokeText(ctx, 'BANKRUPT', mid, '#fff', 16, 157, 14.5)
    return
  }
  if (typeof value === 'number') {
    const topDollar = value >= 2500
    spokeText(ctx, `$${value}`, mid, topDollar ? '#fef08a' : '#fff', topDollar ? 20 : 18, 156, 17)
    return
  }
  const label = value.replaceAll(' ', '')
  spokeText(ctx, label, mid, '#fff', label.length > 8 ? 11 : 12, 158, 12)
}

function drawRim(ctx) {
  const rim = ctx.createRadialGradient(CENTER - 32, CENTER - 38, RADIUS - 6, CENTER, CENTER, RADIUS + 12)
  rim.addColorStop(0, '#d97706')
  rim.addColorStop(0.52, '#fde68a')
  rim.addColorStop(1, '#78350f')
  ctx.beginPath()
  ctx.arc(CENTER, CENTER, RADIUS + 12, 0, Math.PI * 2)
  ctx.fillStyle = rim
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#451a03'
  ctx.stroke()
}

function drawPegs(ctx, angle) {
  ctx.save()
  ctx.translate(CENTER, CENTER)
  ctx.rotate(angle)
  for (let index = 0; index < WEDGE_COUNT; index += 1) {
    const spoke = index * WEDGE_ARC
    const x = Math.cos(spoke) * (RADIUS - 2)
    const y = Math.sin(spoke) * (RADIUS - 2)
    const peg = ctx.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4.5)
    peg.addColorStop(0, '#ffffff')
    peg.addColorStop(0.5, '#e2e8f0')
    peg.addColorStop(1, '#475569')
    ctx.beginPath()
    ctx.arc(x, y, 4.5, 0, Math.PI * 2)
    ctx.fillStyle = peg
    ctx.fill()
    ctx.lineWidth = 1
    ctx.strokeStyle = '#1e293b'
    ctx.stroke()
  }
  ctx.restore()
}

function drawHub(ctx) {
  const hub = ctx.createRadialGradient(CENTER - 12, CENTER - 15, 2, CENTER, CENTER, 42)
  hub.addColorStop(0, '#fef08a')
  hub.addColorStop(0.42, '#eab308')
  hub.addColorStop(0.78, '#a16207')
  hub.addColorStop(1, '#451a03')
  ctx.beginPath()
  ctx.arc(CENTER, CENTER, 42, 0, Math.PI * 2)
  ctx.fillStyle = hub
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = '#fbbf24'
  ctx.stroke()
  ctx.font = '900 18px Rowdies, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 3
  ctx.strokeStyle = '#451a03'
  ctx.strokeText('WOF', CENTER, CENTER + 1)
  ctx.fillStyle = '#fff9db'
  ctx.fillText('WOF', CENTER, CENTER + 1)
}

function drawFlapper(ctx, flex) {
  ctx.save()
  ctx.translate(CENTER, 22)
  ctx.rotate(flex)
  const red = ctx.createLinearGradient(-18, -7, 18, 20)
  red.addColorStop(0, '#ef4444')
  red.addColorStop(0.48, '#fca5a5')
  red.addColorStop(1, '#b91c1c')
  ctx.beginPath()
  ctx.moveTo(-18, -8)
  ctx.lineTo(18, -8)
  ctx.lineTo(0, 28)
  ctx.closePath()
  ctx.fillStyle = red
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = '#7f1d1d'
  ctx.stroke()
  const pin = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7)
  pin.addColorStop(0, '#ffffff')
  pin.addColorStop(0.6, '#cbd5e1')
  pin.addColorStop(1, '#475569')
  ctx.beginPath()
  ctx.arc(0, 0, 7, 0, Math.PI * 2)
  ctx.fillStyle = pin
  ctx.fill()
  ctx.strokeStyle = '#334155'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()
}

export function drawWheel(ctx, wedges, angle = 0, flapperFlex = 0, velocity = 0) {
  if (!ctx || wedges.length !== WEDGE_COUNT) return
  ctx.clearRect(0, 0, SIZE, SIZE)
  drawRim(ctx)
  ctx.save()
  ctx.translate(CENTER, CENTER)
  ctx.rotate(angle)
  const blur = Math.min(velocity * 18, 5)
  ctx.filter = blur > 0.4 ? `blur(${blur}px)` : 'none'
  wedges.forEach((value, index) => drawWedge(ctx, value, index))
  ctx.restore()
  ctx.filter = 'none'
  drawPegs(ctx, angle)
  drawHub(ctx)
  drawFlapper(ctx, flapperFlex)
}

const WheelCanvas = forwardRef(function WheelCanvas({ wedges, angle = 0, readout }, ref) {
  const canvasRef = useRef(null)
  useImperativeHandle(ref, () => ({
    draw(nextAngle, flex = 0, velocity = 0) {
      drawWheel(canvasRef.current?.getContext('2d'), wedges, nextAngle, flex, velocity)
    },
  }), [wedges])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const paint = () => drawWheel(canvas.getContext('2d'), wedges, angle)
    paint()
    if (document.fonts?.ready) document.fonts.ready.then(paint)
    return undefined
  }, [wedges, angle])

  return <div className="wheel-canvas-shell">
    <div className="wheel-canvas-ring">
      <canvas ref={canvasRef} className="wheel-canvas-surface" width={SIZE} height={SIZE} role="img" aria-label="24-wedge Wheel of Fortune wheel" />
    </div>
    <div className="wheel-canvas-readout" role="status" aria-live="off">FLAPPER ON: <strong>{readout}</strong></div>
  </div>
})

export default WheelCanvas
