import * as THREE from 'three'
import type { CaseFinish, DialTone, StrapKind } from '../store/useConfigurator.ts'

export type MetalFinish = {
  label: string
  swatch: string
  color: THREE.Color
  metalness: number
  roughness: number
  clearcoat: number
}

export const CASE_FINISHES: Record<CaseFinish, MetalFinish> = {
  titanium: {
    label: 'Brushed titanium',
    swatch: '#a7adb4',
    color: new THREE.Color('#a3a8ae'),
    metalness: 1,
    roughness: 0.46,
    clearcoat: 0.08,
  },
  'rose-gold': {
    label: 'Rose gold',
    swatch: '#b76e79',
    color: new THREE.Color('#c4897b'),
    metalness: 1,
    roughness: 0.2,
    clearcoat: 0.35,
  },
  ceramic: {
    label: 'Matte ceramic',
    swatch: '#f4f0e8',
    color: new THREE.Color('#f3efe6'),
    metalness: 0.02,
    roughness: 0.72,
    clearcoat: 0.18,
  },
}

export const DIAL_TONES: Record<
  DialTone,
  { label: string; swatch: string; center: string; edge: string; mark: string; lightHands: boolean }
> = {
  ivory: {
    label: 'Ivory',
    swatch: '#f4efe4',
    center: '#f7f1e6',
    edge: '#e4d8c4',
    mark: '#2a241c',
    lightHands: false,
  },
  obsidian: {
    label: 'Obsidian',
    swatch: '#161616',
    center: '#2a2a2a',
    edge: '#0c0c0c',
    mark: '#f3ecdf',
    lightHands: true,
  },
  navy: {
    label: 'Midnight',
    swatch: '#163056',
    center: '#24487a',
    edge: '#0c1c33',
    mark: '#f3ecdf',
    lightHands: true,
  },
  forest: {
    label: 'Forest',
    swatch: '#1d3b2e',
    center: '#2f5a46',
    edge: '#10241c',
    mark: '#f3ecdf',
    lightHands: true,
  },
}

export const STRAPS: Record<StrapKind, { label: string; swatch: string }> = {
  alligator: { label: 'Alligator', swatch: '#5c4033' },
  rubber: { label: 'Rubber', swatch: '#232323' },
  bracelet: { label: 'Bracelet', swatch: '#b8b3aa' },
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.damp(current, target, lambda, dt)
}
