export type Tuple3 = [number, number, number]

export type Shot = {
  position: Tuple3
  target: Tuple3
}

export const SHOTS = {
  hero: { position: [0, 0.04, 4.15], target: [0, 0, 0] },
  macro: { position: [0.32, 0.26, 1.52], target: [0.04, 0.02, 0] },
  profile: { position: [3.15, 0.18, 1.05], target: [0, 0, 0] },
  studio: { position: [1.7, 1.4, 3.15], target: [0, 0.02, 0] },
} as const satisfies Record<string, Shot>

const STOPS: readonly Shot[] = [SHOTS.hero, SHOTS.macro, SHOTS.profile, SHOTS.studio]

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpTuple(a: Tuple3, b: Tuple3, t: number): Tuple3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

/** Scroll progress 0–1 across the four chapters. Mobile pulls the camera back. */
export function cameraAt(progress: number, mobile: boolean): Shot {
  const scaled = clamp01(progress) * (STOPS.length - 1)
  const index = Math.min(Math.floor(scaled), STOPS.length - 2)
  const t = smoothstep(scaled - index)
  const from = STOPS[index] ?? STOPS[0]
  const to = STOPS[index + 1] ?? from
  const position = lerpTuple(from.position, to.position, t)
  const target = lerpTuple(from.target, to.target, t)
  if (!mobile) return { position, target }
  return {
    position: [position[0] * 0.55, position[1] + 0.05, position[2] * 1.62],
    target: [0, -0.15, 0],
  }
}

export function isStudio(progress: number): boolean {
  return progress > 0.92
}
