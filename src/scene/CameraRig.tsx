import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { scrollProgress } from '../store/scroll.ts'
import { useConfigurator } from '../store/useConfigurator.ts'
import { cameraAt } from './cameraPath.ts'

const MOBILE_WATCH_Y = -0.15

export function CameraRig() {
  const camera = useThree((state) => state.camera)
  const studio = useConfigurator((state) => state.studio)
  const mobile = useConfigurator((state) => state.mobile)
  const [arrived, setArrived] = useState(false)
  const look = useMemo(() => new THREE.Vector3(), [])
  const desired = useMemo(() => new THREE.Vector3(), [])
  const desiredLook = useMemo(() => new THREE.Vector3(), [])

  if (!studio && arrived) setArrived(false)

  useFrame((_, delta) => {
    const studioNow = useConfigurator.getState().studio
    if (studioNow && arrived) return
    const shot = cameraAt(scrollProgress.current, useConfigurator.getState().mobile)
    desired.set(shot.position[0], shot.position[1], shot.position[2])
    desiredLook.set(shot.target[0], shot.target[1], shot.target[2])
    const alpha = 1 - Math.exp(-3.4 * delta)
    camera.position.lerp(desired, alpha)
    look.lerp(desiredLook, alpha)
    camera.lookAt(look)
    if (studioNow && camera.position.distanceTo(desired) < 0.06) setArrived(true)
  })

  if (!studio || !arrived) return null

  return (
    <OrbitControls
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      minPolarAngle={0.4}
      maxPolarAngle={Math.PI / 1.65}
      target={mobile ? [0, MOBILE_WATCH_Y, 0] : [0, 0.02, 0]}
    />
  )
}
