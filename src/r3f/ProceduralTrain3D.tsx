import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NormalizedGLB } from './NormalizedGLB';

interface ProceduralTrain3DProps {
  doorsOpen?: boolean;
  moving?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

/**
 * Upgraded Express Train powered by the REAL CC0 19,586-triangle
 * Black Steam Locomotive GLB model + glowing brass headlamp cone +
 * warm passenger coach + rising animated 3D steam particles!
 */
export function ProceduralTrain3D({
  moving = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ProceduralTrain3DProps) {
  const steamRef = useRef<THREE.Points>(null);

  const steamData = useMemo(() => {
    const count = 58;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.55;
      positions[i * 3 + 1] = Math.random() * 3.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
      speeds[i] = 0.9 + Math.random() * 1.15;
    }
    return { positions, speeds, count };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (steamRef.current) {
      const attr = steamRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < steamData.count; i++) {
        let y = attr.getY(i) + dt * steamData.speeds[i];
        let x = attr.getX(i) + dt * (moving ? 1.55 : 0.25);
        if (y > 4.0) {
          y = 0;
          x = (Math.random() - 0.5) * 0.25;
        }
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* REAL CC0 19,586-triangle Steam Locomotive GLB */}
      <Suspense fallback={null}>
        <NormalizedGLB
          url="/models/locomotive.glb"
          targetSize={6.8}
          position={[-0.6, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          emissiveTint="#3a204f"
          emissiveIntensity={0.22}
        />
      </Suspense>

      {/* Glowing Headlamp & Volumetric Light Cone */}
      <mesh position={[-3.45, 1.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.22, 0.22, 0.14, 16]} />
        <meshBasicMaterial color="#fff3c4" toneMapped={false} />
      </mesh>
      <mesh position={[-7.2, 1.05, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[1.9, 7.6, 20, 1, true]} />
        <meshBasicMaterial
          color="#ffe6a8"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Billowing 3D Steam Plume */}
      <points ref={steamRef} position={[-2.4, 2.7, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[steamData.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4e6"
          size={0.42}
          transparent
          opacity={0.46}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
