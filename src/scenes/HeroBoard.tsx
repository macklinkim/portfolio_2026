import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Color,
  InstancedMesh,
  MathUtils,
  Object3D,
  Vector3,
  type Group,
  type PerspectiveCamera,
  type PointLight,
} from 'three'

const COLS = 11
const ROWS = 5
const COUNT = COLS * ROWS
const GAP_X = 1.5
const GAP_Z = 2.3
const HALF = (COLS * GAP_X) / 2 + 0.4
const BLADE = { w: 0.98, h: 1.7, d: 0.42 }

const C = {
  board: new Color('#16150f'),
  blade: new Color('#6a634d'),
  slot: new Color('#16150f'),
  rail: new Color('#6b6450'),
  off: new Color('#0d0c09'),
  signal: new Color('#ffb21a'),
  clear: new Color('#5fbf9a'),
}

/** 고른 격자. 실제 고객사별 서버 배치를 나타내지 않는다. */
const blades = Array.from({ length: COUNT }, (_, i) => ({
  x: ((i % COLS) - (COLS - 1) / 2) * GAP_X,
  z: (Math.floor(i / COLS) - (ROWS - 1) / 2) * GAP_Z,
}))

/** 줄 앞 통로를 지그재그로 지나는 노선 */
const route = Array.from({ length: ROWS }, (_, row) => {
  const z = (row - (ROWS - 1) / 2) * GAP_Z + 0.85
  const ends = [new Vector3(-HALF, 0.05, z), new Vector3(HALF, 0.05, z)]
  return row % 2 ? ends.reverse() : ends
}).flat()
const legs = route.slice(1).map((to, i) => ({ from: route[i], to, length: route[i].distanceTo(to) }))
const TOTAL = legs.reduce((sum, leg) => sum + leg.length, 0)

function along(distance: number, out: Vector3) {
  let left = distance
  for (const leg of legs) {
    if (left <= leg.length) return out.lerpVectors(leg.from, leg.to, left / leg.length)
    left -= leg.length
  }
  return out.copy(route[route.length - 1])
}

/** 신호가 각 서버 앞을 지나는 지점 */
const stopAt = blades.map(({ x }, i) => {
  const row = Math.floor(i / COLS)
  const before = row * (HALF * 2 + GAP_Z)
  return before + (row % 2 ? HALF - x : x + HALF)
})

const BOOT_SPEED = TOTAL / 4.6
const CRUISE_SPEED = 5
const PACKETS = 3

function Board({ onLit }: { onLit: (count: number) => void }) {
  const group = useRef<Group>(null)
  const body = useRef<InstancedMesh>(null)
  const slots = useRef<InstancedMesh>(null)
  const lamps = useRef<InstancedMesh>(null)
  const packets = useRef<(Group | null)[]>([])
  const lights = useRef<(PointLight | null)[]>([])
  const pointer = useRef({ x: 0, y: 0 })
  const sim = useRef({
    boot: 0,
    cruise: 0,
    lit: 0,
    rise: new Float32Array(COUNT),
    heat: new Float32Array(COUNT),
  })
  const tmp = useMemo(() => ({ dummy: new Object3D(), color: new Color(), at: new Vector3() }), [])

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useLayoutEffect(() => {
    // 첫 프레임 전에 instanceColor를 만들어 두어야 색이 적용된다
    for (let i = 0; i < COUNT; i++) lamps.current!.setColorAt(i, C.off)
  }, [])

  useFrame(({ camera }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.25)
    const s = sim.current
    const booting = s.boot < TOTAL
    const step = (booting ? BOOT_SPEED : CRUISE_SPEED) * delta
    if (booting) s.boot = Math.min(s.boot + step, TOTAL)
    else s.cruise += step

    for (let p = 0; p < PACKETS; p++) {
      const packet = packets.current[p]!
      const visible = booting ? p === 0 : true
      const d = booting ? s.boot : (s.cruise + (p * TOTAL) / PACKETS) % TOTAL
      along(d, tmp.at)
      packet.visible = visible
      packet.position.copy(tmp.at)
      lights.current[p]!.intensity = visible ? 26 : 0
      if (visible) {
        for (let i = 0; i < COUNT; i++) if (stopAt[i] <= d + 0.4 && stopAt[i] >= d - 0.4 - step) s.heat[i] = 1
      }
    }

    let lit = 0
    const { dummy, color } = tmp
    for (let i = 0; i < COUNT; i++) {
      const on = s.boot >= stopAt[i]
      if (on) lit++
      s.rise[i] = MathUtils.damp(s.rise[i], on ? 1 : 0, 7, delta)
      s.heat[i] = MathUtils.damp(s.heat[i], 0, 1.6, delta)
      const y = (s.rise[i] - 1) * (BLADE.h - 0.14)
      const { x, z } = blades[i]

      dummy.position.set(x, y + BLADE.h / 2, z)
      dummy.updateMatrix()
      body.current!.setMatrixAt(i, dummy.matrix)

      for (let k = 0; k < 4; k++) {
        dummy.position.set(x, y + 0.36 + k * 0.24, z + BLADE.d / 2 + 0.002)
        dummy.updateMatrix()
        slots.current!.setMatrixAt(i * 4 + k, dummy.matrix)
      }

      dummy.position.set(x, y + BLADE.h - 0.24, z + BLADE.d / 2 + 0.01)
      dummy.updateMatrix()
      lamps.current!.setMatrixAt(i, dummy.matrix)
      color.copy(on ? C.clear : C.off).lerp(C.signal, s.heat[i])
      lamps.current!.setColorAt(i, color)
    }
    body.current!.instanceMatrix.needsUpdate = true
    slots.current!.instanceMatrix.needsUpdate = true
    lamps.current!.instanceMatrix.needsUpdate = true
    lamps.current!.instanceColor!.needsUpdate = true
    if (lit !== s.lit) {
      s.lit = lit
      onLit(lit)
    }

    // 스크롤하면 상황판 쪽으로 내려간다
    const leave = Math.min(window.scrollY / window.innerHeight, 1)
    const g = group.current!
    g.rotation.y = MathUtils.damp(g.rotation.y, -0.5 + pointer.current.x * 0.09, 3, delta)
    g.rotation.x = MathUtils.damp(g.rotation.x, pointer.current.y * 0.035, 3, delta)
    camera.position.set(0, MathUtils.lerp(7.6, 3, leave), MathUtils.lerp(15.5, 10, leave))
    camera.lookAt(0, 0.4, 0)
  })

  return (
    <group ref={group} rotation-y={-0.5}>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#1b1912" roughness={0.95} />
      </mesh>
      {legs.map((leg, i) => (
        <mesh key={i} position={leg.from.clone().lerp(leg.to, 0.5).setY(0.012)}>
          <boxGeometry
            args={[Math.abs(leg.to.x - leg.from.x) + 0.07, 0.02, Math.abs(leg.to.z - leg.from.z) + 0.07]}
          />
          <meshBasicMaterial color={C.rail} />
        </mesh>
      ))}
      <instancedMesh ref={body} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[BLADE.w, BLADE.h, BLADE.d]} />
        <meshStandardMaterial color={C.blade} roughness={0.62} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={slots} args={[undefined, undefined, COUNT * 4]} frustumCulled={false}>
        <planeGeometry args={[0.7, 0.07]} />
        <meshBasicMaterial color={C.slot} />
      </instancedMesh>
      <instancedMesh ref={lamps} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.7, 0.12, 0.03]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {Array.from({ length: PACKETS }, (_, p) => (
        <group
          key={p}
          ref={(node) => {
            packets.current[p] = node
          }}
        >
          <mesh position-y={0.12}>
            <boxGeometry args={[0.42, 0.2, 0.3]} />
            <meshBasicMaterial color={C.signal} />
          </mesh>
          <pointLight
            ref={(node) => {
              lights.current[p] = node
            }}
            color={C.signal}
            position={[0, 0.9, 0.35]}
            distance={6.5}
            decay={1.6}
          />
        </group>
      ))}
    </group>
  )
}

export default function HeroBoard({ onLit, onFail }: { onLit: (count: number) => void; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    watch.observe(host.current!)
    return () => watch.disconnect()
  }, [])

  return (
    <div ref={host} className="size-full">
      <Canvas
        flat
        dpr={[1, 1.5]}
        frameloop={visible ? 'always' : 'never'}
        camera={{ fov: 34, position: [0, 8.6, 17] }}
        onCreated={({ gl, camera, size }) => {
          // 글이 왼쪽에 놓이므로 상황판을 오른쪽으로 민다
          const shift = (width: number, height: number) =>
            (camera as PerspectiveCamera).setViewOffset(width, height, -width * 0.21, -height * 0.02, width, height)
          shift(size.width, size.height)
          gl.domElement.addEventListener('webglcontextlost', onFail)
        }}
      >
        <color attach="background" args={['#16150f']} />
        <fog attach="fog" args={['#16150f', 17, 30]} />
        <hemisphereLight args={['#f2ebda', '#16150f', 1.1]} />
        <directionalLight position={[-6, 9, 8]} intensity={2.2} color="#f2ebda" />
        <Board onLit={onLit} />
      </Canvas>
    </div>
  )
}
