import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const BRAND_NAVY = '#0d2163';
const BRAND_BLUE = '#2f6fed';
const CREAM = '#fef3c7';
const GOLD = '#f59e0b';

/** A single wheel: an outer static group orients the cylinder so its flat face reads as a
 * "wheel" from the camera, and an inner mesh spins independently — nesting the two avoids any
 * ambiguity about Euler rotation order, since the spin is always relative to the already-tilted
 * parent frame. */
function Wheel({ position }: { position: [number, number, number] }) {
  const spinRef = useRef<THREE.Mesh>(null);
  const reduced = usePrefersReducedMotion();

  useFrame((_, delta) => {
    if (spinRef.current && !reduced) {
      spinRef.current.rotation.z += delta * 9;
    }
  });

  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh ref={spinRef}>
        <cylinderGeometry args={[0.17, 0.17, 0.14, 16]} />
        <meshStandardMaterial color="#0a0e1a" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Locomotive() {
  return (
    <group>
      {/* Main body */}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.5, 0.6, 0.7]} />
        <meshStandardMaterial color={CREAM} roughness={0.55} metalness={0.1} />
      </mesh>
      {/* Cab */}
      <mesh position={[0.35, 0.5, 0]}>
        <boxGeometry args={[0.75, 0.4, 0.72]} />
        <meshStandardMaterial color={CREAM} roughness={0.55} metalness={0.1} />
      </mesh>
      {/* Cab windows, lit up for a night-train glow */}
      <mesh position={[0.35, 0.52, 0.365]}>
        <boxGeometry args={[0.5, 0.2, 0.02]} />
        <meshStandardMaterial color={BRAND_BLUE} emissive={BRAND_BLUE} emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0.35, 0.52, -0.365]}>
        <boxGeometry args={[0.5, 0.2, 0.02]} />
        <meshStandardMaterial color={BRAND_BLUE} emissive={BRAND_BLUE} emissiveIntensity={1.4} />
      </mesh>
      {/* Nose stripe */}
      <mesh position={[0.76, 0.05, 0]}>
        <boxGeometry args={[0.04, 0.62, 0.72]} />
        <meshStandardMaterial color={BRAND_NAVY} roughness={0.6} />
      </mesh>
      {/* Headlight housing + emissive core */}
      <mesh position={[0.78, -0.1, 0]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={2.2} />
      </mesh>
      <pointLight position={[1.1, -0.1, 0]} color={GOLD} intensity={3} distance={5} decay={2} />
    </group>
  );
}

function Coach({ position, opacity }: { position: [number, number, number]; opacity: number }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.4, 0.55, 0.66]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={opacity} roughness={0.6} />
      </mesh>
      {[-0.45, -0.15, 0.15, 0.45].map((x) => (
        <mesh key={x} position={[x, 0.1, 0.335]}>
          <boxGeometry args={[0.18, 0.16, 0.02]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.9} transparent opacity={opacity} />
        </mesh>
      ))}
    </group>
  );
}

/** A handful of soft billboarded puffs drifting up from the locomotive stack, each looping on
 * its own phase so they don't all reset in sync. */
function SmokeParticles() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const reduced = usePrefersReducedMotion();
  const phases = useMemo(() => [0, 0.5, 1, 1.5], []);

  useFrame((state) => {
    if (reduced) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const cycle = (t * 0.6 + phases[i]) % 2;
      mesh.position.y = 0.55 + cycle * 0.5;
      mesh.position.x = 0.25 + Math.sin(t + i) * 0.05;
      const scale = 0.12 + cycle * 0.12;
      mesh.scale.setScalar(scale);
      const material = mesh.material as THREE.MeshBasicMaterial;
      material.opacity = Math.max(0, 0.55 - cycle * 0.3);
    });
  });

  return (
    <>
      {phases.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[0.25, 0.6, 0]}
        >
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.4} />
        </mesh>
      ))}
    </>
  );
}

const WHEEL_POSITIONS: [number, number, number][] = [
  [-0.45, -0.32, 0.36],
  [-0.45, -0.32, -0.36],
  [0.25, -0.32, 0.36],
  [0.25, -0.32, -0.36],
  [-1.45, -0.29, 0.34],
  [-1.45, -0.29, -0.34],
  [-3.15, -0.29, 0.34],
  [-3.15, -0.29, -0.34],
];

/** The whole train (locomotive + two coaches + wheels + smoke), looping across the scene. */
function TrainRig() {
  const groupRef = useRef<THREE.Group>(null);
  const reduced = usePrefersReducedMotion();

  useFrame((state, delta) => {
    if (!groupRef.current || reduced) return;
    groupRef.current.position.x += delta * 2.2;
    if (groupRef.current.position.x > 9) {
      groupRef.current.position.x = -9;
    }
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 6) * 0.025;
  });

  return (
    <group ref={groupRef} position={[reduced ? -1 : -9, 0, 0]}>
      <Locomotive />
      <Coach position={[-1.9, 0, 0]} opacity={0.95} />
      <Coach position={[-3.6, 0, 0]} opacity={0.78} />
      {WHEEL_POSITIONS.map((p, i) => (
        <Wheel key={i} position={p} />
      ))}
      <SmokeParticles />
    </group>
  );
}

/** Two rails + repeated sleepers, extending into the fog in both directions. */
function Track() {
  const sleepers = useMemo(() => Array.from({ length: 26 }, (_, i) => -12.5 + i), []);
  return (
    // y chosen so the rail tops (group-y + 0.02) sit right at the wheels' contact point
    // (wheel centers are at y ≈ -0.3, radius 0.17, so wheel bottoms land around y ≈ -0.47–0.5).
    <group position={[0, -0.5, 0]}>
      <mesh position={[0, 0, 0.32]}>
        <boxGeometry args={[26, 0.04, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.32]}>
        <boxGeometry args={[26, 0.04, 0.06]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      {sleepers.map((x, i) => (
        <mesh key={i} position={[x, -0.03, 0]}>
          <boxGeometry args={[0.18, 0.05, 0.85]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
      ))}
      {/* Ground */}
      <mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 10]} />
        <meshStandardMaterial color="#050914" roughness={1} />
      </mesh>
    </group>
  );
}

/** Very subtle parallax: the camera drifts a little toward wherever the pointer is, giving the
 * scene a sense of depth without ever feeling like a draggable/controllable 3D viewer. */
function CameraRig() {
  const { camera } = useThree();
  const reduced = usePrefersReducedMotion();

  useFrame((state) => {
    if (reduced) return;
    const { x, y } = state.mouse;
    camera.position.x += (x * 0.7 - camera.position.x) * 0.02;
    camera.position.y += (1.55 - y * 0.25 - camera.position.y) * 0.02;
    camera.lookAt(0, 0.25, 0);
  });

  return null;
}

export default function TrainScene() {
  return (
    <>
      <color attach="background" args={['#050914']} />
      <fog attach="fog" args={['#050914', 8, 24]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 4]} intensity={0.5} color="#8fb8ff" />
      <directionalLight position={[-4, 3, -3]} intensity={0.2} color={BRAND_BLUE} />
      <Stars radius={70} depth={35} count={500} factor={2} saturation={0} fade speed={0.4} />
      <Track />
      <TrainRig />
      <CameraRig />
    </>
  );
}
