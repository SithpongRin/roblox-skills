import React, {useMemo} from 'react';
import {B, canvasTex, rand} from './kit';

const cache: Record<string, ReturnType<typeof canvasTex>> = {};
/** Printed detail on the front of each shirt. */
export const Decal: React.FC<{who: string}> = ({who}) => {
  const tex = useMemo(() => (cache[who] ??= canvasTex(512, 480, (c) => {
    c.lineCap = 'round';
    const stitch = () => { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 5; c.setLineDash([14, 12]); c.strokeRect(22, 22, 468, 436); c.setLineDash([]); };
    stitch();
    if (who === 'me') {
      c.fillStyle = '#ffe14d'; c.beginPath();
      [[280, 70], [160, 270], [250, 270], [200, 420], [360, 200], [265, 200], [330, 70]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.fill(); c.strokeStyle = '#7a2310'; c.lineWidth = 12; c.closePath(); c.stroke();
    } else if (who === 'dad') {
      c.strokeStyle = '#7fc7b6'; c.lineWidth = 16; for (const y of [130, 175]) { c.beginPath(); for (let x = 30; x <= 480; x += 30) c.lineTo(x, y + ((x / 30) % 2) * 22); c.stroke(); }
      c.strokeStyle = '#163b35'; c.lineWidth = 9; c.strokeRect(120, 270, 272, 120); c.beginPath(); c.moveTo(256, 40); c.lineTo(256, 110); c.stroke();
    } else if (who === 'mom' || who === 'npcB') {
      c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(256 + Math.cos(i) * 62, 220 + Math.sin(i) * 62, 42, 0, 7); c.fill(); }
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(256, 220, 44, 0, 7); c.fill();
    } else {
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 14; c.beginPath(); c.moveTo(256, 30); c.lineTo(256, 450); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; for (const y of [110, 220, 330]) { c.beginPath(); c.arc(292, y, 17, 0, 7); c.fill(); }
      c.strokeRect(80, 120, 110, 100);
    }
  })), [who]);
  return (
    <mesh position={[0, 2.14, 0.428]}>
      <planeGeometry args={[1.36, 1.24]} />
      <meshStandardMaterial map={tex} transparent roughness={0.8} />
    </mesh>
  );
};

/** Chunky locks so hair is not one smooth cap. */
export const HairTufts: React.FC<{style: string; color: string}> = ({style, color}) => (
  <group>
    {Array.from({length: 22}, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const front = Math.cos(a) > 0.55;
      const top = i % 3 === 0;
      const s = 0.27 + rand(i + style.length) * 0.13;
      return (
        <B key={i} s={[s, s * 0.8, s]} c={color} r={s * 0.34}
          p={[Math.sin(a) * (top ? 0.3 : 0.56), (top ? 0.76 : front ? 0.6 : 0.46) + rand(i) * 0.06, Math.cos(a) * (top ? 0.28 : 0.52) - 0.04]}
          rot={[rand(i + 2) * 0.6, a, rand(i + 5) * 0.6 - 0.3]} />
      );
    })}
  </group>
);
