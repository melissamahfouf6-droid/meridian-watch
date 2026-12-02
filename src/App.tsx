import { Canvas } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { Experience } from './scene/Experience.tsx'
import { useConfigurator } from './store/useConfigurator.ts'
import { Interface } from './ui/Interface.tsx'

export default function App() {
  const [ready, setReady] = useState(false)
  const studio = useConfigurator((state) => state.studio)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)')
    const apply = () => useConfigurator.getState().setMobile(query.matches)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  return (
    <main className="bg-[#100e0c] text-ivory">
      <div
        className={`fixed inset-0 z-0 md:left-[min(34vw,28rem)] ${studio ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.04, 4.15], fov: 35, near: 0.1, far: 40 }}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.08
            gl.setClearColor('#100e0c')
            setReady(true)
          }}
        >
          <Experience />
        </Canvas>
      </div>
      <Interface ready={ready} />
    </main>
  )
}
