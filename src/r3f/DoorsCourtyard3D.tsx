import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { CharanAvatar3D, type CharanAnimMode } from './CharanAvatar3D';
import { NormalizedGLB } from './NormalizedGLB';

interface DoorsCourtyard3DProps {
  doorsOpening: boolean;
  inNameEntry: boolean;
  onDoorsOpened: () => void;
}

/**
 * Movie-quality Phase 1 & 2 Choreography:
 * 1. Full-body 3D Charan waves warmly before the closed ornate double doors.
 * 2. On click -> Charan turns 180° toward the doors and WALKS with real
 *    articulated leg/knee/arm stride up the steps to the doors.
 * 3. Charan extends BOTH arms forward and PUSHES both hinged double doors open!
 * 4. Golden light pours out as Charan walks through the open threshold and the
 *    camera glides smoothly behind him into the Name Entry scene.
 */
export function DoorsCourtyard3D({
  doorsOpening,
  inNameEntry,
  onDoorsOpened,
}: DoorsCourtyard3DProps) {
  const { camera } = useThree();
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const charanWrapRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const petalsRef = useRef<THREE.Points>(null);

  const progressRef = useRef(0);
  const firedRef = useRef(false);
  const [animMode, setAnimMode] = useState<CharanAnimMode>('wave');

  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.3, 11.4),
        new THREE.Vector3(0.4, 2.15, 8.8),
        new THREE.Vector3(0.15, 2.0, 5.8),
        new THREE.Vector3(0.25, 1.98, 4.9),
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
      camera.position.lerp(new THREE.Vector3(0.3, 1.95, 5.4), dt * 2.5);
      camera.lookAt(0, 1.65, -0.5);
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.48;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.48;
      if (charanWrapRef.current) {
        charanWrapRef.current.position.set(-2.1, 0, 1.15);
        charanWrapRef.current.rotation.y = THREE.MathUtils.lerp(
          charanWrapRef.current.rotation.y,
          0.35,
          dt * 5
        );
      }
      if (animMode !== 'wave') setAnimMode('wave');
      return;
    }

    if (doorsOpening) {
      // Total ~5.2s smooth cinematic choreography
      progressRef.current = Math.min(1, progressRef.current + dt / 5.2);
      const u = progressRef.current;

      // Stage A (0.00 - 0.45): Turn around & real walk up the steps to the closed doors
      if (u < 0.45) {
        const s = u / 0.45;
        if (animMode !== 'walk') setAnimMode('walk');
        if (charanWrapRef.current) {
          // Turn smoothly from facing camera (0) to facing doors (Math.PI)
          const turnT = Math.min(1, s * 3.0);
          charanWrapRef.current.rotation.y = turnT * Math.PI;
          charanWrapRef.current.position.z = THREE.MathUtils.lerp(5.2, 1.15, s);
          charanWrapRef.current.position.y = s > 0.7 ? ((s - 0.7) / 0.3) * 0.22 : 0;
        }
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
      }
      // Stage B (0.45 - 0.72): Extend BOTH arms and PUSH both hinged double doors open!
      else if (u < 0.72) {
        const s = (u - 0.45) / 0.27;
        const eased = 1 - Math.pow(1 - s, 3);
        if (animMode !== 'push-doors') setAnimMode('push-doors');
        if (charanWrapRef.current) {
          charanWrapRef.current.rotation.y = Math.PI;
          charanWrapRef.current.position.z = THREE.MathUtils.lerp(1.15, 0.75, eased);
          charanWrapRef.current.position.y = 0.22;
        }
        // Double doors swing OPEN outward under Charan's hands!
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -eased * 1.48;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = eased * 1.48;
        if (beamRef.current) {
          const mat = beamRef.current.material as THREE.MeshBasicMaterial;
          mat.opacity = 0.08 + eased * 0.42;
          beamRef.current.scale.set(1 + eased * 0.9, 1, 1 + eased * 0.85);
        }
      }
      // Stage C (0.72 - 1.00): Walk through the glowing open threshold!
      else {
        const s = (u - 0.72) / 0.28;
        if (animMode !== 'walk') setAnimMode('walk');
        if (charanWrapRef.current) {
          charanWrapRef.current.rotation.y = Math.PI;
          charanWrapRef.current.position.z = THREE.MathUtils.lerp(0.75, -0.55, s);
          charanWrapRef.current.position.y = 0.22;
        }
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.48;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.48;
      }

      // Smooth CatmullRomCurve3 camera glide behind Charan
      const camPos = cameraCurve.getPointAt(u);
      camera.position.copy(camPos);
      camera.lookAt(0, 1.85, Math.min(1.5, 4.0 - u * 4.5));

      if (u >= 0.98 && !firedRef.current) {
        firedRef.current = true;
        onDoorsOpened();
      }
    } else {
      progressRef.current = 0;
      firedRef.current = false;
      if (charanWrapRef.current) {
        charanWrapRef.current.position.set(0, 0, 5.2);
        charanWrapRef.current.rotation.y = 0;
      }
      camera.position.set(
        Math.sin(t * 0.3) * 0.5,
        2.3 + Math.sin(t * 0.45) * 0.08,
        11.4
      );
      camera.lookAt(0, 2.0, 0);
    }
  });

  return (
    <group>
      <color attach="background" args={['#181030']} />
      <fog attach="fog" args={['#241645', 14, 44]} />

      <ambientLight intensity={0.95} color="#e6d6ff" />
      <directionalLight position={[-6, 12, 9]} intensity={1.45} color="#ffd4eb" />
      <pointLight position={[0, 3.4, -0.4]} intensity={36} distance={26} color="#ffe099" />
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

      {/* Reflective Courtyard Cobble Floor & Gold-Bordered Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial color="#2b1e42" roughness={0.44} metalness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 5.2]}>
        <planeGeometry args={[3.6, 14]} />
        <meshStandardMaterial color="#46315e" roughness={0.36} metalness={0.32} />
      </mesh>
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} position={[x, 0.08, 5.2]}>
          <boxGeometry args={[0.24, 0.16, 14]} />
          <meshStandardMaterial color="#d4a657" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* Grand Carved Stone Steps */}
      <mesh position={[0, 0.11, 1.15]}>
        <boxGeometry args={[5.8, 0.22, 2.2]} />
        <meshStandardMaterial color="#4b3a63" roughness={0.55} />
      </mesh>

      {/* Ornate Stone Archway */}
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
      <mesh position={[0, 5.75, 0.64]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color="#ffe099"
          metalness={0.9}
          roughness={0.18}
          emissive="#a67222"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Warm Glowing Portal Behind Doors */}
      <mesh position={[0, 2.65, -1.25]}>
        <planeGeometry args={[4.2, 5.2]} />
        <meshBasicMaterial color="#ffe7a8" toneMapped={false} />
      </mesh>

      {/* Golden Volumetric Light Cone */}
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

      {/* TRUE DOUBLE HINGED ORNATE DOORS — split cleanly down the middle for Charan's hands! */}
      <group ref={leftDoorRef} position={[-1.88, 0.22, 0.04]}>
        <mesh position={[0.92, 2.45, 0]}>
          <boxGeometry args={[1.84, 4.9, 0.22]} />
          <meshStandardMaterial color="#542849" roughness={0.38} metalness={0.36} />
        </mesh>
        <mesh position={[0.92, 3.4, 0.13]}>
          <boxGeometry args={[1.28, 1.65, 0.05]} />
          <meshStandardMaterial color="#d4a657" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0.92, 1.4, 0.13]}>
          <boxGeometry args={[1.28, 1.55, 0.05]} />
          <meshStandardMaterial color="#d4a657" metalness={0.86} roughness={0.22} />
        </mesh>
        {/* Brass Handle Ring aligned at Charan's hand height */}
        <mesh position={[1.6, 1.62, 0.2]}>
          <torusGeometry args={[0.14, 0.036, 12, 24]} />
          <meshStandardMaterial color="#ffe099" metalness={0.92} roughness={0.14} />
        </mesh>
      </group>

      <group ref={rightDoorRef} position={[1.88, 0.22, 0.04]}>
        <mesh position={[-0.92, 2.45, 0]}>
          <boxGeometry args={[1.84, 4.9, 0.22]} />
          <meshStandardMaterial color="#542849" roughness={0.38} metalness={0.36} />
        </mesh>
        <mesh position={[-0.92, 3.4, 0.13]}>
          <boxGeometry args={[1.28, 1.65, 0.05]} />
          <meshStandardMaterial color="#d4a657" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[-0.92, 1.4, 0.13]}>
          <boxGeometry args={[1.28, 1.55, 0.05]} />
          <meshStandardMaterial color="#d4a657" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[-1.6, 1.62, 0.2]}>
          <torusGeometry args={[0.14, 0.036, 12, 24]} />
          <meshStandardMaterial color="#ffe099" metalness={0.92} roughness={0.14} />
        </mesh>
      </group>

      {/* REAL CC0 Victorian Lamps & Cherry Blossom Trees */}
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

      {/* REAL ARTICULATED FULL-BODY 3D WALKING CHARAN */}
      <group ref={charanWrapRef} position={[0, 0, 5.2]}>
        <CharanAvatar3D mode={animMode} scale={1.08} />
      </group>
    </group>
  );
}
