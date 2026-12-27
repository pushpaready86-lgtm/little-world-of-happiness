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
    () => {
      onError();
    }
  );
}

/**
 * Bulletproof HD-2D Cinematic Charan rig:
 * - Uses safe cached TextureLoader (NEVER throws to WebGLErrorBoundary!)
 * - Automatic fallback to 'wave' pose if another pose fails to load
 * - Always-visible Y-axis camera billboard + golden rim aura
 * - Smooth 3D waypoint walking + bobbing stride animation
 */
export function Charan3D({
  pose = 'wave',
  position = [0, 1.15, 0],
  scale = 1,
  walking = false,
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
  const walkProgressRef = useRef(0);
  const [texture, setTexture] = useState<THREE.Texture | null>(
    () => textureCache.get(POSE_URLS[pose]) ?? textureCache.get(POSE_URLS.wave) ?? null
  );

  useEffect(() => {
    let active = true;
    const primaryUrl = POSE_URLS[pose];
    loadTextureSafe(
      primaryUrl,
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
            () => {
              // Keep running silently without crashing the 3D Canvas
            }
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
      g.position.y = baseY + Math.abs(Math.sin(t * 7.8)) * 0.16;
      g.rotation.z = Math.sin(t * 7.8) * 0.05;
    } else {
      g.position.y = baseY + Math.sin(t * 2.1) * 0.05;
      g.rotation.z = Math.sin(t * 1.15) * 0.018;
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
                opacity={0.14}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}
        </mesh>
      )}

      {showShadow && (
        <mesh position={[0, -height * 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.78 * scale, 24]} />
          <meshBasicMaterial
            color="#0a0414"
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
