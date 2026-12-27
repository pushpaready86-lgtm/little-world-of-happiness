import { Suspense, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { WebGLErrorBoundary, isWebGLAvailable } from '../scene3D/WebGLErrorBoundary';

interface WorldCanvas3DProps {
  children: ReactNode;
  reducedMotion: boolean;
}

/**
 * Unified React Three Fiber <Canvas> with Blender-style ACES Filmic tone mapping,
 * procedural studio <Environment> Lightformers for realistic PBR gold/metal reflections,
 * adaptive mobile DPR, ErrorBoundary, and subtle Bloom postprocessing.
 */
export function WorldCanvas3D({ children, reducedMotion }: WorldCanvas3DProps) {
  const [contextLost, setContextLost] = useState(() => !isWebGLAvailable());

  const fallback = (
    <div
      className="fixed inset-0 z-0"
      style={{
        background:
          'radial-gradient(circle at 50% 40%, #4b2d7a 0%, #1a1038 58%, #09061a 100%)',
      }}
      aria-hidden="true"
    />
  );

  if (contextLost) {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 2.3, 11.4], fov: 46, near: 0.1, far: 180 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            gl.domElement.addEventListener('webglcontextlost', handleLost, false);
          }}
        >
          {/* Procedural PBR reflections so brass, gold & glass look rendered in Blender */}
          <Environment resolution={128} frames={1} environmentIntensity={0.65}>
            <Lightformer
              form="ring"
              intensity={2.2}
              color="#ffe2a8"
              position={[0, 8, 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={14}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#c8b6ff"
              position={[-10, 4, 6]}
              rotation={[0, Math.PI / 3, 0]}
              scale={[10, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#ffb7d5"
              position={[10, 3, -4]}
              rotation={[0, -Math.PI / 2, 0]}
              scale={[12, 6, 1]}
            />
            <Lightformer
              form="circle"
              intensity={1.2}
              color="#9ce5ff"
              position={[0, -4, 8]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={12}
            />
          </Environment>

          <Suspense fallback={null}>{children}</Suspense>

          {!reducedMotion && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={0.84}
                intensity={0.48}
                radius={0.68}
              />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
