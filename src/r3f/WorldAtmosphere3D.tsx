import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

let cachedDotTexture: THREE.CanvasTexture | null = null;
function getSoftDotTexture(): THREE.CanvasTexture {
  if (cachedDotTexture) return cachedDotTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.65)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 32);
  cachedDotTexture = new THREE.CanvasTexture(canvas);
  return cachedDotTexture;
}

/**
 * Animated twilight/sunset sky dome with FBM drifting clouds & atmospheric sun glow.
 */
export function SkyDome3D({
  top,
  horizon,
}: {
  top: string;
  horizon: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(top) },
      uHorizon: { value: new THREE.Color(horizon) },
      uTime: { value: 0 },
    }),
    // Intentionally initialize once and update values below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  uniforms.uTop.value.set(top);
  uniforms.uHorizon.value.set(horizon);

  useFrame(({ camera, clock }) => {
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
    }
    uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <mesh ref={meshRef} renderOrder={-10}>
      <sphereGeometry args={[150, 32, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vDir;
          void main() {
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uTop;
          uniform vec3 uHorizon;
          uniform float uTime;
          varying vec3 vDir;

          float hash(vec2 q) {
            return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453);
          }
          float noise2(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
              f.y
            );
          }
          float fbm(vec2 p) {
            float v = 0.0;
            float s = 0.5;
            for (int i = 0; i < 5; i++) {
              v += s * noise2(p);
              p *= 2.03;
              s *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 dir = normalize(vDir);
            vec3 col = mix(uHorizon, uTop, pow(smoothstep(-0.04, 0.44, dir.y), 0.72));
            vec3 sun = normalize(vec3(-0.35, 0.16, -1.0));
            float s = max(dot(dir, sun), 0.0);
            col += uHorizon * pow(s, 8.0) * 0.45
                 + vec3(1.0, 0.82, 0.55) * (pow(s, 90.0) * 0.55 + smoothstep(0.9995, 0.99985, s) * 1.5);
            float c = fbm(dir.xz / (max(dir.y, 0.0) + 0.18) * vec2(1.1, 2.2) + vec2(uTime * 0.012, 0.0));
            float cloud = smoothstep(0.48, 0.78, c) * smoothstep(0.02, 0.14, dir.y) * (1.0 - smoothstep(0.5, 0.9, dir.y));
            col = mix(col, uHorizon * 1.12 + vec3(0.10, 0.07, 0.10), cloud * 0.52);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Animated Fresnel mirror water reflecting the horizon glow and sun shimmer.
 */
export function WaterPlane3D({
  width = 200,
  height = 200,
  y = -0.12,
  x = 0,
  z = 0,
  deep = '#13324f',
  shine = '#6fb0d8',
}: {
  width?: number;
  height?: number;
  y?: number;
  x?: number;
  z?: number;
  deep?: string;
  shine?: string;
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(deep) },
      uShine: { value: new THREE.Color(shine) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  uniforms.uDeep.value.set(deep);
  uniforms.uShine.value.set(shine);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorld;
          void main() {
            vec4 p = modelMatrix * vec4(position, 1.0);
            vWorld = p.xyz;
            gl_Position = projectionMatrix * viewMatrix * p;
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uDeep;
          uniform vec3 uShine;
          varying vec3 vWorld;

          void main() {
            vec2 p = vWorld.xz;
            float a = cos(p.x * 2.1 + uTime * 1.3)
                    + cos(dot(p, vec2(1.3, 2.7)) - uTime * 1.7) * 0.7
                    + cos(dot(p, vec2(-3.1, 1.1)) + uTime * 2.1) * 0.45;
            float b = cos(p.y * 2.4 - uTime * 1.1)
                    + cos(dot(p, vec2(2.9, -1.6)) + uTime * 1.5) * 0.6;
            float fade = 1.0 / (1.0 + distance(cameraPosition, vWorld) * 0.055);
            vec3 n = normalize(vec3(a * 0.085 * fade, 1.0, b * 0.085 * fade));
            vec3 v = normalize(cameraPosition - vWorld);
            float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);
            vec3 r = reflect(-v, n);
            vec3 col = mix(uDeep, uShine, clamp(0.12 + fres * 0.85, 0.0, 1.0));
            col += uShine * pow(max(dot(r, normalize(vec3(-0.35, 0.16, -1.0))), 0.0), 120.0) * 2.0;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Instanced swaying grass/blossom meadow with natural clearings around paths and rails.
 */
export function MeadowField3D({
  count = 1400,
  color = '#6f9448',
  seed = 7,
  area = [-14, 14, -14, 8] as [number, number, number, number],
  clearFn,
}: {
  count?: number;
  color?: string;
  seed?: number;
  area?: [number, number, number, number];
  clearFn?: (x: number, z: number) => boolean;
}) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const actualCount = Math.min(count, 2000);

  useLayoutEffect(() => {
    const mesh = instRef.current;
    if (!mesh) return;
    const rng = createRng(seed);
    const dummy = new THREE.Object3D();
    const baseColor = new THREE.Color(color);
    const c = new THREE.Color();
    let placed = 0;

    for (let i = 0; i < actualCount * 3 && placed < actualCount; i++) {
      const x = area[0] + rng() * (area[1] - area[0]);
      const z = area[2] + rng() * (area[3] - area[2]);
      if (clearFn && clearFn(x, z)) continue;
      const s = 0.6 + rng() * 0.9;
      dummy.position.set(x, 0.11 * s, z);
      dummy.rotation.set((rng() - 0.5) * 0.25, rng() * Math.PI, (rng() - 0.5) * 0.25);
      dummy.scale.set(0.6 + rng() * 0.5, s, 0.6 + rng() * 0.5);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      c.copy(baseColor).offsetHSL((rng() - 0.5) * 0.04, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.12);
      mesh.setColorAt(placed, c);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [actualCount, color, seed, area, clearFn]);

  return (
    <instancedMesh ref={instRef} args={[undefined, undefined, actualCount]}>
      <coneGeometry args={[0.06, 0.28, 4]} />
      <meshStandardMaterial color="#ffffff" roughness={0.85} />
    </instancedMesh>
  );
}

/**
 * Drifting glowing fireflies or falling blossom petals.
 */
export function Fireflies3D({
  count = 55,
  color = '#ffe39a',
  seed = 5,
  fallSpeed = 0,
}: {
  count?: number;
  color?: string;
  seed?: number;
  fallSpeed?: number;
}) {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => {
    const rng = createRng(seed);
    return Array.from({ length: count }, () => ({
      x: (rng() - 0.5) * 18,
      y: rng() * 5.2 + 0.3,
      z: (rng() - 0.5) * 12 - 1,
      phase: rng() * Math.PI * 2,
      scale: 0.6 + rng() * 0.7,
    }));
  }, [count, seed]);

  useFrame(({ clock }) => {
    const mesh = instRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i];
      const y =
        fallSpeed > 0
          ? ((p.y - t * fallSpeed + 60) % 5.5) + 0.2
          : p.y + Math.sin(t * 0.8 + p.phase) * 0.32;
      const x = p.x + Math.sin(t * 0.45 + p.phase) * 0.5;
      const pulse = p.scale * (0.7 + 0.35 * Math.sin(t * 2.2 + p.phase));
      dummy.position.set(x, y, p.z);
      dummy.scale.setScalar(pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={instRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.045, 8, 8]} />
      <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.9} />
    </instancedMesh>
  );
}

/**
 * Soft drifting atmospheric horizon mist bands.
 */
export function MistBands3D({ color = '#f2a65a', seed = 3 }: { color?: string; seed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const bands = useMemo(() => {
    const rng = createRng(seed);
    return Array.from({ length: 10 }, () => ({
      x: (rng() - 0.5) * 26,
      y: 0.35 + rng() * 0.75,
      z: -5 - rng() * 14,
      w: 7 + rng() * 6,
    }));
  }, [seed]);

  useFrame(({ clock }) => {
    const grp = groupRef.current;
    if (!grp) return;
    const t = clock.getElapsedTime();
    grp.children.forEach((child, idx) => {
      child.position.x = bands[idx].x + Math.sin(t * 0.08 + idx) * 2.2;
    });
  });

  return (
    <group ref={groupRef}>
      {bands.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, b.z]}>
          <planeGeometry args={[b.w, 1.8]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.075}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Soft radial-gradient starfield dust points.
 */
export function StarDust3D({
  count = 260,
  spread = [60, 22, 40] as [number, number, number],
  color = '#fff2d6',
  size = 0.14,
  seed = 3,
  y = 10,
  spin = 0,
}: {
  count?: number;
  spread?: [number, number, number];
  color?: string;
  size?: number;
  seed?: number;
  y?: number;
  spin?: number;
}) {
  const ptsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const rng = createRng(seed);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rng() - 0.5) * spread[0];
      arr[i * 3 + 1] = (rng() - 0.5) * spread[1];
      arr[i * 3 + 2] = (rng() - 0.5) * spread[2];
    }
    return arr;
  }, [count, seed, spread[0], spread[1], spread[2]]);

  const texture = useMemo(() => getSoftDotTexture(), []);

  useFrame((_, delta) => {
    if (ptsRef.current && spin !== 0) {
      ptsRef.current.rotation.y += Math.min(delta, 0.05) * spin;
    }
  });

  return (
    <points ref={ptsRef} position={[0, y, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        color={color}
        size={size}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
