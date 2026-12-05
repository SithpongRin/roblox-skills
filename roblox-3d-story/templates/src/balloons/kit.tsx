import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type V3 = [number, number, number];

export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const B: React.FC<{s: V3; c: string; p?: V3; r?: number; rot?: V3; glow?: number; rough?: number; metal?: number; noShadow?: boolean}> = ({
  s, c, p, r = 0.06, rot, glow = 0, rough = 0.62, metal = 0, noShadow,
}) => {
  const radius = Math.min(r, Math.min(...s) / 2.05);
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, radius), [s[0], s[1], s[2], radius]);
  return (
    <mesh geometry={geo} position={p} rotation={rot} castShadow={!noShadow} receiveShadow>
      <meshStandardMaterial color={c} roughness={rough} metalness={metal} emissive={glow ? c : '#000000'} emissiveIntensity={glow} />
    </mesh>
  );
};

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export const Panel: React.FC<{w: number; h: number; p: V3; rot?: V3; draw: (c: CanvasRenderingContext2D) => void; id: string; unlit?: boolean}> = ({w, h, p, rot, draw, id, unlit}) => {
  const tex = useMemo(() => canvasTex(512, Math.round((512 * h) / w), draw), [id]);
  return (
    <mesh position={p} rotation={rot}>
      <planeGeometry args={[w, h]} />
      {unlit ? <meshBasicMaterial map={tex} transparent toneMapped={false} /> : <meshStandardMaterial map={tex} transparent roughness={0.9} />}
    </mesh>
  );
};

let glowTex: THREE.Texture | null = null;
export const Glow: React.FC<{p: V3; size: number; color: string; o?: number}> = ({p, size, color, o = 0.7}) => {
  glowTex ??= canvasTex(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.45)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  return (
    <sprite position={p} scale={[size, size, 1]}>
      <spriteMaterial map={glowTex} color={color} opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
    </sprite>
  );
};

/** Thin rod between two points (balloon strings, rails). */
export const Rod: React.FC<{a: V3; b: V3; c: string; w?: number}> = ({a, b, c, w = 0.025}) => {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid = va.addScaledVector(d, 0.5);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[w, w, d.length(), 6]} />
      <meshStandardMaterial color={c} roughness={0.8} />
    </mesh>
  );
};

export const BALLOON = {white: '#f4f6ff', blue: '#2f7dff', black: '#15151c', red: '#ff3b4e'};

/** Violet rim light on the black balloons so each one reads against the dark. */
export const rimGlow = (shader: {fragmentShader: string}) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(0.16,0.08,0.40) * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.4);',
  );
};

export const BalloonBody: React.FC<{p: V3; c: string; k?: number}> = ({p, c, k = 1}) => (
  <group position={p} scale={k}>
    <mesh scale={[1, 1.18, 1]} castShadow>
      <sphereGeometry args={[0.72, 28, 20]} />
      <meshStandardMaterial color={c} roughness={0.18} metalness={0.15} emissive={c} emissiveIntensity={c === BALLOON.black ? 0 : 0.12} onBeforeCompile={c === BALLOON.black ? rimGlow : undefined} customProgramCacheKey={() => (c === BALLOON.black ? 'rim' : 'plain')} />
    </mesh>
    <mesh position={[0, -0.9, 0]}>
      <coneGeometry args={[0.13, 0.18, 10]} />
      <meshStandardMaterial color={c} roughness={0.3} />
    </mesh>
    <mesh position={[-0.28, 0.36, 0.58]} scale={[0.1, 0.18, 0.05]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={c === BALLOON.black ? 0.45 : 0.85} />
    </mesh>
  </group>
);

/** A ceiling packed with black balloons. count grows for reveals. */
export const BalloonCloud: React.FC<{frame: number; count: number; w: number; d: number; y: number}> = ({frame, count, w, d, y}) => {
  const balls = useRef<THREE.InstancedMesh>(null);
  const strings = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const x = (rand(i) - 0.5) * w;
      const z = (rand(i + 500) - 0.5) * d;
      const yy = y - rand(i + 900) * 1.9 + Math.sin(frame * 0.035 + i) * 0.09;
      const s = 0.75 + rand(i + 77) * 0.4;
      m.compose(new THREE.Vector3(x, yy, z), q, new THREE.Vector3(s, s * 1.18, s));
      balls.current!.setMatrixAt(i, m);
      const len = 0.8 + rand(i + 33) * 2.2;
      m.compose(new THREE.Vector3(x, yy - 0.8 * s - len / 2, z), q, new THREE.Vector3(1, len, 1));
      strings.current!.setMatrixAt(i, m);
    }
    for (const r of [balls, strings]) {
      r.current!.count = count;
      r.current!.instanceMatrix.needsUpdate = true;
      r.current!.computeBoundingSphere();
    }
  }, [frame, count, w, d, y]);
  return (
    <group>
      <instancedMesh ref={balls} args={[undefined, undefined, 360]} frustumCulled={false}>
        <sphereGeometry args={[0.72, 20, 14]} />
        <meshStandardMaterial color="#1d1d2b" roughness={0.12} metalness={0.45} emissive="#07060f" envMapIntensity={2.2} onBeforeCompile={rimGlow} customProgramCacheKey={() => 'rim'} />
      </instancedMesh>
      <instancedMesh ref={strings} args={[undefined, undefined, 360]} frustumCulled={false}>
        <cylinderGeometry args={[0.009, 0.009, 1, 4]} />
        <meshStandardMaterial color="#3d3d4c" />
      </instancedMesh>
    </group>
  );
};

export const Scissors: React.FC<{p: V3; rot?: V3; k?: number; open?: number}> = ({p, rot, k = 1, open = 0.35}) => (
  <group position={p} rotation={rot} scale={k}>
    {[1, -1].map((s) => (
      <group key={s} rotation={[0, s * open, 0]}>
        <B s={[0.13, 0.06, 0.95]} c="#dfe6ee" p={[0, s * 0.03, 0.45]} metal={0.7} rough={0.25} r={0.02} />
        <mesh position={[s * 0.1, s * 0.03, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.18, 0.062, 8, 18]} />
          <meshStandardMaterial color="#e53935" roughness={0.4} />
        </mesh>
      </group>
    ))}
  </group>
);
