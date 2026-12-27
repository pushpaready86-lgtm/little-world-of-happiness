import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Charan3D } from './Charan3D';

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
];

/**
 * Blender-grade Phase 7:
 * Bold glowing metallic 3D "2027" with colorful 3D particle fireworks behind the text
 * AND Charan standing happily on a glowing moonlit floating dais waving goodbye!
 */
export function Finale3D({
  replaySeed,
  skyHex = '#0b0822',
  reducedMotion,
}: Finale3DProps) {
  const { camera } = useThree();
  const pointsRef = useRef<THREE.Points>(null);

  const fireworks = useMemo(() => {
    const bursts = 6;
    const perBurst = 95;
    const total = bursts * perBurst;
    const positions = new Float32Array(total * 3);
    const velocities = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const centers = [
      [-6.8, 4.4, -9],
      [6.8, 4.6, -10],
      [0.0, 6.2, -11],
      [-4.6, 1.5, -9.5],
      [4.8, 1.8, -9.5],
      [-2.2, 5.2, -10.5],
    ];

    for (let b = 0; b < bursts; b++) {
      const c = new THREE.Color(FIREWORK_PALETTE[(b + replaySeed) % FIREWORK_PALETTE.length]);
      for (let i = 0; i < perBurst; i++) {
        const idx = b * perBurst + i;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.8 + Math.random() * 4.0;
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

  const timerRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    camera.position.lerp(
      new THREE.Vector3(Math.sin(t * 0.28) * 0.65, 2.25, 10.8),
      dt * 2
    );
    camera.lookAt(0, 2.4, -4);

    if (!pointsRef.current || reducedMotion) return;
    timerRef.current += dt;
    if (timerRef.current > 3.6) {
      timerRef.current = 0;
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
      const x = posAttr.getX(i) + fireworks.velocities[i * 3] * dt * 0.8;
      const y =
        posAttr.getY(i) +
        (fireworks.velocities[i * 3 + 1] - timerRef.current * 0.9) * dt * 0.8;
      const z = posAttr.getZ(i) + fireworks.velocities[i * 3 + 2] * dt * 0.8;
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group key={replaySeed}>
      <color attach="background" args={[skyHex]} />
      <fog attach="fog" args={[skyHex, 18, 58]} />

      <ambientLight intensity={0.82} color="#f3e8ff" />
      <pointLight position={[0, 4.5, 4]} intensity={24} distance={28} color="#ffe29a" />

      <Stars radius={60} depth={35} count={2200} factor={3.6} saturation={0.5} fade speed={0.8} />
      <Sparkles count={100} scale={[18, 10, 14]} size={3.2} speed={0.45} color="#ffe29a" />

      {/* Colorful 3D Particle Fireworks Bursting Behind Text */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[fireworks.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[fireworks.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.28}
          vertexColors
          transparent
          opacity={0.96}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Bold Glowing Metallic 3D "2027" */}
      <Float speed={1.5} rotationIntensity={0.04} floatIntensity={0.2}>
        <Text
          position={[0, 4.25, -1.6]}
          fontSize={2.45}
          color="#ffe6a0"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.055}
          outlineColor="#6e4214"
        >
          2027
          <meshStandardMaterial
            color="#ffe599"
            emissive="#f5b84d"
            emissiveIntensity={0.9}
            metalness={0.88}
            roughness={0.16}
          />
        </Text>
      </Float>

      {/* Glowing Moonlit Dais + Happy Waving Charan! */}
      <mesh position={[-3.3, 0.25, 1.2]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[1.15, 1.35, 0.22, 28]} />
        <meshStandardMaterial
          color="#3b2959"
          metalness={0.5}
          roughness={0.35}
          emissive="#6e4e9e"
          emissiveIntensity={0.25}
        />
      </mesh>
      <Charan3D
        pose="wave"
        position={[-3.3, 1.48, 1.2]}
        scale={0.86}
      />
    </group>
  );
}
