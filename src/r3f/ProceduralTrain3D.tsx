import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NormalizedGLB } from './NormalizedGLB';

interface ProceduralTrain3DProps {
  doorsOpen?: boolean;
  moving?: boolean;
  includeCoaches?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

let cachedSteamTex: THREE.CanvasTexture | null = null;
function getSteamTexture(): THREE.CanvasTexture {
  if (cachedSteamTex) return cachedSteamTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,248,236,0.92)');
  g.addColorStop(0.45, 'rgba(245,235,220,0.48)');
  g.addColorStop(1, 'rgba(245,235,220,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  cachedSteamTex = new THREE.CanvasTexture(c);
  return cachedSteamTex;
}

interface CoachProps {
  positionX: number;
  bodyColor: string;
  roofColor: string;
  hasDoors?: boolean;
  doorsOpen?: boolean;
  moving?: boolean;
  isObservationTail?: boolean;
}

/**
 * Vintage Starlight Express Passenger Coach built with brass trim, curved roof,
 * glowing arched interior windows, rotating wheels, and optional sliding doors.
 */
function PassengerCoach3D({
  positionX,
  bodyColor,
  roofColor,
  hasDoors = false,
  doorsOpen = false,
  moving = false,
  isObservationTail = false,
}: CoachProps) {
  const doorLeftRef = useRef<THREE.Mesh>(null);
  const doorRightRef = useRef<THREE.Mesh>(null);
  const wheelsRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetOffset = doorsOpen ? 0.44 : 0;
    if (doorLeftRef.current) {
      doorLeftRef.current.position.x = THREE.MathUtils.lerp(
        doorLeftRef.current.position.x,
        -0.27 - targetOffset,
        dt * 4.5
      );
    }
    if (doorRightRef.current) {
      doorRightRef.current.position.x = THREE.MathUtils.lerp(
        doorRightRef.current.position.x,
        0.27 + targetOffset,
        dt * 4.5
      );
    }
    if (wheelsRef.current && moving) {
      wheelsRef.current.children.forEach((wheel) => {
        wheel.rotation.z += dt * 7.5;
      });
    }
  });

  const windowXs = hasDoors ? [-1.52, 1.52] : [-1.55, -0.52, 0.52, 1.55];

  return (
    <group position={[positionX, 0, 0]}>
      {/* Underframe steel chassis */}
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[4.45, 0.22, 1.88]} />
        <meshStandardMaterial color="#1f1b2b" metalness={0.78} roughness={0.38} />
      </mesh>

      {/* Main coach body */}
      <mesh position={[0, 1.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.25, 1.82, 1.78]} />
        <meshStandardMaterial color={bodyColor} roughness={0.42} metalness={0.28} />
      </mesh>

      {/* Brass waist & lower trim stripes (both sides) */}
      {[-0.9, 0.9].map((sideZ) => (
        <group key={sideZ}>
          <mesh position={[0, 1.05, sideZ]}>
            <boxGeometry args={[4.28, 0.08, 0.04]} />
            <meshStandardMaterial color="#e0b86c" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 2.38, sideZ]}>
            <boxGeometry args={[4.28, 0.07, 0.04]} />
            <meshStandardMaterial color="#e0b86c" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Curved vaulted roof */}
      <mesh position={[0, 2.52, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.92, 0.92, 4.42, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={roofColor} roughness={0.45} metalness={0.45} />
      </mesh>
      {/* Roof clerestory ridge vents */}
      {[-1.2, 0, 1.2].map((vx) => (
        <mesh key={vx} position={[vx, 2.96, 0]}>
          <boxGeometry args={[0.42, 0.16, 0.56]} />
          <meshStandardMaterial color="#2a2236" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}

      {/* Warm glowing arched windows on both sides */}
      {[-0.9, 0.9].map((sideZ) =>
        windowXs.map((wx) => (
          <group key={`${sideZ}-${wx}`} position={[wx, 1.66, sideZ]}>
            {/* Brass frame */}
            <mesh>
              <boxGeometry args={[0.76, 0.72, 0.05]} />
              <meshStandardMaterial color="#d9b266" metalness={0.82} roughness={0.24} />
            </mesh>
            {/* Glowing warm interior glass */}
            <mesh position={[0, 0, sideZ > 0 ? 0.028 : -0.028]}>
              <planeGeometry args={[0.62, 0.58]} />
              <meshBasicMaterial color="#ffe4a3" toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))
      )}

      {/* Animated Sliding Boarding Doors on front side (+Z) of Coach 1 */}
      {hasDoors && (
        <group position={[0, 1.44, 0.91]}>
          {/* Glowing warm interior vestibule behind doors */}
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[1.12, 1.62]} />
            <meshBasicMaterial color="#ffda8f" toneMapped={false} />
          </mesh>
          {/* Brass doorframe */}
          <mesh position={[0, 0.84, 0.02]}>
            <boxGeometry args={[1.24, 0.08, 0.08]} />
            <meshStandardMaterial color="#e0b86c" metalness={0.88} roughness={0.2} />
          </mesh>
          {/* Left sliding door */}
          <mesh ref={doorLeftRef} position={[-0.27, 0, 0.04]}>
            <boxGeometry args={[0.52, 1.56, 0.05]} />
            <meshStandardMaterial color="#d4b070" metalness={0.55} roughness={0.32} />
          </mesh>
          {/* Right sliding door */}
          <mesh ref={doorRightRef} position={[0.27, 0, 0.04]}>
            <boxGeometry args={[0.52, 1.56, 0.05]} />
            <meshStandardMaterial color="#d4b070" metalness={0.55} roughness={0.32} />
          </mesh>
          {/* Boarding step */}
          <mesh position={[0, -0.86, 0.14]}>
            <boxGeometry args={[1.26, 0.09, 0.24]} />
            <meshStandardMaterial color="#e0b86c" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Observation Tail Balcony & Glowing Ruby/Gold Lantern */}
      {isObservationTail && (
        <group position={[2.22, 1.12, 0]}>
          {/* Brass railing */}
          <mesh position={[0.16, 0.15, 0]}>
            <boxGeometry args={[0.06, 0.56, 1.72]} />
            <meshStandardMaterial color="#e0b86c" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0.18, 0.48, 0]}>
            <sphereGeometry args={[0.14, 14, 12]} />
            <meshBasicMaterial color="#ffcf82" toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Rotating Steel Wheels (2 bogies × 2 axles) */}
      <group ref={wheelsRef}>
        {[-1.55, -0.95, 0.95, 1.55].map((wx) =>
          [-0.82, 0.82].map((wz) => (
            <group key={`${wx}-${wz}`} position={[wx, 0.34, wz]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.32, 0.32, 0.12, 16]} />
                <meshStandardMaterial color="#2b2535" metalness={0.85} roughness={0.28} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
                <meshStandardMaterial color="#d9b266" metalness={0.82} roughness={0.25} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* Brass Coupler linking to car in front (-X) */}
      <mesh position={[-2.38, 0.58, 0]}>
        <boxGeometry args={[0.56, 0.14, 0.24]} />
        <meshStandardMaterial color="#c99f57" metalness={0.88} roughness={0.24} />
      </mesh>
    </group>
  );
}

/**
 * Detailed Procedural Steam Locomotive oriented forward along local -X.
 * Used seamlessly while locomotive.glb loads or if offline/blocked.
 */
function ProceduralSteamLocomotive3D({ moving = true }: { moving?: boolean }) {
  const rodsRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!moving) return;
    const t = clock.getElapsedTime();
    if (wheelsRef.current) {
      wheelsRef.current.children.forEach((w) => {
        w.rotation.z += dt * 7.5;
      });
    }
    if (rodsRef.current) {
      rodsRef.current.position.x = Math.cos(t * 7.5) * 0.12;
      rodsRef.current.position.y = Math.sin(t * 7.5) * 0.08;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Heavy Steel Chassis Frame */}
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[6.4, 0.34, 1.88]} />
        <meshStandardMaterial color="#1f1a29" metalness={0.82} roughness={0.34} />
      </mesh>
      {/* Side Running Boards */}
      {[-0.96, 0.96].map((sz) => (
        <mesh key={sz} position={[-0.6, 0.88, sz]}>
          <boxGeometry args={[4.4, 0.08, 0.24]} />
          <meshStandardMaterial color="#c99f57" metalness={0.86} roughness={0.24} />
        </mesh>
      ))}

      {/* Cylindrical Iron Boiler */}
      <mesh position={[-0.85, 1.56, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.78, 0.78, 3.9, 24]} />
        <meshStandardMaterial color="#272133" metalness={0.78} roughness={0.3} />
      </mesh>
      {/* Brass Boiler Straps */}
      {[-2.2, -1.2, -0.2, 0.8].map((bx) => (
        <mesh key={bx} position={[bx, 1.56, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.8, 0.8, 0.07, 24]} />
          <meshStandardMaterial color="#e0b86c" metalness={0.9} roughness={0.2} />
        </mesh>
      ))}
      {/* Front Smokebox Door */}
      <mesh position={[-2.86, 1.56, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.62, 0.74, 0.22, 22]} />
        <meshStandardMaterial color="#1b1624" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* Slanted Cowcatcher Pilot */}
      <mesh position={[-3.32, 0.42, 0]} rotation={[0, 0, 0.55]}>
        <boxGeometry args={[0.92, 0.58, 1.72]} />
        <meshStandardMaterial color="#73243b" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Tall Smokestack Chimney with Brass Lip */}
      <mesh position={[-2.25, 2.58, 0]}>
        <cylinderGeometry args={[0.24, 0.32, 1.05, 18]} />
        <meshStandardMaterial color="#1e1828" metalness={0.82} roughness={0.3} />
      </mesh>
      <mesh position={[-2.25, 3.1, 0]}>
        <cylinderGeometry args={[0.32, 0.25, 0.14, 18]} />
        <meshStandardMaterial color="#e0b86c" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Brass Steam Dome & Bell */}
      <mesh position={[-0.75, 2.38, 0]}>
        <sphereGeometry args={[0.36, 18, 14]} />
        <meshStandardMaterial color="#e0b86c" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-1.48, 2.36, 0]}>
        <sphereGeometry args={[0.18, 14, 12]} />
        <meshStandardMaterial color="#f0c878" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Royal Burgundy Engineer Cab */}
      <mesh position={[1.95, 1.88, 0]}>
        <boxGeometry args={[2.15, 2.32, 2.02]} />
        <meshStandardMaterial color="#73243b" roughness={0.4} metalness={0.28} />
      </mesh>
      {/* Cab Roof with Overhang */}
      <mesh position={[1.98, 3.08, 0]}>
        <boxGeometry args={[2.46, 0.16, 2.28]} />
        <meshStandardMaterial color="#1e1828" metalness={0.68} roughness={0.36} />
      </mesh>
      {/* Glowing Warm Cab Windows */}
      {[-1.02, 1.02].map((sz) => (
        <mesh key={sz} position={[1.95, 2.22, sz]}>
          <planeGeometry args={[1.05, 0.88]} />
          <meshBasicMaterial color="#ffe4a3" toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0.86, 2.22, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.25, 0.72]} />
        <meshBasicMaterial color="#ffd580" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Driving Wheels + Smaller Lead Wheels */}
      <group ref={wheelsRef}>
        {[-1.25, -0.1, 1.05].map((wx) =>
          [-0.92, 0.92].map((wz) => (
            <group key={`${wx}-${wz}`} position={[wx, 0.46, wz]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.46, 0.46, 0.14, 20]} />
                <meshStandardMaterial color="#73243b" metalness={0.75} roughness={0.32} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.24, 0.24, 0.16, 12]} />
                <meshStandardMaterial color="#e0b86c" metalness={0.88} roughness={0.2} />
              </mesh>
            </group>
          ))
        )}
        {[-2.35, 2.25].map((wx) =>
          [-0.9, 0.9].map((wz) => (
            <mesh key={`lead-${wx}-${wz}`} position={[wx, 0.3, wz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 0.12, 16]} />
              <meshStandardMaterial color="#2b2535" metalness={0.86} roughness={0.28} />
            </mesh>
          ))
        )}
      </group>

      {/* Side Brass Connecting Rods */}
      <group ref={rodsRef}>
        {[-1.02, 1.02].map((wz) => (
          <mesh key={wz} position={[-0.1, 0.42, wz]}>
            <boxGeometry args={[2.55, 0.08, 0.06]} />
            <meshStandardMaterial color="#e6c078" metalness={0.92} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Rear Brass Coupler linking to Coach 1 */}
      <mesh position={[3.15, 0.58, 0]}>
        <boxGeometry args={[0.56, 0.14, 0.24]} />
        <meshStandardMaterial color="#c99f57" metalness={0.88} roughness={0.24} />
      </mesh>
    </group>
  );
}

/**
 * Grand Starlight Steam Express:
 * - Real CC0 Steam Locomotive GLB oriented strictly forward along local -X
 * - High-detail procedural Steam Locomotive fallback so the engine is NEVER missing
 * - Two detailed vintage passenger coaches hitched behind along +X
 *   (Coach 1 features animated sliding golden boarding doors!)
 * - Soft radial-textured billowing 3D steam plumes & volumetric headlamp cone
 */
export function ProceduralTrain3D({
  doorsOpen = false,
  moving = true,
  includeCoaches = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ProceduralTrain3DProps) {
  const trainBodyRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Points>(null);
  const steamTex = useMemo(() => getSteamTexture(), []);

  const steamData = useMemo(() => {
    const count = 58;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = Math.random() * 2.2;
      positions[i * 3 + 1] = Math.random() * 3.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.65;
      speeds[i] = 0.85 + Math.random() * 1.15;
    }
    return { positions, speeds, count };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Subtle heavy steam-chug vibration when moving
    if (trainBodyRef.current) {
      trainBodyRef.current.position.y = moving ? Math.sin(t * 14) * 0.018 : 0;
    }

    if (steamRef.current) {
      const attr = steamRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < steamData.count; i++) {
        let y = attr.getY(i) + dt * steamData.speeds[i];
        let x = attr.getX(i) + dt * (moving ? 2.5 : 0.42);
        let z = attr.getZ(i) + Math.sin(t * 1.4 + i) * dt * 0.14;
        if (y > 4.4 || x > 6.6) {
          y = 0;
          x = (Math.random() - 0.5) * 0.24;
          z = (Math.random() - 0.5) * 0.2;
        }
        attr.setXYZ(i, x, y, z);
      }
      attr.needsUpdate = true;
    }
  });

  const locoFallback = <ProceduralSteamLocomotive3D moving={moving} />;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group ref={trainBodyRef}>
        {/* Real CC0 Steam Locomotive leading nose-first along -X, with sculpted fallback */}
        <Suspense fallback={locoFallback}>
          <NormalizedGLB
            url="/models/locomotive.glb"
            targetSize={6.8}
            position={[-0.4, 0, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            emissiveTint="#3a204f"
            emissiveIntensity={0.22}
            fallback={locoFallback}
          />
        </Suspense>

        {/* Glowing Headlamp & Volumetric Light Cone pointing forward (-X) */}
        <mesh position={[-3.45, 1.38, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.24, 0.14, 16]} />
          <meshBasicMaterial color="#fff3c4" toneMapped={false} />
        </mesh>
        <mesh position={[-7.2, 1.05, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[2.0, 7.6, 20, 1, true]} />
          <meshBasicMaterial
            color="#ffe6a8"
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Two Vintage Express Passenger Coaches hitched behind along +X */}
        {includeCoaches && (
          <>
            <PassengerCoach3D
              positionX={5.25}
              bodyColor="#244f66"
              roofColor="#1e2436"
              hasDoors
              doorsOpen={doorsOpen}
              moving={moving}
            />
            <PassengerCoach3D
              positionX={10.1}
              bodyColor="#73243b"
              roofColor="#26192b"
              moving={moving}
              isObservationTail
            />
          </>
        )}
      </group>

      {/* Soft billowing 3D Steam Plume trailing backward (+X) */}
      <points ref={steamRef} position={[-2.1, 2.75, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[steamData.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={steamTex}
          color="#fff4e6"
          size={1.05}
          transparent
          opacity={0.46}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
