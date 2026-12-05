import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, canvasTex, Glow, rand, V3} from './kit';

const cache: Record<string, THREE.Texture> = {};
const tiled = (key: string, rx: number, ry: number, draw: (c: CanvasRenderingContext2D) => void) =>
  (cache[key] ??= (() => {
    const t = canvasTex(512, 512, draw);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  })());

export const WoodFloor: React.FC<{w: number; d: number; base: string; line: string}> = ({w, d, base, line}) => {
  const tex = useMemo(() => tiled('wood' + base + w, w / 6, d / 6, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 6; x++) {
      c.fillStyle = `rgba(${rand(x) > 0.5 ? '255,230,200' : '40,15,5'},${0.06 + rand(x + 3) * 0.1})`;
      c.fillRect(x * 85.33, 0, 85.33, 512);
      c.fillStyle = line; c.fillRect(x * 85.33, 0, 4, 512); c.fillRect(x * 85.33, rand(x + 9) * 480, 85, 4);
      c.strokeStyle = 'rgba(60,25,10,.22)'; c.lineWidth = 2;
      for (let i = 0; i < 5; i++) { c.beginPath(); const u = x * 85 + 10 + rand(x * 9 + i) * 65; c.moveTo(u, 0); c.bezierCurveTo(u + 14, 170, u - 14, 340, u, 512); c.stroke(); }
    }
  }), [w, d, base, line]);
  return (
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={tex} roughness={0.45} />
    </mesh>
  );
};

export const WallPaper: React.FC<{w: number; d: number; h: number; base: string}> = ({w, d, h, base}) => {
  const make = (len: number) => tiled('paper' + base + len, len / 4, h / 4, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 8; x++) { c.fillStyle = 'rgba(255,255,255,.11)'; c.fillRect(x * 64 + 8, 0, 26, 512); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x * 64 + 46, 0, 3, 512); }
  });
  const back = useMemo(() => make(w), [w, h, base]);
  const side = useMemo(() => make(d), [d, h, base]);
  const wall = (len: number, tex: THREE.Texture, p: V3, ry: number) => (
    <mesh position={p} rotation={[0, ry, 0]} receiveShadow>
      <planeGeometry args={[len, h]} />
      <meshStandardMaterial map={tex} roughness={0.9} />
    </mesh>
  );
  return (
    <>
      {wall(w, back, [0, h / 2, -d / 2 + 0.01], 0)}
      {wall(d, side, [-w / 2 + 0.01, h / 2, 0], Math.PI / 2)}
      {wall(d, side, [w / 2 - 0.01, h / 2, 0], -Math.PI / 2)}
    </>
  );
};

export const StreetLamp: React.FC<{p: V3; side: number}> = ({p, side}) => (
  <group position={p}>
    <B s={[0.18, 5.6, 0.18]} c="#2c3140" p={[0, 2.8, 0]} />
    <B s={[1.1, 0.16, 0.16]} c="#2c3140" p={[-side * 0.5, 5.55, 0]} />
    <B s={[0.55, 0.35, 0.4]} c="#2c3140" p={[-side * 1, 5.4, 0]} />
    <B s={[0.4, 0.12, 0.3]} c="#ffe6a8" p={[-side * 1, 5.18, 0]} glow={1.4} />
  </group>
);
export const Hydrant: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <B s={[0.5, 0.9, 0.5]} c="#d7342c" p={[0, 0.45, 0]} r={0.22} rough={0.35} />
    <B s={[0.85, 0.22, 0.24]} c="#b92b24" p={[0, 0.55, 0]} r={0.1} />
    <B s={[0.34, 0.25, 0.34]} c="#e8453b" p={[0, 1, 0]} r={0.15} />
  </group>
);
export const PostBox: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <B s={[0.18, 1.4, 0.18]} c="#6b4a33" p={[0, 0.7, 0]} />
    <B s={[0.7, 0.65, 1]} c="#2f62c9" p={[0, 1.65, 0]} r={0.3} />
    <B s={[0.07, 0.6, 0.12]} c="#e5392f" p={[0.4, 1.95, -0.2]} />
  </group>
);
export const Plant: React.FC<{p: V3; k: number}> = ({p, k}) => (
  <group position={p} scale={k}>
    <B s={[0.8, 0.75, 0.8]} c="#c8623c" p={[0, 0.38, 0]} r={0.16} />
    {Array.from({length: 14}, (_, i) => (
      <B key={i} s={[0.2, 0.75, 0.07]} c={i % 2 ? '#3f9a48' : '#5cb856'} r={0.03}
        p={[Math.sin(i * 2.4) * 0.28, 1 + rand(i) * 0.35, Math.cos(i * 2.4) * 0.28]} rot={[Math.cos(i * 2.4) * 0.6, i, -Math.sin(i * 2.4) * 0.6]} />
    ))}
  </group>
);
export const Curtains: React.FC<{p: V3; w: number; h: number; color: string}> = ({p, w, h, color}) => (
  <group position={p}>
    <B s={[w + 1.5, 0.14, 0.14]} c="#6b4a33" p={[0, h / 2 + 0.45, 0.1]} />
    {[-1, 1].map((s) => [0, 1, 2].map((i) => (
      <B key={`${s}${i}`} s={[0.3, h + 0.8, 0.26 - i * 0.03]} c={color} p={[s * (w / 2 + 0.12 + i * 0.24), 0, 0.1 + (i % 2) * 0.1]} r={0.12} />
    )))}
  </group>
);
export const Pendant: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <B s={[0.05, 3.4, 0.05]} c="#333" p={[0, 1.9, 0]} noShadow />
    <mesh>
      <coneGeometry args={[0.9, 0.65, 24, 1, true]} />
      <meshStandardMaterial color="#e8b54a" side={THREE.DoubleSide} emissive="#6a4410" />
    </mesh>
    <mesh position={[0, -0.2, 0]}>
      <sphereGeometry args={[0.22, 16, 12]} />
      <meshBasicMaterial color="#fff3cf" />
    </mesh>
    <Glow p={[0, -0.4, 0]} size={2.4} color="#ffcf7a" o={0.35} />
    <pointLight position={[0, -0.8, 0]} color="#ffcf8a" intensity={14} distance={10} />
  </group>
);
export const Lamp: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <B s={[0.45, 0.16, 0.45]} c="#c9a24a" p={[0, 0.08, 0]} />
    <B s={[0.1, 0.7, 0.1]} c="#c9a24a" p={[0, 0.45, 0]} />
    <mesh position={[0, 1.05, 0]}>
      <cylinderGeometry args={[0.34, 0.55, 0.65, 24, 1, true]} />
      <meshStandardMaterial color="#ffdca0" emissive="#ff9d3c" emissiveIntensity={1.1} side={THREE.DoubleSide} />
    </mesh>
    <Glow p={[0, 1.1, 0.5]} size={2.2} color="#ffab55" o={0.2} />
    <pointLight position={[-0.2, 1.8, 1.4]} color="#ffa24d" intensity={15} distance={13} />
  </group>
);
export const Tyres: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[rand(i) * 0.2, 0.3 + i * 0.56, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.85, 0.29, 14, 28]} />
        <meshStandardMaterial color="#17161c" roughness={0.65} />
      </mesh>
    ))}
  </group>
);
export const Cans: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[(i - 2) * 0.72, 0.42, rand(i) * 0.4]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.7 + rand(i + 3) * 0.2, 20]} />
        <meshStandardMaterial color={['#d9534f', '#e6b422', '#3f8fd0', '#7ac06a', '#c9c9d4'][i]} metalness={0.55} roughness={0.3} />
      </mesh>
    ))}
  </group>
);
