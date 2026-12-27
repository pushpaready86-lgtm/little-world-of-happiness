import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { assetUrl } from '../utils/assetUrl';

export type CharanAnimMode = 'idle' | 'walk' | 'push-doors' | 'wave' | 'celebrate';

interface CharanAvatar3DProps {
  mode?: CharanAnimMode;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  showShadow?: boolean;
}

const SKIN_HEX = '#a86c4c';
const SHIRT_HEX = '#6f2e43'; // Charan's signature maroon/burgundy shirt
const SHIRT_DARK_HEX = '#572234';
const PANTS_HEX = '#f4efe9'; // Clean off-white trousers
const SHOE_HEX = '#ffffff';
const HAIR_HEX = '#1b1416';
const BRACELET_HEX = '#3a2218';

let cachedFaceTex: THREE.Texture | null = null;

/**
 * Real articulated full-body 3D Charan character rig:
 * - Sculpted 3D head with feathered real Charan face texture + layered 3D wavy dark hair
 * - Maroon button-up shirt with collar, buttons, pocket, and rolled sleeves
 * - Dark brown wrist bracelet on right wrist
 * - Crisp off-white trousers & white sneakers
 * - True bipedal skeletal animation: hips, spine, shoulders, elbows, thighs, knees, ankles!
 */
export function CharanAvatar3D({
  mode = 'idle',
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  showShadow = true,
}: CharanAvatar3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const hipsRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const lShoulder = useRef<THREE.Group>(null);
  const lElbow = useRef<THREE.Group>(null);
  const rShoulder = useRef<THREE.Group>(null);
  const rElbow = useRef<THREE.Group>(null);

  const lHip = useRef<THREE.Group>(null);
  const lKnee = useRef<THREE.Group>(null);
  const rHip = useRef<THREE.Group>(null);
  const rKnee = useRef<THREE.Group>(null);

  const shadowRef = useRef<THREE.Mesh>(null);
  const [faceTex, setFaceTex] = useState<THREE.Texture | null>(cachedFaceTex);

  useEffect(() => {
    if (cachedFaceTex) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      assetUrl('assets/avatar/charan-face.png'),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        cachedFaceTex = tex;
        if (active) setFaceTex(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = Math.min(1, dt * 10);
    const t = clock.getElapsedTime();

    const lerpRot = (
      ref: React.RefObject<THREE.Group | null>,
      x: number,
      y: number,
      z: number
    ) => {
      if (!ref.current) return;
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, x, k);
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, y, k);
      ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, z, k);
    };

    if (mode === 'walk') {
      const p = t * 6.4;
      const swing = Math.sin(p);
      const bob = Math.abs(Math.cos(p)) * 0.095;

      if (hipsRef.current) {
        hipsRef.current.position.y = THREE.MathUtils.lerp(
          hipsRef.current.position.y,
          1.0 + bob,
          k
        );
        hipsRef.current.rotation.y = THREE.MathUtils.lerp(
          hipsRef.current.rotation.y,
          swing * 0.14,
          k
        );
      }

      // Forward torso lean + counter twist
      lerpRot(torsoRef, 0.08, -swing * 0.1, 0);
      lerpRot(headRef, -0.04, swing * 0.06, 0);

      // True bipedal leg stride with knee bend on swing leg
      lerpRot(lHip, swing * 0.56, 0, 0);
      lerpRot(lKnee, Math.max(0, -swing) * 0.72 + 0.06, 0, 0);
      lerpRot(rHip, -swing * 0.56, 0, 0);
      lerpRot(rKnee, Math.max(0, swing) * 0.72 + 0.06, 0, 0);

      // Opposite natural arm swing with bent elbows
      lerpRot(lShoulder, -swing * 0.48, 0, 0.08);
      lerpRot(lElbow, -0.32 - Math.max(0, swing) * 0.25, 0, 0);
      lerpRot(rShoulder, swing * 0.48, 0, -0.08);
      lerpRot(rElbow, -0.32 - Math.max(0, -swing) * 0.25, 0, 0);

      if (shadowRef.current) {
        const s = 1.0 - bob * 1.4;
        shadowRef.current.scale.set(s, s, 1);
      }
    } else if (mode === 'push-doors') {
      const push = Math.sin(t * 4.5) * 0.06;
      if (hipsRef.current) {
        hipsRef.current.position.y = THREE.MathUtils.lerp(hipsRef.current.position.y, 0.96, k);
        hipsRef.current.rotation.y = THREE.MathUtils.lerp(hipsRef.current.rotation.y, 0, k);
      }
      // Leaning forward with both arms reaching straight out onto the door handles!
      lerpRot(torsoRef, 0.18 + push, 0, 0);
      lerpRot(headRef, -0.08, 0, 0);

      // Planted braced stance
      lerpRot(lHip, -0.22, 0, 0.06);
      lerpRot(lKnee, 0.34, 0, 0);
      lerpRot(rHip, 0.26, 0, -0.06);
      lerpRot(rKnee, 0.14, 0, 0);

      // BOTH arms extended outward pushing double doors apart
      lerpRot(lShoulder, -1.42, 0.16, 0.18 + Math.abs(push) * 0.8);
      lerpRot(lElbow, -0.18, 0, 0);
      lerpRot(rShoulder, -1.42, -0.16, -0.18 - Math.abs(push) * 0.8);
      lerpRot(rElbow, -0.18, 0, 0);
    } else if (mode === 'wave') {
      if (hipsRef.current) {
        hipsRef.current.position.y = THREE.MathUtils.lerp(
          hipsRef.current.position.y,
          1.0 + Math.sin(t * 2.2) * 0.025,
          k
        );
        hipsRef.current.rotation.y = THREE.MathUtils.lerp(hipsRef.current.rotation.y, 0, k);
      }
      lerpRot(torsoRef, 0, Math.sin(t * 1.4) * 0.05, 0);
      lerpRot(headRef, 0, Math.sin(t * 1.1) * 0.08, Math.sin(t * 1.6) * 0.04);

      lerpRot(lHip, 0, 0, 0.04);
      lerpRot(lKnee, 0.04, 0, 0);
      lerpRot(rHip, 0, 0, -0.04);
      lerpRot(rKnee, 0.04, 0, 0);

      // Left arm relaxed; Right arm raised high waving warmly!
      lerpRot(lShoulder, 0.08, 0, 0.14);
      lerpRot(lElbow, -0.22, 0, 0);
      lerpRot(rShoulder, -0.35, 0, -2.15 + Math.sin(t * 6.0) * 0.18);
      lerpRot(rElbow, -0.18, 0, -0.35 + Math.sin(t * 6.0) * 0.28);
    } else if (mode === 'celebrate') {
      const hop = Math.abs(Math.sin(t * 5.2));
      if (hipsRef.current) {
        hipsRef.current.position.y = THREE.MathUtils.lerp(
          hipsRef.current.position.y,
          1.0 + hop * 0.18,
          k
        );
      }
      lerpRot(torsoRef, -0.05, Math.sin(t * 3.0) * 0.08, 0);
      lerpRot(lShoulder, -0.2, 0, 2.3 + Math.sin(t * 6) * 0.16);
      lerpRot(lElbow, -0.2, 0, 0.25);
      lerpRot(rShoulder, -0.2, 0, -2.3 - Math.sin(t * 6) * 0.16);
      lerpRot(rElbow, -0.2, 0, -0.25);
      lerpRot(lHip, -hop * 0.18, 0, 0.06);
      lerpRot(lKnee, hop * 0.25, 0, 0);
      lerpRot(rHip, -hop * 0.18, 0, -0.06);
      lerpRot(rKnee, hop * 0.25, 0, 0);
    } else {
      // Relaxed breathing idle
      if (hipsRef.current) {
        hipsRef.current.position.y = THREE.MathUtils.lerp(
          hipsRef.current.position.y,
          1.0 + Math.sin(t * 2.0) * 0.02,
          k
        );
        hipsRef.current.rotation.y = THREE.MathUtils.lerp(hipsRef.current.rotation.y, 0, k);
      }
      lerpRot(torsoRef, Math.sin(t * 1.8) * 0.02, 0, 0);
      lerpRot(headRef, Math.sin(t * 1.2) * 0.03, Math.sin(t * 0.8) * 0.06, 0);
      lerpRot(lHip, 0, 0, 0.03);
      lerpRot(lKnee, 0.03, 0, 0);
      lerpRot(rHip, 0, 0, -0.03);
      lerpRot(rKnee, 0.03, 0, 0);
      lerpRot(lShoulder, 0.04, 0, 0.13);
      lerpRot(lElbow, -0.18, 0, 0);
      lerpRot(rShoulder, 0.04, 0, -0.13);
      lerpRot(rElbow, -0.18, 0, 0);
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Ground Contact Shadow */}
      {showShadow && (
        <mesh ref={shadowRef} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 24]} />
          <meshBasicMaterial color="#0b0516" transparent opacity={0.44} depthWrite={false} />
        </mesh>
      )}

      {/* HIPS (Center of Mass / Root Joint at y = 1.0) */}
      <group ref={hipsRef} position={[0, 1.0, 0]}>
        {/* Pelvis / Belt Line */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.42, 0.16, 0.24]} />
          <meshStandardMaterial color={PANTS_HEX} roughness={0.65} />
        </mesh>

        {/* TORSO (Maroon Button-up Shirt) */}
        <group ref={torsoRef} position={[0, 0.12, 0]}>
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.25, 0.21, 0.66, 16]} />
            <meshStandardMaterial color={SHIRT_HEX} roughness={0.55} />
          </mesh>
          {/* Flattened front-back depth */}
          <mesh position={[0, 0.34, 0]} scale={[1.1, 1, 0.72]}>
            <cylinderGeometry args={[0.25, 0.21, 0.64, 16]} />
            <meshStandardMaterial color={SHIRT_HEX} roughness={0.55} />
          </mesh>
          {/* Shirt Collar */}
          <mesh position={[0, 0.68, 0]}>
            <torusGeometry args={[0.135, 0.036, 8, 18]} />
            <meshStandardMaterial color={SHIRT_DARK_HEX} roughness={0.5} />
          </mesh>
          {/* Shirt Button Placket & Pocket */}
          <mesh position={[0, 0.34, 0.175]}>
            <boxGeometry args={[0.045, 0.56, 0.02]} />
            <meshStandardMaterial color={SHIRT_DARK_HEX} roughness={0.5} />
          </mesh>
          <mesh position={[-0.12, 0.42, 0.165]}>
            <boxGeometry args={[0.1, 0.11, 0.02]} />
            <meshStandardMaterial color={SHIRT_DARK_HEX} roughness={0.55} />
          </mesh>

          {/* NECK + HEAD */}
          <group ref={headRef} position={[0, 0.72, 0]}>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.075, 0.085, 0.18, 12]} />
              <meshStandardMaterial color={SKIN_HEX} roughness={0.62} />
            </mesh>

            {/* Sculpted 3D Head */}
            <mesh position={[0, 0.28, 0]} scale={[0.92, 1.04, 0.94]}>
              <sphereGeometry args={[0.23, 28, 28]} />
              <meshStandardMaterial color={SKIN_HEX} roughness={0.56} />
            </mesh>

            {/* Ears */}
            {[-0.21, 0.21].map((ex) => (
              <mesh key={ex} position={[ex, 0.27, -0.01]} scale={[0.45, 0.8, 0.6]}>
                <sphereGeometry args={[0.075, 12, 12]} />
                <meshStandardMaterial color={SKIN_HEX} roughness={0.6} />
              </mesh>
            ))}

            {/* Charan's REAL feathered face portrait mapped seamlessly onto the front */}
            {faceTex && (
              <mesh position={[0, 0.275, 0.205]}>
                <circleGeometry args={[0.178, 32]} />
                <meshBasicMaterial map={faceTex} transparent toneMapped={false} />
              </mesh>
            )}

            {/* Layered Dark Wavy 3D Hair Crown, Back, Sides & Swept Bangs */}
            <mesh position={[0, 0.36, -0.035]} scale={[1.02, 0.95, 1.05]}>
              <sphereGeometry args={[0.238, 20, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={HAIR_HEX} roughness={0.72} />
            </mesh>
            {/* Full back hair volume (so Charan looks awesome walking AWAY toward the doors!) */}
            <mesh position={[0, 0.27, -0.11]} scale={[0.98, 1.02, 0.72]}>
              <sphereGeometry args={[0.22, 18, 18]} />
              <meshStandardMaterial color={HAIR_HEX} roughness={0.72} />
            </mesh>
            {/* Wavy side hair tufts */}
            {[-0.19, 0.19].map((hx) => (
              <mesh key={hx} position={[hx, 0.34, 0.02]}>
                <sphereGeometry args={[0.085, 12, 12]} />
                <meshStandardMaterial color={HAIR_HEX} roughness={0.72} />
              </mesh>
            ))}
            {/* Swept top crown tuft */}
            <mesh position={[0.02, 0.49, 0.05]} rotation={[0.25, 0.2, -0.15]} scale={[1.4, 0.55, 1.1]}>
              <sphereGeometry args={[0.14, 14, 12]} />
              <meshStandardMaterial color={HAIR_HEX} roughness={0.7} />
            </mesh>
          </group>

          {/* LEFT ARM */}
          <group ref={lShoulder} position={[0.31, 0.58, 0]}>
            {/* Maroon rolled upper sleeve */}
            <mesh position={[0, -0.15, 0]}>
              <capsuleGeometry args={[0.072, 0.22, 8, 12]} />
              <meshStandardMaterial color={SHIRT_HEX} roughness={0.55} />
            </mesh>
            <group ref={lElbow} position={[0, -0.32, 0]}>
              <mesh position={[0, -0.14, 0]}>
                <capsuleGeometry args={[0.056, 0.2, 8, 12]} />
                <meshStandardMaterial color={SKIN_HEX} roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.31, 0]}>
                <sphereGeometry args={[0.062, 12, 12]} />
                <meshStandardMaterial color={SKIN_HEX} roughness={0.58} />
              </mesh>
            </group>
          </group>

          {/* RIGHT ARM (with Charan's signature dark wrist bracelet) */}
          <group ref={rShoulder} position={[-0.31, 0.58, 0]}>
            <mesh position={[0, -0.15, 0]}>
              <capsuleGeometry args={[0.072, 0.22, 8, 12]} />
              <meshStandardMaterial color={SHIRT_HEX} roughness={0.55} />
            </mesh>
            <group ref={rElbow} position={[0, -0.32, 0]}>
              <mesh position={[0, -0.14, 0]}>
                <capsuleGeometry args={[0.056, 0.2, 8, 12]} />
                <meshStandardMaterial color={SKIN_HEX} roughness={0.6} />
              </mesh>
              {/* Wrist bracelet */}
              <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.058, 0.012, 8, 16]} />
                <meshStandardMaterial color={BRACELET_HEX} roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.31, 0]}>
                <sphereGeometry args={[0.062, 12, 12]} />
                <meshStandardMaterial color={SKIN_HEX} roughness={0.58} />
              </mesh>
            </group>
          </group>
        </group>

        {/* LEFT LEG (Off-white Trousers + White Sneaker) */}
        <group ref={lHip} position={[0.12, -0.02, 0]}>
          <mesh position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.088, 0.36, 8, 12]} />
            <meshStandardMaterial color={PANTS_HEX} roughness={0.62} />
          </mesh>
          <group ref={lKnee} position={[0, -0.48, 0]}>
            <mesh position={[0, -0.22, 0]}>
              <capsuleGeometry args={[0.074, 0.34, 8, 12]} />
              <meshStandardMaterial color={PANTS_HEX} roughness={0.62} />
            </mesh>
            {/* White Sneaker */}
            <mesh position={[0, -0.44, 0.065]}>
              <boxGeometry args={[0.135, 0.095, 0.26]} />
              <meshStandardMaterial color={SHOE_HEX} roughness={0.35} />
            </mesh>
          </group>
        </group>

        {/* RIGHT LEG */}
        <group ref={rHip} position={[-0.12, -0.02, 0]}>
          <mesh position={[0, -0.24, 0]}>
            <capsuleGeometry args={[0.088, 0.36, 8, 12]} />
            <meshStandardMaterial color={PANTS_HEX} roughness={0.62} />
          </mesh>
          <group ref={rKnee} position={[0, -0.48, 0]}>
            <mesh position={[0, -0.22, 0]}>
              <capsuleGeometry args={[0.074, 0.34, 8, 12]} />
              <meshStandardMaterial color={PANTS_HEX} roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.44, 0.065]}>
              <boxGeometry args={[0.135, 0.095, 0.26]} />
              <meshStandardMaterial color={SHOE_HEX} roughness={0.35} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
