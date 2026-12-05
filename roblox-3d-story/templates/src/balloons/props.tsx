import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, canvasTex, Glow, Panel, rand, V3} from './kit';

export const Cloud: React.FC<{p: V3; k: number}> = ({p, k}) => (
  <group position={p} scale={k}>
    {[[0, 0, 0, 3.4], [3.2, -0.4, 0, 2.5], [-3.1, -0.5, 0.3, 2.3], [1.2, 1.4, 0, 2.3]].map((b, i) => (
      <mesh key={i} position={[b[0], b[1], b[2]]} scale={[1, 0.62, 0.8]}>
        <icosahedronGeometry args={[b[3], 2]} />
        <meshStandardMaterial color="#fff4e8" emissive="#c9a58f" emissiveIntensity={0.45} fog={false} roughness={1} />
      </mesh>
    ))}
  </group>
);

export const Flowers: React.FC<{p: V3; seed: number}> = ({p, seed}) => (
  <group position={p}>
    {Array.from({length: 7}, (_, i) => (
      <group key={i} position={[(rand(seed * 9 + i) - 0.5) * 0.8, 0, (i - 3) * 0.55]}>
        <B s={[0.08, 0.5, 0.08]} c="#3f8f35" p={[0, 0.25, 0]} noShadow />
        <B s={[0.3, 0.2, 0.3]} c={['#ff5c7a', '#ffd23f', '#ffffff', '#b57bff'][(seed + i) % 4]} p={[0, 0.55, 0]} r={0.1} noShadow />
      </group>
    ))}
  </group>
);

export const Shelf: React.FC<{p: V3; seed: number}> = ({p, seed}) => (
  <group position={p}>
    <B s={[3.2, 0.18, 0.8]} c="#8a5c3a" />
    {Array.from({length: 8}, (_, i) => {
      const h = 0.55 + rand(seed + i) * 0.55;
      return <B key={i} s={[0.24 + rand(seed + i + 30) * 0.12, h, 0.55]} c={['#d9534f', '#5bc0de', '#f0ad4e', '#5cb85c', '#8e6cc8'][(seed + i) % 5]} p={[-1.35 + i * 0.36, h / 2 + 0.09, 0]} r={0.03} />;
    })}
  </group>
);

export const Rug: React.FC<{p: V3; w: number; d: number; color: string}> = ({p, w, d, color}) => (
  <group position={p}>
    <B s={[w, 0.04, d]} c="#e8d9bd" noShadow />
    <B s={[w - 0.5, 0.05, d - 0.5]} c={color} noShadow />
    <B s={[w - 1.8, 0.06, d - 1.8]} c="#e8d9bd" noShadow />
    <B s={[w - 2.1, 0.07, d - 2.1]} c={color} noShadow />
  </group>
);

export const Poster: React.FC<{p: V3; text: string; color: string}> = ({p, text, color}) => (
  <Panel id={'poster' + text} w={2.4} h={3} p={p} draw={(c) => {
    c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, 512, 640);
    c.fillStyle = color; c.fillRect(30, 30, 452, 580);
    c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(256, 250, 110, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 96px "Arial Black"'; c.fillText(text, 256, 520);
  }} />
);

const brickCache: Record<string, THREE.Texture> = {};
export const Bricks: React.FC<{p: V3; w: number; h: number; rot?: V3}> = ({p, w, h, rot}) => {
  const tex = useMemo(() => {
    return (brickCache[w + 'x' + h] ??= (() => {
      const t = canvasTex(1024, 1024, (c) => {
        c.fillStyle = '#4a4458'; c.fillRect(0, 0, 1024, 1024);
        for (let y = 0; y < 16; y++)
          for (let x = -1; x < 9; x++) {
            const v = rand(y * 31 + x + 5);
            c.fillStyle = `rgb(${104 + v * 34},${80 + v * 22},${98 + v * 22})`;
            c.fillRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56);
          }
      });
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(w / 10, h / 9);
      return t;
    })());
  }, [w, h]);
  return (
    <mesh position={p} rotation={rot} receiveShadow>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} bumpMap={tex} bumpScale={2} roughness={0.95} />
    </mesh>
  );
};

/** Slow floating dust that catches the light. */
export const Motes: React.FC<{frame: number; p: V3; s: V3; color: string; n: number}> = ({frame, p, s, color, n}) => (
  <group position={p}>
    {Array.from({length: n}, (_, i) => (
      <Glow key={i} color={color} size={0.07 + rand(i + 4) * 0.1} o={0.35 + 0.35 * Math.sin(frame * 0.05 + i)}
        p={[(rand(i) - 0.5) * s[0] + Math.sin(frame * 0.01 + i) * 0.5, ((rand(i + 100) + frame * 0.0006 * (0.5 + rand(i + 7))) % 1 - 0.5) * s[1], (rand(i + 200) - 0.5) * s[2]]} />
    ))}
  </group>
);
