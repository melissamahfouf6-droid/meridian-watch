import { Environment, Lightformer } from '@react-three/drei'
import { memo } from 'react'

/** Studio rig. The environment is a local lightformer bake, not a downloaded HDR. */
export const Lights = memo(function Lights() {
  return (
    <>
      <ambientLight intensity={0.16} />
      <spotLight
        position={[3.5, 5.5, 4.5]}
        angle={0.42}
        penumbra={0.85}
        intensity={46}
        color="#fff3e6"
      />
      <spotLight position={[-4.2, 2.2, 3]} angle={0.55} penumbra={1} intensity={14} color="#d5e1f0" />
      <directionalLight position={[0.2, -1.4, 3.5]} intensity={1.15} color="#f6efe4" />
      <Environment frames={1} resolution={256} environmentIntensity={1}>
        <Lightformer form="rect" intensity={3.2} color="#fff6ec" position={[0, 2.2, 4]} scale={[7, 2.4, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#d7e4f5" position={[-4, 0.6, 2]} scale={[1.4, 5, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#e8c4b4" position={[4.2, -0.4, 2.2]} scale={[1.6, 2.2, 1]} />
        <Lightformer form="ring" intensity={0.9} color="#ffffff" position={[0, 0, -3.5]} scale={[5, 5, 1]} />
      </Environment>
    </>
  )
})
