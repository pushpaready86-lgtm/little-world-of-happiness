import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { CharanAvatar3D } from './CharanAvatar3D';
import { ProceduralTrain3D } from './ProceduralTrain3D';
import { NormalizedGLB } from './NormalizedGLB';

interface SpaceToStation3DProps {
  reducedMotion: boolean;
}

/**
 * Unmistakable Grand 3D Starlight Railway Station:
 * - Full stone & brick Station Building behind the platform with glowing arched windows
 * - Curved ironwork canopy arches + glowing "STARLIGHT STATION" rooftop sign
 * - Vintage brass station clock, wooden benches, stacked luggage trunks, Victorian lamps
 * - Forward-facing locomotive.glb pulling in nose-first + moving Charan walking to board!
 */
export function SpaceToStation3D({ reducedMotion }: SpaceToStation3DProps) {
  const { camera } = useThree();
  const progressRef = useRef(0);
  const trainGroupRef = useRef<THREE.Group>(null);
  const charanStationRef = useRef<THREE.Group>(null);
  const [doorsOpen, setDoorsOpen] = useState(false);

  const flyCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 14, 28),
        new THREE.Vector3(3.2, 8.2, 18.5),
        new THREE.Vector3(-1.4, 4.6, 13.8),
        new THREE.Vector3(-0.4, 3.2, 11.4),
      ]),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const duration = reducedMotion ? 1.0 : 4.2;
    progressRef.current = Math.min(1, progressRef.current + dt / duration);
    const eased = 1 - Math.pow(1 - progressRef.current, 3);

    const pos = flyCurve.getPointAt(eased);
    camera.position.copy(pos);
    camera.lookAt(0, 2.2, 0.5);

    // Train rolls forward nose-first (-X) from right (x=22) into the station (x=0)!
    if (trainGroupRef.current) {
      trainGroupRef.current.position.x = 22 - eased * 22;
    }

    // Smoothly walk Charan across the platform toward the train doors!
    if (charanStationRef.current) {
      charanStationRef.current.position.x = THREE.MathUtils.lerp(-4.2, 1.8, eased);
      charanStationRef.current.rotation.y = THREE.MathUtils.lerp(
        charanStationRef.current.rotation.y,
        progressRef.current > 0.78 ? 0 : Math.PI / 2,
        dt * 6
      );
    }

    if (progressRef.current > 0.78 && !doorsOpen) {
      setDoorsOpen(true);
    }

    const t = clock.getElapsedTime();
    if (progressRef.current >= 1 && !reducedMotion) {
      camera.position.x = -0.4 + Math.sin(t * 0.35) * 0.48;
      camera.lookAt(0, 2.2, 0.5);
    }
  });

  const sleeperXs = useMemo(() => {
    const arr: number[] = [];
    for (let x = -20; x <= 20; x += 1.05) arr.push(x);
    return arr;
  }, []);

  return (
    <group>
      <color attach="background" args={['#0d0924']} />
      <fog attach="fog" args={['#1d1542', 20, 72]} />

      <ambientLight intensity={0.85} color="#dfd0ff" />
      <directionalLight position={[-6, 14, 10]} intensity={1.35} color="#ffd4eb" />
      <pointLight position={[0, 5.2, 3.8]} intensity={32} distance={30} color="#ffd98a" />
      <pointLight position={[-6, 4.0, 4.0]} intensity={14} distance={18} color="#ffc978" />
      <pointLight position={[6, 4.0, 4.0]} intensity={14} distance={18} color="#ffc978" />

      <Stars radius={65} depth={45} count={2400} factor={3.6} saturation={0.5} fade speed={0.8} />
      <Sparkles count={130} scale={[26, 12, 22]} size={3.2} speed={0.4} color="#ffe29a" />

      {/* Layered glowing twilight clouds */}
      {[12, 8.5].map((cy, idx) => (
        <mesh key={cy} position={[0, cy, 14 - idx * 5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[52, 28]} />
          <meshBasicMaterial
            color={idx === 0 ? '#7856ad' : '#f5c2d9'}
            transparent
            opacity={0.12}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Main Grand Railway Station Building behind the platform */}
      <group position={[0, 0, 6.8]}>
        {/* Main hall wall */}
        <mesh position={[0, 2.8, 0]}>
          <boxGeometry args={[18, 5.6, 2.8]} />
          <meshStandardMaterial color="#46315e" roughness={0.62} />
        </mesh>
        {/* Pitched roof & golden ridge cornice */}
        <mesh position={[0, 6.1, 0]}>
          <boxGeometry args={[19.2, 0.95, 3.5]} />
          <meshStandardMaterial color="#2b1b3d" metalness={0.5} roughness={0.38} />
        </mesh>
        <mesh position={[0, 5.62, -1.52]}>
          <boxGeometry args={[18.8, 0.22, 0.2]} />
          <meshStandardMaterial color="#e6bf7a" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Glowing arched waiting-hall windows */}
        {[-6.2, -3.4, 3.4, 6.2].map((wx) => (
          <group key={wx} position={[wx, 2.75, -1.42]}>
            <mesh>
              <planeGeometry args={[1.65, 2.45]} />
              <meshBasicMaterial color="#ffe49e" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[1.88, 2.68, 0.08]} />
              <meshStandardMaterial color="#d4a657" metalness={0.82} roughness={0.25} />
            </mesh>
          </group>
        ))}
        {/* Grand center station entrance doors */}
        <mesh position={[0, 1.9, -1.42]}>
          <planeGeometry args={[2.5, 3.8]} />
          <meshBasicMaterial color="#fff0c4" toneMapped={false} />
        </mesh>
        {/* Illuminated Rooftop Station Sign */}
        <mesh position={[0, 6.95, -1.55]}>
          <boxGeometry args={[7.8, 1.0, 0.24]} />
          <meshStandardMaterial color="#241538" metalness={0.6} roughness={0.3} />
        </mesh>
        <Text
          position={[0, 6.95, -1.7]}
          rotation={[0, Math.PI, 0]}
          fontSize={0.52}
          color="#ffe6a0"
          anchorX="center"
          anchorY="middle"
        >
          STARLIGHT STATION
        </Text>
      </group>

      {/* Station Sign facing camera on front canopy */}
      <mesh position={[0, 5.45, 2.2]}>
        <boxGeometry args={[6.4, 0.78, 0.2]} />
        <meshStandardMaterial color="#231436" metalness={0.65} roughness={0.28} />
      </mesh>
      <Text
        position={[0, 5.45, 2.32]}
        fontSize={0.44}
        color="#ffe6a0"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#5c3614"
      >
        STARLIGHT STATION
      </Text>

      {/* Stone Station Platform */}
      <mesh position={[0, -0.35, 3.2]}>
        <boxGeometry args={[22, 0.7, 6.2]} />
        <meshStandardMaterial color="#3c2b59" roughness={0.48} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.02, 0.2]}>
        <boxGeometry args={[22, 0.08, 0.2]} />
        <meshBasicMaterial color="#ffe29a" toneMapped={false} />
      </mesh>

      {/* Curved Arched Ironwork Canopy Ribs */}
      {[-7.2, -3.6, 0, 3.6, 7.2].map((ax) => (
        <group key={ax} position={[ax, 0, 3.4]}>
          <mesh position={[0, 2.6, 1.8]}>
            <cylinderGeometry args={[0.12, 0.16, 5.2, 10]} />
            <meshStandardMaterial color="#2b1e3d" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 4.9, -0.6]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[2.5, 0.08, 8, 22, Math.PI]} />
            <meshStandardMaterial color="#d4a657" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Glowing Vintage Station Clock */}
      <group position={[0, 4.2, 3.6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 0.18, 24]} />
          <meshStandardMaterial color="#d4a657" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <circleGeometry args={[0.56, 24]} />
          <meshBasicMaterial color="#fff7df" toneMapped={false} />
        </mesh>
      </group>

      {/* Wooden Platform Benches & Vintage Luggage Trunks */}
      {[-4.8, 4.8].map((bx) => (
        <group key={bx} position={[bx, 0.25, 4.2]}>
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
      <mesh position={[3.2, 0.25, 3.8]}>
        <boxGeometry args={[0.75, 0.45, 0.45]} />
        <meshStandardMaterial color="#7c422c" roughness={0.55} />
      </mesh>
      <mesh position={[3.2, 0.58, 3.8]}>
        <boxGeometry args={[0.58, 0.32, 0.36]} />
        <meshStandardMaterial color="#b5834a" roughness={0.5} />
      </mesh>

      {/* Twin Railway Rails + Wooden Sleepers/Ties */}
      {[-0.85, 0.85].map((rz) => (
        <mesh key={rz} position={[0, -0.1, rz - 1.6]}>
          <boxGeometry args={[52, 0.12, 0.14]} />
          <meshStandardMaterial color="#c9a566" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      {sleeperXs.map((sx) => (
        <mesh key={sx} position={[sx, -0.19, -1.6]}>
          <boxGeometry args={[0.26, 0.09, 2.25]} />
          <meshStandardMaterial color="#3c261d" roughness={0.82} />
        </mesh>
      ))}

      {/* Real CC0 Victorian Brass Platform Lamps */}
      <Suspense fallback={null}>
        {[-7.2, -2.6, 2.6, 7.2].map((lx) => (
          <NormalizedGLB
            key={lx}
            url="/models/victorian-lamp.glb"
            targetSize={4.2}
            position={[lx, 0, 3.2]}
            emissiveTint="#ffcf78"
            emissiveIntensity={0.2}
          />
        ))}
      </Suspense>

      {/* Forward-facing Steam Locomotive pulling in along -X */}
      <group ref={trainGroupRef} position={[22, 0, -1.6]}>
        <ProceduralTrain3D moving={!doorsOpen} doorsOpen={doorsOpen} />
      </group>

      {/* Real articulated 3D Charan walking smoothly along the platform toward the train */}
      <group ref={charanStationRef} position={[-4.2, 0.0, 1.8]} rotation={[0, Math.PI / 2, 0]}>
        <CharanAvatar3D mode={doorsOpen ? 'wave' : 'walk'} scale={0.95} />
      </group>
    </group>
  );
}
