import { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Line, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { RevealMechanic, SceneItem } from '../types';
import { Charan3D } from './Charan3D';
import { ProceduralTrain3D } from './ProceduralTrain3D';
import { NormalizedGLB } from './NormalizedGLB';
import {
  Fireflies3D,
  MeadowField3D,
  MistBands3D,
  SkyDome3D,
  WaterPlane3D,
} from './WorldAtmosphere3D';

interface TrackJourney3DProps {
  station: SceneItem;
  isTraveling: boolean;
  reducedMotion: boolean;
  onArrived: () => void;
}

const STATION_PALETTES: Record<
  number,
  { top: string; horizon: string; ground: string; accent: string; track: string; grass?: string; petal?: boolean; isWater?: boolean }
> = {
  1: { top: '#2b1d4e', horizon: '#f2a65a', ground: '#3f5a3a', accent: '#ffe29a', track: '#e6bf7a', grass: '#6f9448' },
  2: { top: '#10264f', horizon: '#6fb0d8', ground: '#1d4a6e', accent: '#9be7ff', track: '#b8e0f5', isWater: true },
  3: { top: '#2a1238', horizon: '#d77fa8', ground: '#3b2740', accent: '#ffc2d9', track: '#f5b8c9', grass: '#c97ba0', petal: true },
  4: { top: '#060d2a', horizon: '#3b5f96', ground: '#13324f', accent: '#ffe5a3', track: '#8fe6db', isWater: true },
  5: { top: '#55528f', horizon: '#ffc1a8', ground: '#5e4c78', accent: '#ffcf9e', track: '#f5cf7b' },
  6: { top: '#04061a', horizon: '#3a2b66', ground: '#2a2f45', accent: '#99f2e6', track: '#c499ff', grass: '#4a5570' },
};

function StationRevealProp3D({ mechanic }: { mechanic?: RevealMechanic }) {
  const bookCoverL = useRef<THREE.Group>(null);
  const bookCoverR = useRef<THREE.Group>(null);
  const orbsRef = useRef<THREE.Group>(null);
  const lanternsRef = useRef<THREE.Group>(null);
  const planesRef = useRef<THREE.Group>(null);

  const ribbonCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-7, 1.0, -2),
        new THREE.Vector3(-2.5, 2.8, 0.5),
        new THREE.Vector3(2.2, 0.9, -1.2),
        new THREE.Vector3(7, 2.6, 0.4),
      ]),
    []
  );

  const constellationPts: Array<[number, number, number]> = useMemo(
    () => [
      [-5.2, 4.2, -3.5],
      [-3.1, 5.4, -4],
      [-0.8, 4.4, -3.2],
      [1.4, 5.8, -4.2],
      [3.6, 4.7, -3.6],
      [5.5, 5.5, -4],
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (bookCoverL.current && bookCoverR.current) {
      bookCoverL.current.rotation.z = -0.32 - Math.sin(t * 1.4) * 0.08;
      bookCoverR.current.rotation.z = 0.32 + Math.sin(t * 1.4) * 0.08;
    }
    if (orbsRef.current) {
      orbsRef.current.rotation.y = t * 0.48;
    }
    if (lanternsRef.current) {
      lanternsRef.current.children.forEach((child, i) => {
        child.position.y = ((t * (0.5 + i * 0.08) + i * 1.2) % 6.8) + 0.4;
      });
    }
    if (planesRef.current) {
      planesRef.current.children.forEach((child, i) => {
        const a = t * 0.65 + (i * Math.PI * 2) / 3;
        child.position.set(Math.cos(a) * 3.8, 2.9 + Math.sin(a * 2) * 0.55, Math.sin(a) * 2.4);
        child.rotation.y = -a;
      });
    }
  });

  switch (mechanic) {
    case 'book':
      return (
        <Float speed={1.6} floatIntensity={0.32}>
          <group position={[2.25, 2.35, 0.35]} rotation={[0.48, -0.32, 0]}>
            {/* Leather spine binding */}
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[0.16, 0.14, 1.98]} />
              <meshStandardMaterial color="#5c2d1f" roughness={0.6} />
            </mesh>
            <group ref={bookCoverL}>
              <mesh position={[-0.74, 0, 0]}>
                <boxGeometry args={[1.42, 0.08, 1.88]} />
                <meshStandardMaterial color="#f5e6c4" emissive="#9c7332" emissiveIntensity={0.18} roughness={0.65} />
              </mesh>
              <mesh position={[-0.74, -0.055, 0]}>
                <boxGeometry args={[1.5, 0.04, 1.96]} />
                <meshStandardMaterial color="#6e3626" metalness={0.3} roughness={0.5} />
              </mesh>
            </group>
            <group ref={bookCoverR}>
              <mesh position={[0.74, 0, 0]}>
                <boxGeometry args={[1.42, 0.08, 1.88]} />
                <meshStandardMaterial color="#f5e6c4" emissive="#9c7332" emissiveIntensity={0.18} roughness={0.65} />
              </mesh>
              <mesh position={[0.74, -0.055, 0]}>
                <boxGeometry args={[1.5, 0.04, 1.96]} />
                <meshStandardMaterial color="#6e3626" metalness={0.3} roughness={0.5} />
              </mesh>
            </group>
            <Sparkles count={45} scale={3.6} size={3.6} speed={0.5} color="#ffe29a" />
          </group>
        </Float>
      );

    case 'orbs':
      return (
        <group ref={orbsRef} position={[0.8, 2.55, 0]}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 2.75, Math.sin(a * 2) * 0.72, Math.sin(a) * 2.2]}
              >
                <sphereGeometry args={[0.28 + (i % 2) * 0.12, 20, 20]} />
                <meshBasicMaterial
                  color={i % 2 === 0 ? '#ffe5a3' : '#9be7ff'}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>
      );

    case 'lanterns':
      return (
        <group>
          <Suspense fallback={null}>
            <NormalizedGLB
              url="/models/cherry-tree.glb"
              targetSize={7.2}
              position={[4.8, 0, -2.4]}
              emissiveTint="#7d3b5d"
              emissiveIntensity={0.18}
            />
            <NormalizedGLB
              url="/models/cherry-tree.glb"
              targetSize={6.8}
              position={[-5.2, 0, -2.6]}
              rotation={[0, 1.5, 0]}
              emissiveTint="#7d3b5d"
              emissiveIntensity={0.18}
            />
          </Suspense>
          <group ref={lanternsRef} position={[0, 0, -1.2]}>
            {[-4.2, -2.4, -0.8, 1.0, 2.8, 4.4].map((x, i) => (
              <Suspense key={i} fallback={null}>
                <NormalizedGLB
                  url="/models/paper-lantern.glb"
                  targetSize={0.95}
                  position={[x, 1 + i, (i % 2) * 1.4 - 0.7]}
                  emissiveTint="#ffb85c"
                  emissiveIntensity={0.65}
                />
              </Suspense>
            ))}
          </group>
        </group>
      );

    case 'ribbon':
      return (
        <group>
          <mesh>
            <tubeGeometry args={[ribbonCurve, 64, 0.14, 12, false]} />
            <meshBasicMaterial color="#ffe5a3" toneMapped={false} />
          </mesh>
          <Sparkles count={70} scale={[14, 3, 4]} position={[0, 1.8, -0.5]} size={3.2} color="#fff2c2" />
        </group>
      );

    case 'planes':
      return (
        <group ref={planesRef}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.32, 1.18, 3]} />
              <meshStandardMaterial
                color="#fff6e6"
                emissive="#f5cf7b"
                emissiveIntensity={0.55}
              />
            </mesh>
          ))}
        </group>
      );

    case 'constellations':
      return (
        <group>
          <Line points={constellationPts} color="#ffe5a3" lineWidth={2.4} transparent opacity={0.92} />
          {constellationPts.map((pt, i) => (
            <mesh key={i} position={pt}>
              <sphereGeometry args={[0.18, 14, 14]} />
              <meshBasicMaterial color="#fff9d6" toneMapped={false} />
            </mesh>
          ))}
          <mesh position={[0, 5.2, -7]} rotation={[0.2, 0, 0]}>
            <planeGeometry args={[26, 3.8]} />
            <meshBasicMaterial
              color="#78f2e0"
              transparent
              opacity={0.24}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 4.4, -7.8]} rotation={[0.15, 0.1, 0]}>
            <planeGeometry args={[24, 2.8]} />
            <meshBasicMaterial
              color="#d49bff"
              transparent
              opacity={0.2}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      );

    default:
      return null;
  }
}

/**
 * Blender-grade Phase 4:
 * - Twin parallel glowing curved tracks with wooden railroad sleepers/ties
 * - Moving Charan visibly riding the open observation deck of the train!
 * - Stepping onto the station platform beside the real 3D reveal prop on arrival!
 */
export function TrackJourney3D({
  station,
  isTraveling,
  reducedMotion,
  onArrived,
}: TrackJourney3DProps) {
  const { camera } = useThree();
  const trainRef = useRef<THREE.Group>(null);
  const travelRef = useRef(0);
  const arrivedFired = useRef(false);

  const palette = STATION_PALETTES[station.id] ?? STATION_PALETTES[1];

  const curve = useMemo(() => {
    switch (station.trackDirection) {
      case 'forward-ascending':
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -2.2, 14),
          new THREE.Vector3(0.8, -0.4, 4),
          new THREE.Vector3(-0.6, 1.8, -5),
          new THREE.Vector3(0, 3.6, -13),
        ]);
      case 'right-to-left-s':
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(14, -0.4, -2),
          new THREE.Vector3(5, 1.0, 2.2),
          new THREE.Vector3(-5, -0.5, -2.2),
          new THREE.Vector3(-14, 0.8, 1),
        ]);
      case 'panoramic-sweep':
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(-14, -0.8, 5),
          new THREE.Vector3(-5, -0.8, -1.2),
          new THREE.Vector3(5, -0.4, -2.0),
          new THREE.Vector3(14, 0.3, 3.2),
        ]);
      case 'upward-spiral':
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(-8, -2.4, 5),
          new THREE.Vector3(6, -0.8, 2),
          new THREE.Vector3(4, 1.8, -5),
          new THREE.Vector3(-6, 3.6, -3),
        ]);
      case 'high-altitude-sweep':
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(-13, 1.5, 2),
          new THREE.Vector3(-4, 2.8, -2.5),
          new THREE.Vector3(4, 2.2, -3.5),
          new THREE.Vector3(13, 3.2, 0.5),
        ]);
      default:
        return new THREE.CatmullRomCurve3([
          new THREE.Vector3(-14, -0.8, 2),
          new THREE.Vector3(-4, 0.2, -1.2),
          new THREE.Vector3(5, 0.6, 1.2),
          new THREE.Vector3(14, -0.3, -1.8),
        ]);
    }
  }, [station.trackDirection]);

  // Precompute wooden sleepers along the curved spline
  const sleepers = useMemo(() => {
    const arr: Array<{ pos: THREE.Vector3; quat: THREE.Quaternion }> = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const pos = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const m = new THREE.Matrix4().lookAt(pos, pos.clone().add(tan), new THREE.Vector3(0, 1, 0));
      arr.push({ pos: pos.clone().add(new THREE.Vector3(0, -0.1, 0)), quat: new THREE.Quaternion().setFromRotationMatrix(m) });
    }
    return arr;
  }, [curve]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (isTraveling) {
      const duration = reducedMotion ? 1.0 : 4.8;
      travelRef.current = Math.min(1, travelRef.current + dt / duration);
      const u = travelRef.current;
      const p = curve.getPointAt(u);
      const ahead = curve.getPointAt(Math.min(1, u + 0.03));

      if (trainRef.current) {
        trainRef.current.position.copy(p);
        trainRef.current.lookAt(ahead);
        trainRef.current.rotateY(Math.PI / 2);
      }

      camera.position.set(p.x * 0.45 + Math.sin(u * Math.PI) * 3.0, p.y + 3.4, p.z + 10.8);
      camera.lookAt(p);

      if (travelRef.current >= 1 && !arrivedFired.current) {
        arrivedFired.current = true;
        onArrived();
      }
    } else {
      travelRef.current = 0;
      arrivedFired.current = false;
      camera.position.lerp(
        new THREE.Vector3(Math.sin(t * 0.32) * 0.55, 2.35, 9.2),
        dt * 2.4
      );
      camera.lookAt(0, 1.85, 0);
    }
  });

  return (
    <group key={`${station.id}-${isTraveling ? 'travel' : 'arrive'}`}>
      <SkyDome3D top={palette.top} horizon={palette.horizon} />
      <fog attach="fog" args={[palette.horizon, 16, 62]} />

      <ambientLight intensity={0.86} color="#f5eaff" />
      <directionalLight position={[-5, 10, 8]} intensity={1.35} color={palette.accent} />
      <pointLight position={[0, 4, 2]} intensity={20} distance={26} color={palette.accent} />

      <Stars radius={60} depth={35} count={1800} factor={3.2} saturation={0.45} fade speed={0.5} />
      <Sparkles count={95} scale={[18, 8, 16]} size={3.0} speed={0.35} color={palette.accent} />
      <MistBands3D color={palette.horizon} seed={station.id + 5} />
      <Fireflies3D
        count={palette.petal ? 65 : 42}
        color={palette.petal ? '#ffc2dc' : palette.accent}
        seed={station.id * 7}
        fallSpeed={palette.petal ? 0.55 : 0}
      />

      {isTraveling ? (
        <>
          {/* Glowing Curved Rail Spine + Wooden Sleepers */}
          <mesh>
            <tubeGeometry args={[curve, 64, 0.14, 8, false]} />
            <meshStandardMaterial color={palette.track} metalness={0.85} roughness={0.22} />
          </mesh>
          {sleepers.map((s, idx) => (
            <mesh key={idx} position={s.pos} quaternion={s.quat}>
              <boxGeometry args={[1.35, 0.08, 0.22]} />
              <meshStandardMaterial color="#3c261d" roughness={0.82} />
            </mesh>
          ))}

          {/* Full 3-Part Real 3D Steam Express (Locomotive + 2 Passenger Coaches!) */}
          <group ref={trainRef}>
            <ProceduralTrain3D moving includeCoaches scale={0.46} />
            {/* Moving Charan clearly visible waving near the observation deck */}
            <Charan3D
              pose="wave"
              position={[1.9, 1.55, 0.65]}
              scale={0.44}
              showShadow={false}
            />
          </group>
        </>
      ) : (
        <>
          {/* Claude's Fresnel Mirror Water (Stations 2 & 4) OR Meadow Ground */}
          {palette.isWater ? (
            <WaterPlane3D
              width={180}
              height={180}
              y={-0.38}
              deep={palette.ground}
              shine={palette.horizon}
            />
          ) : (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]}>
              <planeGeometry args={[160, 160]} />
              <meshStandardMaterial color={palette.ground} roughness={0.88} />
            </mesh>
          )}
          {palette.grass && (
            <MeadowField3D
              count={1100}
              color={palette.grass}
              seed={station.id * 11}
              area={[-15, 15, -12, 9]}
              clearFn={(x, z) => (z > -4.6 && z < 2.8 && Math.abs(x) < 9.5)}
            />
          )}

          {/* Stone Station Platform & Glowing Golden Safety Edge */}
          <mesh position={[0, -0.1, 0.6]} receiveShadow>
            <boxGeometry args={[16, 0.24, 4.2]} />
            <meshStandardMaterial color="#6e5c78" roughness={0.6} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.03, -1.42]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[16, 0.14]} />
            <meshBasicMaterial color="#ffe29a" toneMapped={false} />
          </mesh>

          {/* Twin Metallic Station Rails + Sleepers right behind the platform */}
          {[-2.35, -3.55].map((rz) => (
            <mesh key={rz} position={[0, -0.12, rz]}>
              <boxGeometry args={[52, 0.08, 0.1]} />
              <meshStandardMaterial color="#c9b8d4" metalness={0.85} roughness={0.24} />
            </mesh>
          ))}
          {Array.from({ length: 34 }, (_, idx) => (
            <mesh key={idx} position={[-16.5 + idx * 1.0, -0.18, -2.95]}>
              <boxGeometry args={[0.24, 0.06, 1.65]} />
              <meshStandardMaterial color="#3c261d" roughness={0.82} />
            </mesh>
          ))}

          {/* Real 3D Steam Express Parked at the Station with Open Sliding Boarding Doors! */}
          <ProceduralTrain3D
            position={[-2.4, -0.12, -2.95]}
            moving={false}
            doorsOpen
            includeCoaches
            scale={0.68}
          />

          {/* Victorian Platform Lamps */}
          <Suspense fallback={null}>
            {[-5.6, 5.6].map((lx) => (
              <NormalizedGLB
                key={lx}
                url="/models/victorian-lamp.glb"
                targetSize={3.6}
                position={[lx, 0.02, -0.85]}
                emissiveTint="#ffcf78"
                emissiveIntensity={0.22}
              />
            ))}
          </Suspense>

          <StationRevealProp3D mechanic={station.revealMechanic} />

          {/* Moving Charan walking smoothly onto the platform beside the 3D prop! */}
          <Charan3D
            key={`arrived-${station.id}`}
            pose={station.pose}
            walkFrom={[-4.5, 1.42, 1.55]}
            walkTo={[-1.95, 1.42, 1.45]}
            walkSpeed={0.52}
            scale={1.02}
            walking
          />
        </>
      )}
    </group>
  );
}
