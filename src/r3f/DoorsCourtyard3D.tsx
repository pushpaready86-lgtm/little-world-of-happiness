import { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Charan3D } from './Charan3D';
import { NormalizedGLB } from './NormalizedGLB';

interface DoorsCourtyard3DProps {
  doorsOpening: boolean;
  inNameEntry: boolean;
  onDoorsOpened: () => void;
}

/**
 * Real CC0 Blender/PBR GLB Courtyard:
 * - Carved wooden-door.glb inside glowing archway (smoothly opens with light burst!)
 * - Real victorian-lamp.glb brass street lamps flanking the path
 * - Real cherry-tree.glb blossom trees framing the courtyard
 * - Always-visible moving Charan walking straight toward the glowing open doors!
 */
export function DoorsCourtyard3D({
  doorsOpening,
  inNameEntry,
  onDoorsOpened,
}: DoorsCourtyard3DProps) {
  const { camera } = useThree();
  const doorPivotRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const petalsRef = useRef<THREE.Points>(null);
  const progressRef = useRef(0);
  const firedRef = useRef(false);

  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.35, 11.8),
        new THREE.Vector3(0.3, 2.1, 8.2),
        new THREE.Vector3(0, 1.95, 4.8),
        new THREE.Vector3(0, 1.95, 3.9),
      ]),
    []
  );

  const petalPositions = useMemo(() => {
    const count = 100;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 1] = Math.random() * 9;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 14 + 2;
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (petalsRef.current) {
      const attr = petalsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < 100; i++) {
        let y = attr.getY(i) - dt * 0.45;
        let x = attr.getX(i) + Math.sin(t + i) * dt * 0.2;
        if (y < 0.1) y = 9;
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;
    }

    if (inNameEntry) {
      camera.position.lerp(new THREE.Vector3(0.35, 2.05, 5.2), dt * 2.5);
      camera.lookAt(0, 1.85, -1);
      if (doorPivotRef.current) doorPivotRef.current.rotation.y = 1.48;
      return;
    }

    if (doorsOpening) {
      progressRef.current = Math.min(1, progressRef.current + dt * 0.42);
      const eased = 1 - Math.pow(1 - progressRef.current, 3);
      if (doorPivotRef.current) doorPivotRef.current.rotation.y = eased * 1.48;
      if (beamRef.current) {
        const mat = beamRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.1 + eased * 0.4;
        beamRef.current.scale.set(1 + eased * 0.9, 1, 1 + eased * 0.8);
      }

      const camPos = cameraCurve.getPointAt(eased);
      camera.position.copy(camPos);
      camera.lookAt(0, 2.1, -2);

      if (progressRef.current >= 0.96 && !firedRef.current) {
        firedRef.current = true;
        onDoorsOpened();
      }
    } else {
      camera.position.set(
        Math.sin(t * 0.32) * 0.55,
        2.35 + Math.sin(t * 0.45) * 0.1,
        11.8
      );
      camera.lookAt(0, 2.2, 0);
    }
  });

  return (
    <group>
      <color attach="background" args={['#181030']} />
      <fog attach="fog" args={['#241645', 14, 44]} />

      <ambientLight intensity={0.9} color="#e2d0ff" />
      <directionalLight position={[-6, 12, 9]} intensity={1.4} color="#ffd4eb" />
      <pointLight position={[0, 3.4, -0.2]} intensity={32} distance={26} color="#ffe099" />
      <pointLight position={[-4.5, 3.4, 4.6]} intensity={16} distance={16} color="#ffc978" />
      <pointLight position={[4.5, 3.4, 4.6]} intensity={16} distance={16} color="#ffc978" />

      <Stars radius={50} depth={30} count={1800} factor={3.4} saturation={0.45} fade speed={0.5} />
      <Sparkles count={110} scale={[18, 9, 16]} size={3.2} speed={0.35} color="#ffe8a8" />

      <points ref={petalsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[petalPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffc4de" size={0.18} transparent opacity={0.85} depthWrite={false} />
      </points>

      {/* Reflective Courtyard Cobble Floor & Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#2b1e42" roughness={0.46} metalness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 5.2]}>
        <planeGeometry args={[3.6, 14]} />
        <meshStandardMaterial color="#46315e" roughness={0.38} metalness={0.3} />
      </mesh>
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, 0.08, 5.2]}>
          <boxGeometry args={[0.24, 0.16, 14]} />
          <meshStandardMaterial color="#d4a657" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      {/* Grand Carved Stone Archway */}
      {[-2.35, 2.35].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 2.8, 0]}>
            <boxGeometry args={[0.96, 5.6, 1.05]} />
            <meshStandardMaterial color="#4e3d69" roughness={0.55} />
          </mesh>
          <mesh position={[0, 5.25, 0]}>
            <boxGeometry args={[1.18, 0.34, 1.26]} />
            <meshStandardMaterial color="#d4a657" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 5.65, 0]}>
        <boxGeometry args={[6.2, 0.95, 1.22]} />
        <meshStandardMaterial color="#5c4775" roughness={0.52} />
      </mesh>

      {/* Warm Glowing Portal Behind Real Door */}
      <mesh position={[0, 2.65, -1.1]}>
        <planeGeometry args={[4.0, 5.2]} />
        <meshBasicMaterial color="#ffe7a8" toneMapped={false} />
      </mesh>

      <mesh ref={beamRef} position={[0, 2.1, 2.6]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[3.1, 6.8, 24, 1, true]} />
        <meshBasicMaterial
          color="#ffdf94"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* REAL CC0 20k-triangle Carved Wooden Double Door GLB */}
      <group ref={doorPivotRef} position={[-1.8, 0.05, 0.08]}>
        <Suspense fallback={null}>
          <NormalizedGLB
            url="/models/wooden-door.glb"
            targetSize={5.1}
            position={[1.8, 0, 0]}
            emissiveTint="#4a2810"
            emissiveIntensity={0.22}
          />
        </Suspense>
      </group>

      {/* REAL CC0 Victorian Brass Street Lamps */}
      <Suspense fallback={null}>
        <NormalizedGLB
          url="/models/victorian-lamp.glb"
          targetSize={4.8}
          position={[-4.2, 0, 4.6]}
        />
        <NormalizedGLB
          url="/models/victorian-lamp.glb"
          targetSize={4.8}
          position={[4.2, 0, 4.6]}
        />
        {/* REAL CC0 Cherry Blossom Trees */}
        <NormalizedGLB
          url="/models/cherry-tree.glb"
          targetSize={7.8}
          position={[-6.8, 0, 2.0]}
          emissiveTint="#7d3b5d"
          emissiveIntensity={0.16}
        />
        <NormalizedGLB
          url="/models/cherry-tree.glb"
          targetSize={7.6}
          position={[6.8, 0, 2.0]}
          rotation={[0, 1.4, 0]}
          emissiveTint="#7d3b5d"
          emissiveIntensity={0.16}
        />
      </Suspense>

      {/* Moving Charan clearly visible IN FRONT of portal */}
      {inNameEntry ? (
        <Charan3D
          key="charan-name-entry"
          pose="smile"
          position={[-2.15, 1.32, 0.9]}
          scale={0.96}
        />
      ) : doorsOpening ? (
        <Charan3D
          key="charan-walking-in"
          pose="wave"
          walkFrom={[0, 1.32, 4.6]}
          walkTo={[0, 1.48, 0.55]}
          walkSpeed={0.44}
          scale={1.0}
          walking
        />
      ) : (
        <Charan3D
          key="charan-door-greet"
          pose="wave"
          position={[0, 1.32, 4.6]}
          scale={1.06}
        />
      )}
    </group>
  );
}
