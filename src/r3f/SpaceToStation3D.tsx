import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Charan3D } from './Charan3D';
import { ProceduralTrain3D } from './ProceduralTrain3D';
import { NormalizedGLB } from './NormalizedGLB';

interface SpaceToStation3DProps {
  reducedMotion: boolean;
}

/**
 * Blender-grade Phase 3:
 * Deep 3D starfield flythrough through layered glowing cloud planes down into
 * a detailed lantern-lit Railway Station (ironwork arched canopy, station clock,
 * wooden benches, railroad sleepers/ties). Charan visibly walks along the
 * golden platform toward the arriving Express Train's sliding doors!
 */
export function SpaceToStation3D({ reducedMotion }: SpaceToStation3DProps) {
  const { camera } = useThree();
  const progressRef = useRef(0);
  const trainGroupRef = useRef<THREE.Group>(null);
  const [doorsOpen, setDoorsOpen] = useState(false);

  const flyCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 26, 42),
        new THREE.Vector3(4, 14, 24),
        new THREE.Vector3(-2.4, 5.8, 13.8),
        new THREE.Vector3(-0.6, 3.0, 10.6),
      ]),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const duration = reducedMotion ? 1.0 : 5.4;
    progressRef.current = Math.min(1, progressRef.current + dt / duration);
    const eased = 1 - Math.pow(1 - progressRef.current, 3);

    const pos = flyCurve.getPointAt(eased);
    camera.position.copy(pos);
    camera.lookAt(0, 1.4, 0);

    if (trainGroupRef.current) {
      trainGroupRef.current.position.x = 20 - eased * 20;
    }

    if (progressRef.current > 0.78 && !doorsOpen) {
      setDoorsOpen(true);
    }

    const t = clock.getElapsedTime();
    if (progressRef.current >= 1 && !reducedMotion) {
      camera.position.x = -0.6 + Math.sin(t * 0.4) * 0.42;
      camera.lookAt(0, 1.4, 0);
    }
  });

  const sleeperXs = useMemo(() => {
    const arr: number[] = [];
    for (let x = -18; x <= 18; x += 1.1) arr.push(x);
    return arr;
  }, []);

  return (
    <group>
      <color attach="background" args={['#0d0924']} />
      <fog attach="fog" args={['#1d1542', 18, 68]} />

      <ambientLight intensity={0.76} color="#d9c9ff" />
      <directionalLight position={[-6, 12, 8]} intensity={1.25} color="#ffd4eb" />
      <pointLight position={[0, 4.5, 2.2]} intensity={28} distance={28} color="#ffd98a" />

      <Stars radius={65} depth={45} count={2400} factor={3.6} saturation={0.5} fade speed={0.8} />
      <Sparkles count={130} scale={[26, 12, 22]} size={3.2} speed={0.4} color="#ffe29a" />

      {/* Layered glowing clouds */}
      {[18, 12, 7.5].map((cy, idx) => (
        <mesh key={cy} position={[0, cy, 18 - idx * 5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[52, 28]} />
          <meshBasicMaterial
            color={idx === 0 ? '#6e4e9e' : idx === 1 ? '#b88ec9' : '#f5c2d9'}
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Stone Station Platform */}
      <mesh position={[0, -0.35, 3.2]}>
        <boxGeometry args={[20, 0.7, 5.4]} />
        <meshStandardMaterial color="#3c2b59" roughness={0.48} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.02, 0.56]}>
        <boxGeometry args={[20, 0.08, 0.18]} />
        <meshBasicMaterial color="#ffe29a" toneMapped={false} />
      </mesh>

      {/* Arched Ironwork Station Canopy Roof */}
      {[-7.5, -2.5, 2.5, 7.5].map((ax) => (
        <group key={ax} position={[ax, 0, 3.8]}>
          <mesh position={[0, 2.5, 1.4]}>
            <cylinderGeometry args={[0.1, 0.14, 5.0, 10]} />
            <meshStandardMaterial color="#2b1e3d" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 5.0, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 4.2, 8]} />
            <meshStandardMaterial color="#d4a657" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 5.15, 3.4]}>
        <boxGeometry args={[18, 0.12, 4.4]} />
        <meshStandardMaterial color="#5c427a" metalness={0.5} roughness={0.3} transparent opacity={0.45} />
      </mesh>

      {/* Glowing Vintage Station Clock */}
      <group position={[0, 4.2, 4.4]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 0.18, 24]} />
          <meshStandardMaterial color="#d4a657" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <circleGeometry args={[0.56, 24]} />
          <meshBasicMaterial color="#fff7df" toneMapped={false} />
        </mesh>
      </group>

      {/* Wooden Platform Benches */}
      {[-4.5, 4.5].map((bx) => (
        <group key={bx} position={[bx, 0.25, 4.5]}>
          <mesh>
            <boxGeometry args={[1.9, 0.12, 0.55]} />
            <meshStandardMaterial color="#6b3e2e" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.35, 0.24]}>
            <boxGeometry args={[1.9, 0.55, 0.08]} />
            <meshStandardMaterial color="#5a3224" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Twin Railway Rails + Wooden Sleepers/Ties */}
      {[-0.85, 0.85].map((rz) => (
        <mesh key={rz} position={[0, -0.1, rz - 1.2]}>
          <boxGeometry args={[48, 0.12, 0.14]} />
          <meshStandardMaterial color="#c9a566" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      {sleeperXs.map((sx) => (
        <mesh key={sx} position={[sx, -0.19, -1.2]}>
          <boxGeometry args={[0.26, 0.09, 2.25]} />
          <meshStandardMaterial color="#3c261d" roughness={0.82} />
        </mesh>
      ))}

      {/* Real CC0 Victorian Brass Platform Lamp Posts */}
      <Suspense fallback={null}>
        {[-6.5, -2.2, 2.2, 6.5].map((lx) => (
          <NormalizedGLB
            key={lx}
            url="/models/victorian-lamp.glb"
            targetSize={4.2}
            position={[lx, 0, 4.4]}
            emissiveTint="#ffcf78"
            emissiveIntensity={0.18}
          />
        ))}
      </Suspense>

      {/* Stylized 3D Express Train pulling in */}
      <group ref={trainGroupRef} position={[20, 0, -1.2]}>
        <ProceduralTrain3D moving={!doorsOpen} doorsOpen={doorsOpen} />
      </group>

      {/* Moving Charan walking along the platform toward the train doors */}
      <Charan3D
        pose="wave"
        walkFrom={[-4.2, 1.32, 2.2]}
        walkTo={[2.5, 1.32, 1.85]}
        walkSpeed={0.26}
        scale={1.02}
        walking
      />
    </group>
  );
}
