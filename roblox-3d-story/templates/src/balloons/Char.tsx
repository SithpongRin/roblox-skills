import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {B, BALLOON, BalloonBody, canvasTex, Rod, V3} from './kit';
import {Decal, HairTufts} from './details';

export type Face = 'smile' | 'happy' | 'neutral' | 'tired' | 'sad' | 'shock' | 'scared' | 'brave' | 'talk';
export type Who = 'me' | 'dad' | 'mom' | 'teacher' | 'npcA' | 'npcB' | 'npcC';

type Skin = {skin: string; shirt: string; accent: string; pants: string; shoes: string; hair: string; style: 'boy' | 'dad' | 'mom' | 'bun'; long: boolean; scale: number; glasses?: boolean};

const SKINS: Record<Who, Skin> = {
  me: {skin: '#ffd04a', shirt: '#ff5a36', accent: '#ffe6c7', pants: '#2b4f9e', shoes: '#f5f5f5', hair: '#3a2418', style: 'boy', long: false, scale: 0.76},
  dad: {skin: '#ffc94a', shirt: '#2f6f6a', accent: '#245853', pants: '#3b3f52', shoes: '#4a3428', hair: '#241a15', style: 'dad', long: true, scale: 1.04},
  mom: {skin: '#ffcf55', shirt: '#e0559b', accent: '#fff0f6', pants: '#45558f', shoes: '#ffffff', hair: '#6b3a22', style: 'mom', long: false, scale: 0.97},
  teacher: {skin: '#e8ac72', shirt: '#6c4ab6', accent: '#f1e9ff', pants: '#38314d', shoes: '#222222', hair: '#b9bcc6', style: 'bun', long: true, scale: 0.98, glasses: true},
  npcA: {skin: '#c98a5a', shirt: '#35a853', accent: '#d9f7df', pants: '#37474f', shoes: '#eeeeee', hair: '#1b1411', style: 'dad', long: false, scale: 0.95},
  npcB: {skin: '#ffd9a0', shirt: '#f4b400', accent: '#fff3c4', pants: '#6d4c41', shoes: '#333333', hair: '#a8571d', style: 'mom', long: false, scale: 0.9},
  npcC: {skin: '#f2bd7c', shirt: '#4285f4', accent: '#dbe8ff', pants: '#263238', shoes: '#dddddd', hair: '#2d1e16', style: 'boy', long: false, scale: 0.72},
};

const faceTex: Record<string, THREE.Texture> = {};
const faceTexture = (face: Face, glasses?: boolean) =>
  (faceTex[face + glasses] ??= canvasTex(256, 256, (c) => {
    const ink = '#1c1210';
    c.fillStyle = c.strokeStyle = ink;
    c.lineCap = 'round';
    const line = (w: number, f: () => void) => {
      c.lineWidth = w;
      c.beginPath();
      f();
      c.stroke();
    };
    const oval = (x: number, y: number, rx: number, ry: number, col = ink) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    };
    for (const [x, side] of [[82, -1], [174, 1]] as const) {
      if (face === 'happy') line(12, () => c.arc(x, 116, 21, Math.PI * 1.12, Math.PI * 1.88));
      else if (face === 'shock' || face === 'scared') {
        oval(x, 108, 25, 30, '#fff');
        line(5, () => c.ellipse(x, 108, 25, 30, 0, 0, Math.PI * 2));
        oval(x, 110, face === 'shock' ? 9 : 13, face === 'shock' ? 11 : 16);
      } else {
        oval(x, 108, 15, face === 'tired' ? 13 : 23);
        oval(x - 5, face === 'tired' ? 104 : 98, 5, 6, '#fff');
        if (face === 'tired') {
          line(8, () => { c.moveTo(x - 24, 94); c.lineTo(x + 24, 94 + 4); });
          c.strokeStyle = 'rgba(120,50,80,.5)';
          line(7, () => c.arc(x, 118, 22, Math.PI * 0.2, Math.PI * 0.8));
          c.strokeStyle = ink;
        }
      }
      // brows
      const inner = face === 'sad' || face === 'scared' ? -14 : face === 'brave' ? 10 : 0;
      line(9, () => { c.moveTo(x + side * 24, 62 - (inner < 0 ? -4 : 0)); c.lineTo(x - side * 18, 62 + inner); });
    }
    c.strokeStyle = ink;
    if (face === 'happy') {
      c.fillStyle = ink;
      c.beginPath();
      c.arc(128, 158, 46, 0, Math.PI);
      c.fill();
      oval(128, 190, 24, 11, '#ff7a85');
    } else if (face === 'shock') oval(128, 184, 22, 30);
    else if (face === 'scared') line(10, () => { c.moveTo(94, 188); c.quadraticCurveTo(112, 166, 128, 184); c.quadraticCurveTo(144, 200, 164, 176); });
    else if (face === 'sad') line(10, () => c.arc(128, 214, 38, Math.PI * 1.22, Math.PI * 1.78));
    else if (face === 'neutral') line(10, () => { c.moveTo(104, 180); c.lineTo(152, 180); });
    else if (face === 'talk') oval(128, 180, 22, 15);
    else if (face === 'tired') line(10, () => { c.moveTo(106, 184); c.quadraticCurveTo(128, 175, 150, 186); });
    else line(11, () => c.arc(128, 132, 54, Math.PI * 0.22, Math.PI * 0.78));
    if (face === 'sad' || face === 'brave') {
      oval(66, 150, 7, 13, '#8fd4ff');
    }
    if (face === 'smile' || face === 'happy') for (const x of [50, 206]) oval(x, 152, 17, 10, 'rgba(255,90,80,.35)');
    if (glasses) {
      c.strokeStyle = '#2a2233';
      for (const x of [82, 174]) line(8, () => c.rect(x - 36, 78, 72, 58));
      line(8, () => { c.moveTo(118, 100); c.lineTo(138, 100); });
    }
  }));

const Hair: React.FC<{k: Skin}> = ({k}) => {
  const c = k.hair;
  const top = <B s={[1.34, 0.38, 1.3]} c={c} p={[0, 0.55, -0.02]} r={0.18} />;
  if (k.style === 'dad')
    return (
      <>
        {top}
        <B s={[1.3, 0.75, 0.3]} c={c} p={[0, 0.2, -0.54]} r={0.12} />
        <B s={[1.0, 0.24, 0.45]} c={c} p={[0.1, 0.7, 0.34]} r={0.12} rot={[0, 0, -0.08]} />
      </>
    );
  if (k.style === 'boy')
    return (
      <>
        {top}
        <B s={[1.32, 0.85, 0.34]} c={c} p={[0, 0.14, -0.52]} r={0.15} />
        {[-0.45, -0.1, 0.26, 0.55].map((x, i) => (
          <B key={x} s={[0.42, 0.32, 0.42]} c={c} p={[x, 0.68 - (i % 2) * 0.06, 0.36]} r={0.15} rot={[0.2, 0.3 * i, -0.25 + i * 0.17]} />
        ))}
      </>
    );
  return (
    <>
      {top}
      <B s={[1.36, k.style === 'mom' ? 1.6 : 0.9, 0.36]} c={c} p={[0, k.style === 'mom' ? -0.2 : 0.14, -0.54]} r={0.17} />
      {[-0.64, 0.64].map((x) => (
        <B key={x} s={[0.2, k.style === 'mom' ? 1.15 : 0.7, 0.85]} c={c} p={[x, k.style === 'mom' ? -0.02 : 0.2, -0.12]} r={0.1} />
      ))}
      <B s={[0.7, 0.2, 0.3]} c={c} p={[-0.25, 0.48, 0.56]} r={0.1} rot={[0, 0, 0.22]} />
      {k.style === 'bun' ? <B s={[0.62, 0.55, 0.55]} c={c} p={[0, 0.75, -0.45]} r={0.27} /> : null}
    </>
  );
};

export type Arm = [number, number]; // [forward swing (negative = up/forward), outward]
export type Balloon = {c: keyof typeof BALLOON; hand?: 'l' | 'r'; len?: number; dx?: number; dz?: number; k?: number};

export type CharProps = {
  who: Who; p: V3; yaw?: number; face?: Face; frame: number;
  l?: Arm; r?: Arm; walk?: boolean; sit?: boolean; head?: V3;
  balloons?: Balloon[]; marks?: boolean; hold?: 'scissors' | 'torch';
  /** hand targets in character space (before yaw and scale): that arm bends at the elbow to reach it */
  ik?: {l?: V3; r?: V3};
  /** upper-body pitch around the hips (positive = lean forward) */
  lean?: number;
  /** props drawn in character space */
  children?: React.ReactNode;
};

const SHOULDER = 2.75;
const HIP = 1.38;
const UPPER = 0.68;
const FORE = 0.72;
const DOWN = new THREE.Vector3(0, -1, 0);

/** Two-bone IK: where the elbow and hand go so an arm from `s` reaches towards `t`. */
const solveArm = (s: THREE.Vector3, t: THREE.Vector3, sx: number) => {
  const dir = t.clone().sub(s);
  const d = Math.max(0.3, Math.min(dir.length(), UPPER + FORE - 0.002));
  dir.normalize();
  const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
  const pole = new THREE.Vector3(sx * 0.9, -0.55, -0.35);
  pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  const elbow = s.clone().addScaledVector(dir, a).addScaledVector(pole, h);
  const hand = s.clone().addScaledVector(dir, d);
  return {
    elbow,
    upper: new THREE.Quaternion().setFromUnitVectors(DOWN, elbow.clone().sub(s).normalize()),
    fore: new THREE.Quaternion().setFromUnitVectors(DOWN, hand.sub(elbow).normalize()),
  };
};

const BentArm: React.FC<{k: Skin; sx: number; target: V3; marks?: boolean}> = ({k, sx, target, marks}) => {
  const s = new THREE.Vector3(sx * 1.18, SHOULDER, 0);
  const j = solveArm(s, new THREE.Vector3(...target), sx);
  return (
    <>
      <group position={s} quaternion={j.upper}>
        <B s={[0.7, k.long ? UPPER + 0.24 : 0.58, 0.76]} c={k.shirt} p={[0, k.long ? -UPPER / 2 : -0.18, 0]} r={0.14} />
        {k.long ? null : <B s={[0.64, 0.34, 0.7]} c={k.skin} p={[0, -UPPER + 0.1, 0]} r={0.12} />}
      </group>
      <group position={j.elbow} quaternion={j.fore}>
        <B s={[0.66, k.long ? 0.56 : 0.9, 0.72]} c={k.long ? k.shirt : k.skin} p={[0, k.long ? -0.2 : -0.36, 0]} r={0.14} />
        <B s={[0.6, 0.36, 0.64]} c={k.skin} p={[0, -FORE + 0.1, 0]} r={0.13} />
        {marks ? [0.4, 0.48, 0.57].map((y) => <B key={y} s={[0.63, 0.035, 0.67]} c="#d7263d" p={[0, -y, 0]} r={0.01} />) : null}
      </group>
    </>
  );
};

export const Char: React.FC<CharProps> = ({who, p, yaw = 0, face = 'smile', frame, l, r, walk, sit, head = [0, 0, 0], balloons = [], marks, hold, ik, lean = 0, children}) => {
  const k = SKINS[who];
  const headGeo = useMemo(() => new RoundedBoxGeometry(1.22, 1.17, 1.17, 5, 0.34), []);
  const w = walk ? Math.sin(frame * 0.42) : 0;
  const idle = Math.sin(frame * 0.07) * 0.035;
  const arms: Record<'l' | 'r', Arm> = {l: l ?? [-w * 0.7 + idle, 0.05], r: r ?? [w * 0.7 - idle, 0.05]};
  const blink = (frame + who.length * 31) % 97 < 4 && (face === 'smile' || face === 'neutral');
  const drop = sit ? -0.55 : 0;
  const bob = walk ? Math.abs(Math.cos(frame * 0.42)) * 0.1 : Math.sin(frame * 0.07) * 0.015;

  const hand = (side: 'l' | 'r'): V3 => {
    const sx = side === 'l' ? -1 : 1;
    const v = new THREE.Vector3(0, -1.3, 0).applyEuler(new THREE.Euler(arms[side][0], 0, sx * arms[side][1]));
    v.add(new THREE.Vector3(sx * 1.18, SHOULDER + drop + bob, 0));
    v.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiplyScalar(k.scale);
    return [v.x, v.y, v.z];
  };

  return (
    <group position={p}>
      <group rotation={[0, yaw, 0]} scale={k.scale}>
        {[-0.41, 0.41].map((x, i) => (
          <group key={x} position={[x, 1.38 + drop, 0]} rotation={[sit ? -1.5 : (i ? -w : w) * 0.75, 0, 0]}>
            <B s={[0.76, 1.12, 0.76]} c={k.pants} p={[0, -0.44, 0]} />
            <B s={[0.8, 0.36, 0.92]} c={k.shoes} p={[0, -1.16, 0.08]} r={0.12} />
            <B s={[0.82, 0.1, 0.94]} c="#6e6560" p={[0, -1.34, 0.08]} r={0.05} />
            <B s={[0.83, 0.07, 0.5]} c={k.shirt} p={[0, -1.13, 0.14]} r={0.02} />
            {[0.28, 0.42].map((z) => <B key={z} s={[0.4, 0.035, 0.06]} c="#3a3a44" p={[0, -0.97, z]} r={0.01} />)}
            <B s={[0.79, 0.12, 0.79]} c={k.pants} p={[0, -0.9, 0]} r={0.03} />
            <B s={[0.34, 0.36, 0.03]} c={k.pants} p={[0, -0.28, 0.385]} r={0.01} />
          </group>
        ))}
        <group position={[0, drop + bob + HIP, 0]} rotation={[lean, 0, 0]}>
        <group position={[0, -HIP, 0]}>
          <B s={[1.62, 1.55, 0.84]} c={k.shirt} p={[0, 2.15, 0]} r={0.13} />
          <B s={[0.62, 0.17, 0.87]} c={k.accent} p={[0, 2.85, 0]} />
          <B s={[0.42, 0.2, 0.42]} c={k.skin} p={[0, 2.98, 0]} />
          <B s={[1.66, 0.17, 0.88]} c="#2b2530" p={[0, 1.42, 0]} r={0.03} />
          <B s={[0.24, 0.16, 0.05]} c="#e8c25a" p={[0, 1.42, 0.45]} r={0.02} metal={0.6} rough={0.3} />
          <Decal who={who} />
          {who === 'me' ? <B s={[1.65, 0.2, 0.87]} c={k.accent} p={[0, 2.3, 0]} r={0.03} /> : null}
          {who === 'mom' || who === 'teacher' ? <B s={[1.66, 0.22, 0.88]} c={k.accent} p={[0, 1.52, 0]} r={0.03} /> : null}
          {(['l', 'r'] as const).map((side) => {
            const sx = side === 'l' ? -1 : 1;
            const goal = ik?.[side];
            if (goal) {
              // character space -> leaning torso space
              const t = new THREE.Vector3(goal[0], goal[1] - drop - bob - HIP, goal[2]).applyAxisAngle(new THREE.Vector3(1, 0, 0), -lean);
              return <BentArm key={side} k={k} sx={sx} target={[t.x, t.y + HIP, t.z]} marks={marks} />;
            }
            return (
              <group key={side} position={[sx * 1.18, SHOULDER, 0]} rotation={[arms[side][0], 0, sx * arms[side][1]]}>
                <B s={[0.7, k.long ? 1.2 : 0.66, 0.78]} c={k.shirt} p={[0, k.long ? -0.48 : -0.21, 0]} />
                <B s={[0.66, k.long ? 0.34 : 0.9, 0.72]} c={k.skin} p={[0, k.long ? -1.23 : -0.95, 0]} />
                {marks ? [-1.09, -1.17, -1.27].map((y) => <B key={y} s={[0.69, 0.035, 0.75]} c="#d7263d" p={[0, y, 0]} r={0.01} />) : null}
                {side === 'r' && hold === 'scissors' ? (
                  <group position={[0, -1.5, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
                    <B s={[0.12, 0.06, 0.8]} c="#dfe6ee" p={[0.06, 0, 0.35]} rot={[0, 0.22 + 0.2 * Math.abs(Math.sin(frame * 0.18)), 0]} metal={0.7} rough={0.2} />
                    <B s={[0.12, 0.06, 0.8]} c="#dfe6ee" p={[-0.06, 0, 0.35]} rot={[0, -0.22 - 0.2 * Math.abs(Math.sin(frame * 0.18)), 0]} metal={0.7} rough={0.2} />
                    <B s={[0.5, 0.12, 0.3]} c="#e53935" p={[0, 0, -0.1]} />
                  </group>
                ) : null}
                {side === 'r' && hold === 'torch' ? (
                  <group position={[0, -1.45, 0.1]}>
                    <B s={[0.3, 0.75, 0.3]} c="#455a64" />
                    <B s={[0.44, 0.18, 0.44]} c="#fff3b0" p={[0, -0.45, 0]} glow={2} />
                  </group>
                ) : null}
              </group>
            );
          })}
          <group position={[0, 3.52, 0]} rotation={[
            head[0] + Math.sin(frame * 0.05 + k.scale * 9) * 0.025 + (face === 'talk' ? Math.sin(frame * 0.7) * 0.06 : 0),
            head[1] + Math.sin(frame * 0.023 + k.scale * 17) * 0.07,
            head[2] + Math.sin(frame * 0.031 + k.scale * 5) * 0.03,
          ]}>
            <mesh geometry={headGeo} castShadow receiveShadow>
              <meshStandardMaterial color={k.skin} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.02, 0.592]} scale={[1, blink ? 0.9 : 1, 1]}>
              <planeGeometry args={[0.98, 0.98]} />
              <meshStandardMaterial map={faceTexture(blink ? 'happy' : face, k.glasses)} transparent roughness={0.6} />
            </mesh>
            <Hair k={k} />
            <HairTufts style={k.style} color={k.hair} />
          </group>
        </group>
        </group>
        {children}
      </group>
      {balloons.map((b, i) => {
        const h = hand(b.hand ?? 'l');
        const grow = b.k ?? 1;
        if (grow <= 0.01) return null;
        const len = (b.len ?? 3.2) * Math.min(1, 0.35 + grow * 0.65);
        const top: V3 = [
          h[0] + (b.dx ?? (b.hand === 'r' ? 0.5 : -0.5)) + Math.sin(frame * 0.045 + i * 2) * 0.16,
          h[1] + len + Math.sin(frame * 0.06 + i) * 0.07,
          h[2] + (b.dz ?? -0.2) + Math.cos(frame * 0.038 + i) * 0.12,
        ];
        return (
          <group key={i}>
            <Rod a={h} b={[top[0], top[1] - 0.85 * grow, top[2]]} c={b.c === 'black' ? '#8a8a99' : '#e8e8ee'} w={0.018} />
            <BalloonBody p={top} c={BALLOON[b.c]} k={grow} />
            <B s={[0.5, 0.1, 0.5]} c="#c62828" p={h} />
          </group>
        );
      })}
    </group>
  );
};
