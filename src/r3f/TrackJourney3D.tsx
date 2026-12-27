import { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Line, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { RevealMechanic, SceneItem } from '../types';
import { Charan3D } from './Charan3D';
import { ProceduralTrain3D } from './ProceduralTrain3D';
import { NormalizedGLB } from './NormalizedGLB';

interface TrackJourney3DProps {
  station: SceneItem;
  isTraveling: boolean;
  reducedMotion: boolean;
  onArrived: () => void;
}

const STATION_PALETTES: Record<number, { bg: string; fog: string; accent: string; track: string }> = {
  1: { bg: '#26183d', fog: '#382252', accent: '#ffe29a', track: '#e6bf7a' },
  2: { bg: '#102642', fog: '#1a385c', accent: '#9be7ff', track: '#b8e0f5' },
  3: { bg: '#2c142e', fog: '#401e3d', accent: '#ffc2d9', track: '#f5b8c9' },
  4: { bg: '#0c1f36', fog: '#132e4c', accent: '#ffe5a3', track: '#8fe6db' },
  5: { bg: '#301e4a', fog: '#4d2c66', accent: '#ffcf9e', track: '#f5cf7b' },
  6: { bg: '#0f1030', fog: '#1b1d4a', accent: '#99f2e6', track: '#c499ff' },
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
      bookCoverL.current.rotation.z = 0.35 + Math.sin(t * 1.4) * 0.14;
      bookCoverR.current.rotation.z = -0.35 - Math.sin(t * 1.4) * 0.14;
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
        <Float speed={1.8} floatIntensity={0.45}>
          <group position={[1.45, 2.45, 0.2]} rotation={[0.35, -0.3, 0]}>
            <group ref={bookCoverL}>
              <mesh position={[-0.78, 0, 0]}>
                <boxGeometry args={[1.55, 0.1, 1.95]} />
                <meshStandardMaterial color="#fff5d9" emissive="#d4a657" emissiveIntensity={0.5} metalness={0.25} />
              </mesh>
            </group>
            <group ref={bookCoverR}>
              <mesh position={[0.78, 0, 0]}>
                <boxGeometry args={[1.55, 0.1, 1.95]} />
                <meshStandardMaterial color="#fff5d9" emissive="#d4a657" emissiveIntensity={0.5} metalness={0.25} />
              </mesh>
            </group>
            <Sparkles count={55} scale={3.8} size={4.2} speed={0.55} color="#ffe29a" />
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
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.fog, 14, 54]} />

      <ambientLight intensity={0.82} color="#ece4ff" />
      <directionalLight position={[-5, 10, 8]} intensity={1.2} color={palette.accent} />
      <pointLight position={[0, 4, 2]} intensity={20} distance={26} color={palette.accent} />

      <Stars radius={55} depth={35} count={1800} factor={3.2} saturation={0.45} fade speed={0.5} />
      <Sparkles count={95} scale={[18, 8, 16]} size={3.0} speed={0.35} color={palette.accent} />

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

      {isTraveling ? (
        <group ref={trainRef}>
          <ProceduralTrain3D moving scale={0.54} />
          {/* Moving Charan clearly visible waving above the train observation deck! */}
          <Charan3D
            pose="wave"
            position={[1.95, 1.65, 0.5]}
            scale={0.48}
            showShadow={false}
          />
        </group>
      ) : (
        <>
          {/* Shimmering reflective station ground / lake */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
            <circleGeometry args={[12.5, 40]} />
            <meshStandardMaterial
              color={station.id === 4 ? '#153a5c' : '#2b1e44'}
              roughness={station.id === 4 ? 0.14 : 0.52}
              metalness={station.id === 4 ? 0.8 : 0.24}
            />
          </mesh>

          <StationRevealProp3D mechanic={station.revealMechanic} />

          {/* Moving Charan walking smoothly onto the platform beside the 3D prop! */}
          <Charan3D
            key={`arrived-${station.id}`}
            pose={station.pose}
            walkFrom={[-4.5, 1.38, 1.6]}
            walkTo={[-1.95, 1.38, 1.5]}
            walkSpeed={0.52}
            scale={1.02}
            walking
          />
        </>
      )}
    </group>
  );
}
