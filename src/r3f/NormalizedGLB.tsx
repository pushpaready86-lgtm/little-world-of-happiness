import { Component, useMemo, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { assetUrl } from '../utils/assetUrl';

interface NormalizedGLBProps {
  url: string;
  targetSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  alignBottom?: boolean;
  emissiveTint?: string;
  emissiveIntensity?: number;
  fallback?: ReactNode;
}

class LocalModelBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    // Isolate a single failed GLB so the rest of the 3D world keeps running.
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}

function NormalizedGLBInner({
  url,
  targetSize = 4,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  alignBottom = true,
  emissiveTint,
  emissiveIntensity = 0.15,
}: NormalizedGLBProps) {
  const { scene } = useGLTF(assetUrl(url));

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      alignBottom ? -box.min.y * scale : -center.y * scale,
      -center.z * scale
    );

    if (emissiveTint) {
      const tintColor = new THREE.Color(emissiveTint);
      clone.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh && mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone?.();
          if (mat && 'emissive' in mat) {
            mat.emissive = tintColor;
            mat.emissiveIntensity = emissiveIntensity;
            mesh.material = mat;
          }
        }
      });
    }

    return clone;
  }, [scene, targetSize, alignBottom, emissiveTint, emissiveIntensity]);

  return (
    <group position={position} rotation={rotation}>
      <primitive object={normalized} />
    </group>
  );
}

/**
 * Loads and clones any open-source CC0/MIT .glb model, auto-normalizing its
 * bounding box inside a local error boundary so a single failed asset never
 * crashes the entire 3D Canvas.
 */
export function NormalizedGLB(props: NormalizedGLBProps) {
  return (
    <LocalModelBoundary fallback={props.fallback}>
      <NormalizedGLBInner {...props} />
    </LocalModelBoundary>
  );
}
