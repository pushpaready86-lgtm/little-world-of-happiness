import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { CharanAvatar3D } from './CharanAvatar3D';
import { SkyDome3D, StarDust3D, WaterPlane3D } from './WorldAtmosphere3D';

interface Finale3DProps {
  replaySeed: number;
  skyHex?: string;
  reducedMotion: boolean;
}

const FIREWORK_PALETTE = [
  '#ffe29a',
  '#ffb7d5',
  '#9ce5ff',
  '#c8b6ff',
  '#99f2e6',
  '#fff6d6',
  '#ff9ec4',
];

/**
 * Spectacle New Year 2027 Finale:
 * - Dramatic 3D scale-in pop + expanding golden shockwave ring
 * - Rotating dual orbital golden starlight rings behind "2027"
 * - 8 colorful layered 3D firework bursts + rising golden sky lanterns
 * - Happy celebrating Charan waving from a glowing moonlit dais!
 */
export function Finale3D({
  replaySeed,
  skyHex = '#0b0822',
  reducedMotion,
}: Finale3DProps) {
  const { camera } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const titleGroupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shockRef = useRef<THREE.Mesh>(null);
  const lanternsRef = useRef<THREE.Group>(null);
  const introRef = useRef(0);
  const fwTimerRef = useRef(0);

  const fireworks = useMemo(() => {
    const bursts = 8;
    const perBurst = 100;
    const total = bursts * perBurst;
    const positions = new Float32Array(total * 3);
    const velocities = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const centers = [
      [-7.2, 4.8, -9],
      [7.2, 5.0, -10],
      [0.0, 6.6, -11],
      [-4.8, 1.8, -9.5],
      [5.0, 2.0, -9.5],
      [-2.4, 5.6, -10.5],
      [2.6, 5.4, -10.2],
      [0.2, 3.2, -9.0],
    ];

    for (let b = 0; b < bursts; b++) {
      const c = new THREE.Color(FIREWORK_PALETTE[(b + replaySeed) % FIREWORK_PALETTE.length]);
      for (let i = 0; i < perBurst; i++) {
        const idx = b * perBurst + i;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.0 + Math.random() * 4.4;
        positions[idx * 3] = centers[b][0];
        positions[idx * 3 + 1] = centers[b][1];
        positions[idx * 3 + 2] = centers[b][2];
        velocities[idx * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        velocities[idx * 3 + 1] = Math.cos(phi) * speed;
        velocities[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
        colors[idx * 3] = c.r;
        colors[idx * 3 + 1] = c.g;
        colors[idx * 3 + 2] = c.b;
      }
    }
    return { positions, velocities, colors, total, centers, perBurst, bursts };
  }, [replaySeed]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Smooth cinematic camera drift
    camera.position.lerp(
      new THREE.Vector3(Math.sin(t * 0.28) * 0.7, 2.25, 10.6),
      dt * 2
    );
    camera.lookAt(0, 2.5, -4);

    // Dramatic elastic scale-in pop for 2027
    introRef.current = Math.min(1, introRef.current + dt * 0.9);
    const u = introRef.current;
    const elastic =
      u === 1 ? 1 : 1 - Math.pow(2, -10 * u) * Math.cos((u * 10 - 0.75) * ((2 * Math.PI) / 3));
    if (titleGroupRef.current) {
      titleGroupRef.current.scale.setScalar(Math.max(0.01, elastic));
    }

    // Expanding golden shockwave ring
    if (shockRef.current) {
      const s = 0.6 + ((t * 0.75) % 4.5) * 1.4;
      shockRef.current.scale.setScalar(s);
      const mat = shockRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.55 - s * 0.08);
    }

    // Rotating dual orbital starlight halo rings
    if (ring1Ref.current && ring2Ref.current) {
      ring1Ref.current.rotation.z = t * 0.35;
      ring1Ref.current.rotation.x = Math.sin(t * 0.4) * 0.22;
      ring2Ref.current.rotation.z = -t * 0.28;
      ring2Ref.current.rotation.y = t * 0.22;
    }

    // Gently rising sky lanterns
    if (lanternsRef.current) {
      lanternsRef.current.children.forEach((child, i) => {
        child.position.y = ((t * (0.45 + i * 0.07) + i * 1.4) % 9.5) - 0.8;
      });
    }

    // Multi-burst 3D Fireworks
    if (!pointsRef.current || reducedMotion) return;
    fwTimerRef.current += dt;
    if (fwTimerRef.current > 3.2) {
      fwTimerRef.current = 0;
      const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let b = 0; b < fireworks.bursts; b++) {
        for (let i = 0; i < fireworks.perBurst; i++) {
          const idx = b * fireworks.perBurst + i;
          posAttr.setXYZ(
            idx,
            fireworks.centers[b][0],
            fireworks.centers[b][1],
            fireworks.centers[b][2]
          );
        }
      }
      posAttr.needsUpdate = true;
      return;
    }

    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fireworks.total; i++) {
      const x = posAttr.getX(i) + fireworks.velocities[i * 3] * dt * 0.85;
      const y =
        posAttr.getY(i) +
        (fireworks.velocities[i * 3 + 1] - fwTimerRef.current * 0.95) * dt * 0.85;
      const z = posAttr.getZ(i) + fireworks.velocities[i * 3 + 2] * dt * 0.85;
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group key={replaySeed}>
      <SkyDome3D top="#050417" horizon={skyHex === '#0b0822' ? '#2c1f5c' : skyHex} />
      <fog attach="fog" args={['#1a1438', 18, 62]} />

      <ambientLight intensity={0.85} color="#f3e8ff" />
      <pointLight position={[0, 4.8, 4]} intensity={28} distance={30} color="#ffe29a" />

      <Stars radius={60} depth={35} count={2400} factor={3.6} saturation={0.5} fade speed={0.85} />
      <StarDust3D count={400} spread={[70, 26, 40]} color="#fff5d6" size={0.14} y={12} spin={0.012} />
      <Sparkles count={130} scale={[20, 11, 14]} size={3.4} speed={0.5} color="#ffe29a" />
      <WaterPlane3D width={180} height={180} y={-2.6} deep="#0b0820" shine="#58468a" />

      {/* 8-Burst Vibrant 3D Particle Fireworks */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[fireworks.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[fireworks.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.32}
          vertexColors
          transparent
          opacity={0.98}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Expanding Golden Shockwave Ring */}
      <mesh ref={shockRef} position={[0, 4.25, -2.4]}>
        <torusGeometry args={[1.6, 0.055, 12, 64]} />
        <meshBasicMaterial
          color="#ffe29a"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Dual Rotating Orbital Starlight Rings + Elastic Pop 3D "2027" */}
      <group ref={titleGroupRef} position={[0, 4.25, -1.6]}>
        <mesh ref={ring1Ref} position={[0, 0, -0.6]}>
          <torusGeometry args={[3.15, 0.045, 12, 64]} />
          <meshBasicMaterial
            color="#ffe5a3"
            transparent
            opacity={0.58}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh ref={ring2Ref} position={[0, 0, -0.7]}>
          <torusGeometry args={[2.65, 0.035, 12, 64]} />
          <meshBasicMaterial
            color="#ffb7d5"
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <Float speed={1.6} rotationIntensity={0.05} floatIntensity={0.22}>
          <Text
            fontSize={2.6}
            color="#ffe6a0"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.06}
            outlineColor="#6e4214"
          >
            2027
            <meshStandardMaterial
              color="#ffe599"
              emissive="#f5b84d"
              emissiveIntensity={0.95}
              metalness={0.9}
              roughness={0.14}
            />
          </Text>
        </Float>
      </group>

      {/* Gently Rising Glowing Sky Lanterns */}
      <group ref={lanternsRef} position={[0, 0, -3.5]}>
        {[-6.2, -3.8, 3.8, 6.2].map((x, i) => (
          <mesh key={i} position={[x, i * 1.4, -i * 0.4]}>
            <cylinderGeometry args={[0.24, 0.18, 0.56, 12]} />
            <meshBasicMaterial color="#ffd080" toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* Glowing Moonlit Dais + Celebrating Waving Charan! */}
      <mesh position={[-3.3, 0.25, 1.2]}>
        <cylinderGeometry args={[1.18, 1.38, 0.24, 28]} />
        <meshStandardMaterial
          color="#3b2959"
          metalness={0.55}
          roughness={0.32}
          emissive="#7e5ab5"
          emissiveIntensity={0.32}
        />
      </mesh>
      <CharanAvatar3D
        mode="celebrate"
        position={[-3.3, 0.37, 1.2]}
        rotationY={0.42}
        scale={0.96}
      />
    </group>
  );
}
