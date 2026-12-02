import * as THREE from 'three'
import { DIAL_TONES } from './materials.ts'
import type { DialTone } from '../store/useConfigurator.ts'

export function makeDialTexture(tone: DialTone): THREE.CanvasTexture {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (!context) throw new Error('dial canvas is unavailable')
  const palette = DIAL_TONES[tone]
  const center = size / 2
  const radius = size * 0.49

  const wash = context.createRadialGradient(center, center * 0.92, radius * 0.05, center, center, radius)
  wash.addColorStop(0, palette.center)
  wash.addColorStop(1, palette.edge)
  context.fillStyle = wash
  context.fillRect(0, 0, size, size)

  for (let minute = 0; minute < 60; minute += 1) {
    if (minute % 5 === 0) continue
    const angle = (minute / 60) * Math.PI * 2 - Math.PI / 2
    context.strokeStyle = palette.mark
    context.globalAlpha = 0.55
    context.lineWidth = 2
    context.beginPath()
    context.moveTo(center + Math.cos(angle) * radius * 0.86, center + Math.sin(angle) * radius * 0.86)
    context.lineTo(center + Math.cos(angle) * radius * 0.92, center + Math.sin(angle) * radius * 0.92)
    context.stroke()
  }
  context.globalAlpha = 1

  context.fillStyle = palette.mark
  context.textAlign = 'center'
  context.font = '500 72px Georgia, serif'
  context.fillText('MERIDIAN', center, center - 78)
  context.font = '400 26px Georgia, serif'
  context.fillText('ATELIER', center, center + 118)
  context.font = '400 22px Georgia, serif'
  context.globalAlpha = 0.7
  context.fillText('CALIBRE 07', center, center + 168)
  context.globalAlpha = 1

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
