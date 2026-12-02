// Case, strap, and hand materials are mutated in useFrame so finishes crossfade without rebuilding geometry.
// oxlint-disable react/immutability
import { useFrame } from '@react-three/fiber'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useConfigurator } from '../store/useConfigurator.ts'
import { makeDialTexture } from './dialTexture.ts'
import { CASE_FINISHES, DIAL_TONES, damp } from './materials.ts'

const HAND_DARK = new THREE.Color('#1c1916')
const HAND_LIGHT = new THREE.Color('#f4efe8')

const LEATHER = {
  alligator: { color: new THREE.Color('#6a4634'), roughness: 0.56, clearcoat: 0.16 },
  rubber: { color: new THREE.Color('#171717'), roughness: 0.9, clearcoat: 0.03 },
} as const

function useDisposed<T extends { dispose: () => void }>(factory: () => T): T {
  const [value] = useState(factory)
  useEffect(() => () => value.dispose(), [value])
  return value
}

function useCaseMaterial() {
  const material = useDisposed(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: CASE_FINISHES.titanium.color.clone(),
        metalness: CASE_FINISHES.titanium.metalness,
        roughness: CASE_FINISHES.titanium.roughness,
        clearcoat: CASE_FINISHES.titanium.clearcoat,
        clearcoatRoughness: 0.38,
        envMapIntensity: 1.15,
        side: THREE.DoubleSide,
      }),
  )

  useFrame((_, delta) => {
    const finish = CASE_FINISHES[useConfigurator.getState().caseFinish]
    const alpha = 1 - Math.exp(-4 * delta)
    material.color.lerp(finish.color, alpha)
    material.metalness = damp(material.metalness, finish.metalness, 4, delta)
    material.roughness = damp(material.roughness, finish.roughness, 4, delta)
    material.clearcoat = damp(material.clearcoat, finish.clearcoat, 4, delta)
  })

  return material
}

function Case({ material }: { material: THREE.Material }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={material}>
        <cylinderGeometry args={[1.02, 1.02, 0.34, 80, 1, true]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={material}>
        <cylinderGeometry args={[0.93, 0.93, 0.28, 64, 1, true]} />
      </mesh>
      <mesh position={[0, 0, 0.17]} material={material}>
        <torusGeometry args={[0.97, 0.075, 20, 90]} />
      </mesh>
      <mesh position={[0, 0, 0.145]} material={material}>
        <torusGeometry args={[0.9, 0.02, 12, 72]} />
      </mesh>
      <mesh position={[0, 0, -0.2]} rotation={[Math.PI, 0, 0]} material={material}>
        <circleGeometry args={[1.02, 64]} />
      </mesh>
      <mesh position={[0, 0, -0.21]} material={material}>
        <torusGeometry args={[0.55, 0.035, 12, 64]} />
      </mesh>
      <mesh position={[0, 0.94, -0.06]} material={material}>
        <boxGeometry args={[0.42, 0.08, 0.12]} />
      </mesh>
      <mesh position={[0, -0.94, -0.06]} material={material}>
        <boxGeometry args={[0.42, 0.08, 0.12]} />
      </mesh>
      <group position={[1.05, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh material={material}>
          <cylinderGeometry args={[0.07, 0.08, 0.16, 20]} />
        </mesh>
        <mesh position={[0, 0.12, 0]} material={material}>
          <cylinderGeometry args={[0.12, 0.1, 0.08, 24]} />
        </mesh>
      </group>
    </group>
  )
}

function Crystal() {
  const material = useDisposed(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e7f1f6',
        metalness: 0,
        roughness: 0.02,
        transmission: 1,
        thickness: 0.45,
        ior: 1.52,
        transparent: true,
        envMapIntensity: 1.3,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      }),
  )

  return (
    <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]} material={material}>
      <cylinderGeometry args={[0.88, 0.88, 0.055, 72]} />
    </mesh>
  )
}

function DialFace() {
  const tone = useConfigurator((state) => state.dial)
  const texture = useMemo(() => makeDialTexture(tone), [tone])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, 0, 0.125]}>
      <circleGeometry args={[0.88, 72]} />
      <meshStandardMaterial map={texture} roughness={0.42} metalness={0.04} />
    </mesh>
  )
}

function Indices() {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const material = useDisposed(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d8d2c8',
        metalness: 1,
        roughness: 0.25,
        envMapIntensity: 1.1,
      }),
  )

  useEffect(() => {
    const dummy = new THREE.Object3D()
    for (let hour = 0; hour < 12; hour += 1) {
      const angle = (hour / 12) * Math.PI * 2 - Math.PI / 2
      const card = hour % 3 === 0
      dummy.position.set(Math.cos(angle) * 0.74, Math.sin(angle) * 0.74, 0.145)
      dummy.rotation.set(0, 0, angle + Math.PI / 2)
      dummy.scale.set(card ? 0.05 : 0.03, card ? 0.16 : 0.09, 0.018)
      dummy.updateMatrix()
      mesh.current?.setMatrixAt(hour, dummy.matrix)
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true
  }, [])

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 12]} material={material}>
      <boxGeometry />
    </instancedMesh>
  )
}

function Hands() {
  const hour = useRef<THREE.Mesh>(null)
  const minute = useRef<THREE.Mesh>(null)
  const second = useRef<THREE.Mesh>(null)
  const material = useDisposed(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: HAND_DARK.clone(),
        metalness: 0.8,
        roughness: 0.28,
      }),
  )
  const secondMaterial = useDisposed(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#9c4a32',
        metalness: 0.7,
        roughness: 0.32,
      }),
  )
  const hourGeo = useDisposed(() => {
    const geometry = new THREE.BoxGeometry(0.05, 0.42, 0.02)
    geometry.translate(0, 0.16, 0)
    return geometry
  })
  const minuteGeo = useDisposed(() => {
    const geometry = new THREE.BoxGeometry(0.032, 0.62, 0.016)
    geometry.translate(0, 0.24, 0)
    return geometry
  })
  const secondGeo = useDisposed(() => {
    const geometry = new THREE.BoxGeometry(0.012, 0.78, 0.01)
    geometry.translate(0, 0.22, 0)
    return geometry
  })

  useFrame((_, delta) => {
    const now = new Date()
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000
    const minutes = now.getMinutes() + seconds / 60
    const hours = (now.getHours() % 12) + minutes / 60
    if (hour.current) hour.current.rotation.z = -(hours / 12) * Math.PI * 2
    if (minute.current) minute.current.rotation.z = -(minutes / 60) * Math.PI * 2
    if (second.current) second.current.rotation.z = -(seconds / 60) * Math.PI * 2
    const light = DIAL_TONES[useConfigurator.getState().dial].lightHands
    material.color.lerp(light ? HAND_LIGHT : HAND_DARK, 1 - Math.exp(-6 * delta))
  })

  return (
    <group position={[0, 0, 0.158]}>
      <mesh ref={hour} geometry={hourGeo} material={material} />
      <mesh ref={minute} geometry={minuteGeo} material={material} position={[0, 0, 0.012]} />
      <mesh ref={second} geometry={secondGeo} material={secondMaterial} position={[0, 0, 0.024]} />
      <mesh position={[0, 0, 0.03]} rotation={[-Math.PI / 2, 0, 0]} material={material}>
        <cylinderGeometry args={[0.05, 0.05, 0.02, 24]} />
      </mesh>
    </group>
  )
}

function Leather({ material, rubber }: { material: THREE.Material; rubber: boolean }) {
  const width = rubber ? 0.86 : 0.72
  const depth = rubber ? 0.16 : 0.1
  return (
    <group>
      <mesh position={[0, 1.58, -0.16]} rotation={[0.5, 0, 0]} material={material}>
        <boxGeometry args={[width, 1.2, depth]} />
      </mesh>
      <mesh position={[0, -1.58, -0.16]} rotation={[-0.5, 0, 0]} material={material}>
        <boxGeometry args={[width, 1.2, depth]} />
      </mesh>
    </group>
  )
}

function Bracelet({ material }: { material: THREE.Material }) {
  const links = [0, 1, 2, 3, 4]
  return (
    <group>
      {links.map((link) => {
        const offset = 1.42 + link * 0.2
        const taper = 0.56 - link * 0.04
        const z = -0.02 - link * 0.05
        return (
          <group key={link}>
            <mesh position={[0, offset, z]} material={material}>
              <boxGeometry args={[taper, 0.12, 0.08]} />
            </mesh>
            <mesh position={[0, -offset, z]} material={material}>
              <boxGeometry args={[taper, 0.12, 0.08]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function Strap({ caseMaterial }: { caseMaterial: THREE.MeshPhysicalMaterial }) {
  const kind = useConfigurator((state) => state.strap)
  const leather = useDisposed(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: LEATHER.alligator.color.clone(),
        roughness: LEATHER.alligator.roughness,
        metalness: 0.05,
        clearcoat: LEATHER.alligator.clearcoat,
      }),
  )

  useFrame((_, delta) => {
    const strap = useConfigurator.getState().strap
    if (strap === 'bracelet') return
    const target = LEATHER[strap]
    leather.color.lerp(target.color, 1 - Math.exp(-4 * delta))
    leather.roughness = damp(leather.roughness, target.roughness, 4, delta)
    leather.clearcoat = damp(leather.clearcoat, target.clearcoat, 4, delta)
  })

  if (kind === 'bracelet') return <Bracelet material={caseMaterial} />
  return <Leather material={leather} rubber={kind === 'rubber'} />
}

function Watch() {
  const mobile = useConfigurator((state) => state.mobile)
  const caseMaterial = useCaseMaterial()

  return (
    <group position={[0, mobile ? -0.15 : 0, 0]}>
      <Case material={caseMaterial} />
      <DialFace />
      <Indices />
      <Hands />
      <Crystal />
      <Strap caseMaterial={caseMaterial} />
    </group>
  )
}

export default memo(Watch)
