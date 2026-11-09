import React, { useMemo } from "react"
import { ThreeCanvas } from "@remotion/three"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

/**
 * "Tunas" — maskot orisinal: tubuh bulat ivory mengilap, mata besar, tunas daun di kepala
 * (wakaf = manfaat yang tumbuh). Semua gerak dihitung dari props (frame-deterministik),
 * tidak ada clock/useFrame → render konsisten.
 */
export type MascotPose = {
  t: number // detik global (idle, kedip, sway)
  talk: number // 0..1 amplitudo suara
  lookX: number // -1 kiri .. 1 kanan
  lookY: number // -1 bawah .. 1 atas
  wave: number // 0..1 progres lambaian (0 = tidak)
  point: number // 0..1 menunjuk ke kiri
  nod: number // 0..1 progres anggukan
  joy: number // 0..1 progres lompat gembira
}

const ivory = { color: "#efe2cc", roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.6, sheenColor: new THREE.Color("#ffd9a0"), sheenRoughness: 0.5 }

const Env: React.FC = () => {
  const { gl, scene } = useThree()
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl)
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.4
    pm.dispose()
  }, [gl, scene])
  return null
}

function blink(t: number) {
  // kedip tiap ~3.4–4.6 dtk (pseudo-acak, deterministik), kadang kedip ganda
  const period = 3.9
  const k = Math.floor(t / period)
  const off = ((Math.sin(k * 91.7) + 1) / 2) * 1.2
  const local = t - k * period - off
  const one = (x: number) => (x > 0 && x < 0.16 ? Math.sin((x / 0.16) * Math.PI) : 0)
  return Math.max(one(local), k % 3 === 1 ? one(local - 0.24) : 0)
}

// sudut dari horizontal-keluar: istirahat -35° (turun), terangkat +65°
const Arm: React.FC<{ side: 1 | -1; raise: number; swing: number }> = ({ side, raise, swing }) => (
  <group position={[side * 0.86, -0.18, 0.3]} rotation={[0, side * -0.4, side * (-0.62 + raise * 1.75 + swing)]}>
    <mesh position={[side * 0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.12, 0.26, 8, 16]} />
      <meshPhysicalMaterial {...ivory} />
    </mesh>
  </group>
)

const Body: React.FC<{ p: MascotPose }> = ({ p }) => {
  const { t } = p
  const jump = p.joy > 0 && p.joy < 1 ? Math.sin(p.joy * Math.PI) : 0
  const bob = Math.sin(t * 2.1) * 0.045 + jump * 0.55
  const squash = 1 + Math.sin(t * 2.1 + 1.2) * 0.012 - (p.joy > 0 && p.joy < 0.12 ? Math.sin((p.joy / 0.12) * Math.PI) * 0.12 : 0)
  const nod = p.nod > 0 && p.nod < 1 ? Math.sin(p.nod * Math.PI * 2) * 0.16 * (1 - p.nod) : 0
  const spin = p.joy > 0 && p.joy < 1 ? p.joy * Math.PI * 2 : 0
  const b = blink(t)
  const mouth = 0.18 + p.talk * 0.95
  const waveSwing = p.wave > 0 && p.wave < 1 ? Math.sin(p.wave * Math.PI * 6) * 0.35 * Math.sin(p.wave * Math.PI) : 0
  const waveRaise = p.wave > 0 && p.wave < 1 ? Math.sin(p.wave * Math.PI) ** 0.5 : 0
  const leafSway = Math.sin(t * 2.1 - 0.9) * 0.12 + jump * 0.4 + p.talk * 0.05

  return (
    <group position={[0, bob, 0]} rotation={[-p.lookY * 0.22 + nod, p.lookX * 0.5 + spin, Math.sin(t * 1.05) * 0.03 - p.point * 0.08]} scale={[1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)]}>
      {/* tubuh */}
      <mesh scale={[1, 0.94, 0.9]}>
        <sphereGeometry args={[1, 64, 48]} />
        <meshPhysicalMaterial {...ivory} />
      </mesh>
      {/* mata */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.31 + p.lookX * 0.05, 0.13 + p.lookY * 0.04, 0.83]}>
          <mesh scale={[0.11, 0.15 * (1 - b * 0.92) + 0.004, 0.06]}>
            <sphereGeometry args={[1, 32, 24]} />
            <meshPhysicalMaterial color="#121214" roughness={0.12} clearcoat={1} />
          </mesh>
          {b < 0.5 && (
            <mesh position={[0.035, 0.055, 0.055]} scale={0.032}>
              <sphereGeometry args={[1, 16, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          )}
        </group>
      ))}
      {/* pipi */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.55, -0.1, 0.735]} rotation={[0, s * 0.62, 0]} scale={[0.12, 0.075, 0.02]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#f4a48c" transparent opacity={0.75} roughness={0.8} />
        </mesh>
      ))}
      {/* mulut: senyum (busur) + rongga terbuka mengikuti suara */}
      <group position={[0, -0.13, 0.9]} rotation={[0.14, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI]} position={[0, 0.035, 0]}>
          <torusGeometry args={[0.085, 0.017, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#3b1c1c" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.045 - p.talk * 0.02, 0.005]} scale={[0.085 + p.talk * 0.01, 0.012 + p.talk * 0.075, 0.04]}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshStandardMaterial color="#3b1c1c" roughness={0.6} />
        </mesh>
        {p.talk > 0.3 && (
          <mesh position={[0, -0.075 - p.talk * 0.04, 0.03]} scale={[0.045, 0.012 + p.talk * 0.02, 0.02]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#e2747a" roughness={0.6} />
          </mesh>
        )}
      </group>
      {/* tunas */}
      <group position={[0, 0.9, 0]} rotation={[0, 0, leafSway]}>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.3, 12]} />
          <meshStandardMaterial color="#4f9a5e" roughness={0.5} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0.28, 0]} rotation={[0, 0, s * (0.55 + Math.sin(t * 2.4 + s) * 0.06)]}>
            <mesh position={[s * 0.2, 0.04, 0]} rotation={[0, 0, s * 0.25]} scale={[0.24, 0.07, 0.13]}>
              <sphereGeometry args={[1, 32, 16]} />
              <meshPhysicalMaterial color={s < 0 ? "#68c27a" : "#7fd08c"} roughness={0.35} clearcoat={0.6} sheen={0.4} sheenColor={new THREE.Color("#e6b45a")} />
            </mesh>
          </group>
        ))}
      </group>
      {/* lengan: kiri layar (side -1) melambai/menunjuk */}
      <Arm side={-1} raise={Math.max(waveRaise, p.point * 0.62)} swing={waveSwing + p.point * Math.sin(t * 3) * 0.04} />
      <Arm side={1} raise={jump * 0.8} swing={Math.sin(t * 2.1) * 0.05} />
    </group>
  )
}

/** bayangan kontak lembut: tekstur gradien radial (deterministik) */
function useShadowTex() {
  return useMemo(() => {
    const cv = document.createElement("canvas")
    cv.width = cv.height = 128
    const g = cv.getContext("2d")!
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grd.addColorStop(0, "rgba(40,34,26,0.55)")
    grd.addColorStop(0.5, "rgba(40,34,26,0.22)")
    grd.addColorStop(1, "rgba(40,34,26,0)")
    g.fillStyle = grd
    g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(cv)
  }, [])
}

const Shadow: React.FC<{ t: number }> = ({ t }) => {
  const tex = useShadowTex()
  const k = 1 - Math.sin(t * 2.1) * 0.05
  return (
    <mesh position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.6 * k, 0.9 * k, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.9} />
    </mesh>
  )
}

export const MascotScene: React.FC<{ p: MascotPose; width: number; height: number }> = ({ p, width, height }) => (
  <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.15, 6.2], fov: 30 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ background: "transparent" }}>
    <Env />
    <ambientLight intensity={0.18} />
    <directionalLight position={[3, 4, 5]} intensity={1.55} color="#fff1da" />
    <directionalLight position={[-4, 2.5, -3]} intensity={3.2} color="#e6b45a" />
    <directionalLight position={[-3, -1, 4]} intensity={0.45} color="#a9bcff" />
    <group position={[0, 0.1, 0]}>
      <Body p={p} />
      <Shadow t={p.t} />
    </group>
  </ThreeCanvas>
)
