import { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Charan3D } from './Charan3D';
import { NormalizedGLB } from './NormalizedGLB';

interface CarToFlightGalaxy3DProps {
  reducedMotion: boolean;
  isLetterMode?: boolean;
  onComplete?: () => void;
}

/**
 * Phase 5 & Phase 6:
 * Real official Three.js ferrari.glb sports car enhanced with extending
 * glowing golden aero-wings & twin plasma jet thrusters — Charan waves
 * proudly above the cockpit as it lifts off into a 2,600-star 3D Galaxy!
 */
export function CarToFlightGalaxy3D({
  reducedMotion,
  isLetterMode = false,
  onComplete,
}: CarToFlightGalaxy3DProps) {
  const { camera } = useThree();
  const craftRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const galaxyRef = useRef<THREE.Points>(null);
  const progressRef = useRef(0);
  const doneRef = useRef(false);

  const galaxyGeo = useMemo(() => {
    const count = 2600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color('#f8cfe1');
    const c2 = new THREE.Color('#9ce5ff');
    const c3 = new THREE.Color('#ffe29a');
    for (let i = 0; i < count; i++) {
      const r = 1.5 + Math.pow(Math.random(), 0.78) * 30;
      const arm = (i % 4) * ((Math.PI * 2) / 4);
      const spin = r * 0.28;
      const angle = arm + spin + (Math.random() - 0.5) * 0.65;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.5 + 5;
      positions[i * 3 + 2] = Math.sin(angle) * r - 18;
      const c = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = clock.getElapsedTime();

    if (galaxyRef.current) {
      galaxyRef.current.rotation.y = elapsed * 0.1;
    }

    if (isLetterMode) {
      camera.position.lerp(new THREE.Vector3(0, 4.4, 12.2), dt * 2);
      camera.lookAt(0, 4.2, -12);
      return;
    }

    const duration = reducedMotion ? 1.2 : 5.6;
    progressRef.current = Math.min(1, progressRef.current + dt / duration);
    const t = progressRef.current;

    const wingMorph = Math.max(0, Math.min(1, (t - 0.24) / 0.36));
    if (leftWingRef.current && rightWingRef.current) {
      leftWingRef.current.scale.x = 0.06 + wingMorph * 1.25;
      rightWingRef.current.scale.x = 0.06 + wingMorph * 1.25;
      leftWingRef.current.position.x = -0.95 - wingMorph * 1.65;
      rightWingRef.current.position.x = 0.95 + wingMorph * 1.65;
    }

    if (craftRef.current) {
      craftRef.current.position.y = 0.2 + Math.pow(t, 1.5) * 6.0;
      craftRef.current.position.z = 2 - t * 14;
      craftRef.current.rotation.x = wingMorph * 0.2;
      craftRef.current.rotation.z = Math.sin(elapsed * 2.1) * 0.05;
    }

    camera.position.set(Math.sin(t * Math.PI) * 3.8, 2.9 + t * 4.4, 11.4 - t * 12.2);
    camera.lookAt(0, 1.5 + Math.pow(t, 1.5) * 5.6, -t * 13);

    if (t >= 1 && !doneRef.current && onComplete) {
      doneRef.current = true;
      onComplete();
    }
  });

  return (
    <group>
      <color attach="background" args={['#09061d']} />
      <fog attach="fog" args={['#140d33', 18, 70]} />

      <ambientLight intensity={0.95} color="#e2d4ff" />
      <directionalLight position={[-5, 10, 8]} intensity={1.5} color="#ffd9eb" />
      <pointLight position={[0, 6, -6]} intensity={28} distance={44} color="#ffe29a" />
      <Stars radius={70} depth={40} count={2200} factor={3.2} fade speed={0.6} />
      <Sparkles count={90} scale={[24, 12, 22]} size={3.0} color="#ffe29a" />

      <points ref={galaxyRef} geometry={galaxyGeo}>
        <pointsMaterial
          size={0.28}
          vertexColors
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {isLetterMode ? (
        <Charan3D pose="heart" position={[-3.2, 3.8, 2.2]} scale={0.95} />
      ) : (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -4]}>
            <planeGeometry args={[5.2, 30]} />
            <meshBasicMaterial color="#ffe29a" transparent opacity={0.16} />
          </mesh>
          {[-2.6, 2.6].map((x) => (
            <mesh key={x} position={[x, 0.02, -4]}>
              <boxGeometry args={[0.14, 0.08, 30]} />
              <meshBasicMaterial color="#9ce5ff" toneMapped={false} />
            </mesh>
          ))}

          {/* REAL official Three.js ferrari.glb transformed into a Flying Galaxy Cruiser! */}
          <group ref={craftRef} position={[0, 0.2, 2]}>
            <Suspense fallback={null}>
              <NormalizedGLB
                url="/models/ferrari.glb"
                targetSize={4.2}
                position={[0, 0, 0]}
                rotation={[0, Math.PI, 0]}
              />
            </Suspense>

            {/* Charan waving clearly above the open sky-cruiser */}
            <Charan3D
              pose="peace"
              position={[0, 1.85, 0.1]}
              scale={0.62}
              showShadow={false}
            />

            {/* Twin Plasma Jet Thrusters */}
            {[-0.52, 0.52].map((x) => (
              <mesh key={x} position={[x, 0.48, 2.35]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.26, 1.4, 14]} />
                <meshBasicMaterial
                  color="#ffcf7a"
                  transparent
                  opacity={0.84}
                  blending={THREE.AdditiveBlending}
                />
              </mesh>
            ))}

            {/* Extending Golden Aero-Wings */}
            <mesh ref={leftWingRef} position={[-0.95, 0.55, 0.1]} scale={[0.06, 1, 1]}>
              <boxGeometry args={[2.8, 0.1, 1.15]} />
              <meshStandardMaterial
                color="#ffe29a"
                emissive="#f5b856"
                emissiveIntensity={0.72}
                metalness={0.82}
                roughness={0.18}
              />
            </mesh>
            <mesh ref={rightWingRef} position={[0.95, 0.55, 0.1]} scale={[0.06, 1, 1]}>
              <boxGeometry args={[2.8, 0.1, 1.15]} />
              <meshStandardMaterial
                color="#ffe29a"
                emissive="#f5b856"
                emissiveIntensity={0.72}
                metalness={0.82}
                roughness={0.18}
              />
            </mesh>
          </group>
        </>
      )}
    </group>
  );
}
