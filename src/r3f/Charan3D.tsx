import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarPose } from '../types';
import { assetUrl } from '../utils/assetUrl';

interface Charan3DProps {
  pose?: AvatarPose;
  position?: [number, number, number];
  scale?: number;
  walking?: boolean;
  celebrating?: boolean;
  billboard?: boolean;
  showShadow?: boolean;
  showAura?: boolean;
  walkFrom?: [number, number, number];
  walkTo?: [number, number, number];
  walkSpeed?: number;
  rotationY?: number;
}

const POSE_URLS: Record<AvatarPose, string> = {
  wave: assetUrl('assets/avatar/charan-wave.png'),
  smile: assetUrl('assets/avatar/charan-smile.png'),
  heart: assetUrl('assets/avatar/charan-heart.png'),
  peace: assetUrl('assets/avatar/charan-peace.png'),
  dreamy: assetUrl('assets/avatar/charan-dreamy.png'),
};

const textureCache = new Map<string, THREE.Texture>();

function loadTextureSafe(
  url: string,
  onLoaded: (tex: THREE.Texture) => void,
  onError: () => void
) {
  const cached = textureCache.get(url);
  if (cached) {
    onLoaded(cached);
    return;
  }
  const loader = new THREE.TextureLoader();
  loader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      textureCache.set(url, tex);
      onLoaded(tex);
    },
    undefined,
    () => onError()
  );
}

/**
 * Upgraded Moving HD-2D Cinematic Charan Rig:
 * - Natural rhythmic stride cycle (squash-and-stretch + forward lean + hip sway)
 * - Synchronized expanding golden footstep dust ripple rings on the ground
 * - Dynamic breathing ground shadow pulse
 * - Safe cached TextureLoader (never crashes the 3D Canvas)
 */
export function Charan3D({
  pose = 'wave',
  position = [0, 1.15, 0],
  scale = 1,
  walking = false,
  celebrating = false,
  billboard = true,
  showShadow = true,
  showAura = true,
  walkFrom,
  walkTo,
  walkSpeed = 0.25,
  rotationY = 0,
}: Charan3DProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const walkProgressRef = useRef(0);
  const [texture, setTexture] = useState<THREE.Texture | null>(
    () => textureCache.get(POSE_URLS[pose]) ?? textureCache.get(POSE_URLS.wave) ?? null
  );

  useEffect(() => {
    let active = true;
    loadTextureSafe(
      POSE_URLS[pose],
      (tex) => {
        if (active) setTexture(tex);
      },
      () => {
        if (pose !== 'wave') {
          loadTextureSafe(
            POSE_URLS.wave,
            (fallbackTex) => {
              if (active) setTexture(fallbackTex);
            },
            () => {}
          );
        }
      }
    );
    return () => {
      active = false;
    };
  }, [pose]);

  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    let baseX = position[0];
    let baseY = position[1];
    let baseZ = position[2];

    if (walkFrom && walkTo) {
      walkProgressRef.current = Math.min(1, walkProgressRef.current + dt * walkSpeed);
      const u = walkProgressRef.current;
      const eased = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      baseX = THREE.MathUtils.lerp(walkFrom[0], walkTo[0], eased);
      baseY = THREE.MathUtils.lerp(walkFrom[1], walkTo[1], eased);
      baseZ = THREE.MathUtils.lerp(walkFrom[2], walkTo[2], eased);
    }

    const isActivelyWalking = walking && (!walkFrom || walkProgressRef.current < 0.99);

    g.position.x = baseX;
    g.position.z = baseZ;

    if (isActivelyWalking) {
      // Natural stride cycle: double-frequency vertical bounce + subtle squash/stretch + sway
      const phase = t * 6.8;
      const step = Math.abs(Math.sin(phase));
      const squash = 1 + (step - 0.5) * 0.075;
      const stretchX = 1 - (step - 0.5) * 0.045;

      g.position.y = baseY + step * 0.24;
      g.rotation.z = Math.sin(phase) * 0.075;
      g.rotation.x = 0.055; // eager forward walking lean
      if (spriteRef.current) {
        spriteRef.current.scale.set(stretchX, squash, 1);
      }
      if (shadowRef.current) {
        const s = 1.05 - step * 0.24;
        shadowRef.current.scale.set(s, s, 1);
      }
      if (rippleRef.current) {
        const r = (phase % Math.PI) / Math.PI;
        rippleRef.current.visible = true;
        rippleRef.current.scale.setScalar(0.65 + r * 1.1);
        const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - r) * 0.5;
      }
    } else if (celebrating) {
      const hop = Math.abs(Math.sin(t * 4.2));
      g.position.y = baseY + hop * 0.2;
      g.rotation.z = Math.sin(t * 2.4) * 0.055;
      g.rotation.x = 0;
      if (spriteRef.current) {
        spriteRef.current.scale.set(1 - (hop - 0.5) * 0.03, 1 + (hop - 0.5) * 0.05, 1);
      }
      if (rippleRef.current) rippleRef.current.visible = false;
    } else {
      g.position.y = baseY + Math.sin(t * 2.1) * 0.05;
      g.rotation.z = Math.sin(t * 1.15) * 0.02;
      g.rotation.x = 0;
      if (spriteRef.current) spriteRef.current.scale.set(1, 1, 1);
      if (shadowRef.current) shadowRef.current.scale.set(1, 1, 1);
      if (rippleRef.current) rippleRef.current.visible = false;
    }

    if (billboard && spriteRef.current) {
      const lookPos = new THREE.Vector3(camera.position.x, g.position.y, camera.position.z);
      spriteRef.current.lookAt(lookPos);
    }
  });

  const width = 2.0 * scale;
  const height = 2.66 * scale;

  return (
    <group ref={groupRef} position={position} rotation={[0, billboard ? 0 : rotationY, 0]}>
      {texture && (
        <mesh ref={spriteRef} renderOrder={4}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial
            map={texture}
            transparent
            alphaTest={0.04}
            side={THREE.DoubleSide}
            toneMapped={false}
          />

          {showAura && (
            <mesh position={[0, 0.12, -0.08]}>
              <circleGeometry args={[width * 0.62, 28]} />
              <meshBasicMaterial
                color="#ffe2a8"
                transparent
                opacity={0.15}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}
        </mesh>
      )}

      {/* Ground contact shadow synchronized to stride */}
      {showShadow && (
        <mesh
          ref={shadowRef}
          position={[0, -height * 0.45, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.78 * scale, 24]} />
          <meshBasicMaterial
            color="#0a0414"
            transparent
            opacity={0.44}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Expanding golden footstep dust ring during walking */}
      <mesh
        ref={rippleRef}
        visible={false}
        position={[0, -height * 0.44, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.45 * scale, 0.62 * scale, 24]} />
        <meshBasicMaterial
          color="#ffe29a"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
