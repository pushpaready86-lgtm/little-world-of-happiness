import { Float, Sparkles, Stars } from '@react-three/drei';
import type { AvatarPose, GeneralThemePalette } from '../types';
import { Charan3D } from './Charan3D';
import { Fireflies3D, MistBands3D, SkyDome3D, WaterPlane3D } from './WorldAtmosphere3D';

interface GeneralWorld3DProps {
  pose: AvatarPose;
  theme: GeneralThemePalette;
}

/**
 * Deterministic name-seeded 3D sky world for the General Branch.
 * Zero private friendship / college / exam / PDF / letter elements.
 */
export function GeneralWorld3D({ pose, theme }: GeneralWorld3DProps) {
  const skyColor = `#${theme.skyTop.toString(16).padStart(6, '0')}`;

  return (
    <group>
      <SkyDome3D top={skyColor} horizon={theme.secondaryHex} />
      <fog attach="fog" args={[skyColor, 16, 54]} />

      <ambientLight intensity={0.85} color="#f5efff" />
      <directionalLight position={[-4, 8, 8]} intensity={1.15} color={theme.secondaryHex} />
      <pointLight position={[0, 4, 2]} intensity={18} distance={22} color={theme.particleHex} />

      <Stars radius={55} depth={30} count={1500} factor={3.2} fade speed={0.6} />
      <Sparkles count={95} scale={[16, 8, 14]} size={3.2} speed={0.4} color={theme.particleHex} />
      <Fireflies3D count={40} color={theme.particleHex} seed={33} />
      <MistBands3D color={theme.secondaryHex} seed={19} />
      <WaterPlane3D width={180} height={180} y={-0.38} deep={skyColor} shine={theme.secondaryHex} />

      {/* Glowing floating orbs matching the name's deterministic palette */}
      {[
        [-3.4, 2.8, -2.5],
        [3.2, 3.4, -2.2],
        [1.8, 1.4, -3.5],
        [-2.2, 1.2, -3.2],
      ].map((pos, i) => (
        <Float key={i} speed={1.6 + i * 0.2} floatIntensity={0.6}>
          <mesh position={pos as [number, number, number]}>
            <sphereGeometry args={[0.38 + (i % 2) * 0.14, 20, 20]} />
            <meshBasicMaterial color={i % 2 === 0 ? theme.secondaryHex : theme.particleHex} toneMapped={false} />
          </mesh>
        </Float>
      ))}

      {/* Soft glowing floating terrace */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <circleGeometry args={[10, 32]} />
        <meshStandardMaterial color={theme.accentHex} roughness={0.55} metalness={0.25} />
      </mesh>

      <Charan3D pose={pose} position={[-1.6, 1.32, 1.4]} scale={0.98} />
    </group>
  );
}
