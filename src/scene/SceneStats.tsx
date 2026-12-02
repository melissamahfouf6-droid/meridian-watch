import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import { useConfigurator } from '../store/useConfigurator.ts'

export function SceneStats() {
  const gl = useThree((state) => state.gl)
  const sample = useRef({ frames: 0, last: 0 })

  useFrame(() => {
    if (!useConfigurator.getState().debug) return
    const now = performance.now()
    if (sample.current.last === 0) sample.current.last = now
    sample.current.frames += 1
    const elapsed = now - sample.current.last
    if (elapsed < 400) return
    const fps = Math.round((sample.current.frames * 1000) / elapsed)
    useConfigurator.getState().setStats(fps, gl.info.render.calls)
    sample.current.frames = 0
    sample.current.last = now
  })

  return null
}
