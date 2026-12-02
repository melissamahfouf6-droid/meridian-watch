import { Suspense, lazy } from 'react'
import { CameraRig } from './CameraRig.tsx'
import { Lights } from './Lights.tsx'
import { SceneStats } from './SceneStats.tsx'

const Watch = lazy(() => import('./Watch.tsx'))

export function Experience() {
  return (
    <>
      <color attach="background" args={['#100e0c']} />
      <Lights />
      <Suspense fallback={null}>
        <Watch />
      </Suspense>
      <CameraRig />
      <SceneStats />
    </>
  )
}
