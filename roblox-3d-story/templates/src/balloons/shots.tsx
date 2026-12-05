import React from 'react';
import {Char} from './Char';
import {BED_CUTS, Cutter, GARAGE_CUTS, MacroSnip, MACRO_CUTS} from './cut';
import {B, BalloonBody, BalloonCloud, Glow, V3} from './kit';
import {Bedroom, Garage, GarageDoor, Hall, Kitchen, School, Stairs, Street, Torch} from './sets';
import {at, FPS} from './timing';

/** f: global frame, t: 0..1 through the shot, now: seconds */
export type Ctx = {f: number; t: number; now: number};
type Key = [V3, V3]; // camera position, look-at
export type Shot = {
  start: number; from: Key; to: Key; fov?: number; focus?: number; fade?: 'black' | 'white'; view: (c: Ctx) => React.ReactNode;
  /** end fov, for zooms and dolly-zooms */
  fovTo?: number;
  /** degrees the camera swings around the look-at point, [start, end] */
  orbit?: [number, number];
  /** dutch angle in radians, [start, end] */
  roll?: [number, number];
  /** 'out' = fast start, long settle (reveals) */
  ease?: 'out';
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 before time s, springs to 1 with a small overshoot. */
const pop = (now: number, s: number) => {
  const x = (now - s) * 3;
  return x <= 0 ? 0 : 1 - Math.exp(-3.2 * x) * Math.cos(5.5 * x);
};
const ramp = (now: number, a: number, b: number) => {
  const x = clamp((now - a) / (b - a));
  return x * x * (3 - 2 * x);
};

// ---------- town ----------
const Walkers: React.FC<{c: Ctx; born?: number}> = ({c, born = -10}) => {
  const z = (base: number, v: number) => base + (c.now * v) % 14;
  return (
    <>
      <Char who="npcA" p={[-6.6, 0.15, z(-16, 1.3)]} walk frame={c.f} balloons={[{c: 'white', hand: 'r', k: pop(c.now, born)}]} />
      <Char who="npcB" p={[6.6, 0.15, 2 - ((c.now * 1.1) % 14)]} yaw={Math.PI} walk frame={c.f + 9} balloons={[{c: 'blue', k: pop(c.now, born + 0.25)}]} />
      <Char who="npcC" p={[-7.6, 0.15, z(-28, 1.6)]} walk frame={c.f + 4} balloons={[{c: 'white', k: pop(c.now, born + 0.5)}, {c: 'white', hand: 'r', k: pop(c.now, born + 0.65)}]} />
      <Char who="teacher" p={[7.4, 0.15, -20]} yaw={-0.5} frame={c.f} balloons={[{c: 'blue', k: pop(c.now, born + 0.4)}]} />
      <Char who="mom" p={[-7, 0.15, -34]} yaw={0.7} frame={c.f} balloons={[{c: 'white', k: pop(c.now, born + 0.55)}]} />
    </>
  );
};
const town = (extra: (c: Ctx) => React.ReactNode) => (c: Ctx) => (
  <>
    <Street frame={c.f} />
    {extra(c)}
  </>
);

// the girl-next-door lie demo on the sidewalk
const liar = (c: Ctx, color: 'white' | 'blue', born: number, face: 'talk' | 'shock' | 'neutral' = 'neutral') => (
  <Char who="npcB" p={[6.4, 0.15, -4]} yaw={-0.55} frame={c.f} face={c.now < born ? 'talk' : face} r={[-0.5 * ramp(c.now, born, born + 0.35), 0.05 + 0.45 * ramp(c.now, born, born + 0.35)]}
    balloons={[{c: color, hand: 'r', k: pop(c.now, born), len: 2.6}]} />
);

// ---------- dad in the garage ----------
const garageDad = (c: Ctx, o: {face?: 'tired' | 'sad' | 'talk' | 'shock' | 'happy'; up?: boolean; newBalloon?: number; look?: number; cut?: boolean}) => (
  <>
    <B s={[1.7, 0.75, 1.5]} c="#7a5636" p={[0, 0.4, 0]} />
    {o.cut === false || o.newBalloon !== undefined ? (
      <Char who="dad" p={[0, 0, 0.15]} sit marks frame={c.f} yaw={o.look ?? 0} face={o.face ?? 'tired'}
        head={[o.up ? -0.05 : 0.28, 0, 0]} l={o.newBalloon !== undefined ? [-1.5, 0.28] : [-1.15, -0.22]} r={[-1.05, -0.2]}
        balloons={o.newBalloon !== undefined ? [{c: 'black', hand: 'l', len: 2.1, k: o.newBalloon, dz: 0.3}] : []} />
    ) : (
      <Cutter who="dad" p={[0, 0, 0.15]} sit marks frame={c.f} now={c.now} cuts={GARAGE_CUTS} yaw={o.look ?? 0} face={o.face ?? 'tired'} />
    )}
  </>
);
const garage = (extra: (c: Ctx) => React.ReactNode, count = 330) => (c: Ctx) => (
  <>
    <Garage frame={c.f} />
    <BalloonCloud frame={c.f} count={count} w={18.5} d={16} y={11.8} />
    {extra(c)}
  </>
);
const me = (c: Ctx, p: V3, o: Partial<React.ComponentProps<typeof Char>> = {}) => <Char who="me" p={p} frame={c.f} {...o} />;

export const SHOTS: Shot[] = [
  // ===== 1. hook =====
  {start: 0, orbit: [-7, 4], from: [[1, 17, 24], [0, 3, -16]], to: [[0.5, 12, 13], [0, 3, -18]], fade: 'black', view: town((c) => <Walkers c={c} />)},
  {start: at(1), from: [[-0.5, 4.4, 6.5], [5.9, 3.7, -4]], to: [[1, 4.1, 4.5], [6, 3.8, -4]], fov: 50, view: town((c) => liar(c, 'white', at(2)))},
  {start: at(3), from: [[0.8, 3.3, 2.6], [5.8, 2.5, -4]], to: [[1.8, 3, 1.4], [5.7, 2.2, -4]], fov: 46, view: town((c) => liar(c, 'white', 0, 'shock'))},
  {start: at(4), from: [[0.5, 4.8, 3], [-6.2, 4.2, -9]], to: [[-0.8, 5, 1.2], [-6.3, 4.8, -9]], fov: 48, view: town((c) => <Char who="npcA" p={[-6.5, 0.15, -9]} yaw={0.7} frame={c.f} face="smile" balloons={[{c: 'white', hand: 'r', k: pop(c.now, at(4, 0.9))}]} />)},
  {start: at(5), from: [[0.5, 3.8, -6.5], [6.1, 4.1, -15]], to: [[1.6, 3.6, -8], [6.1, 4.5, -15]], fov: 50, view: town((c) => <Char who="teacher" p={[6.6, 0.15, -15]} yaw={-0.7} frame={c.f} face="neutral" l={c.now > at(5, 0.8) ? [-0.3, 0.35] : undefined} balloons={[{c: 'blue', k: pop(c.now, at(5, 0.8))}]} />)},
  {start: at(6), from: [[1.9, 4.4, 7.6], [-1.15, 3, 0.7]], to: [[0.6, 3.9, 5.4], [-1.25, 2.85, 0.9]], fov: 46, orbit: [10, -12], view: (c) => (
    <>
      <Bedroom frame={c.f} />
      <pointLight position={[1.5, 5, 2.5]} color="#ffc47a" intensity={26} distance={13} />
      <Cutter who="npcA" p={[-1, 0, 0.4]} yaw={0.2} frame={c.f} now={c.now} cuts={BED_CUTS} color="white" face="tired" />
    </>
  )},
  {start: at(8), from: [[0, 3, 8], [0, 7, -22]], to: [[0, 2, 4], [0, 15, -30]], fov: 58, view: town((c) => (
    <>
      <Walkers c={c} />
      <BalloonBody p={[0, 17 - ramp(c.now, at(8), at(9)) * 2, -40]} c="#15151c" k={0.5 + ramp(c.now, at(8, 0.4), at(9)) * 11} />
    </>
  ))},

  // ===== 2. normal life =====
  {start: at(9), from: [[0.6, 3.6, 8.4], [0, 2.4, 0]], to: [[0.2, 3.1, 6.2], [0, 2.5, 0]], fade: 'white', view: town((c) => me(c, [0, 0.1, 0], {face: 'happy', r: [-0.2, 2.5 + Math.sin(c.f * 0.35) * 0.25]}))},
  {start: at(10), from: [[-3, 4.6, 11], [0.2, 4, -2]], to: [[-1.6, 4.4, 10], [0.2, 4.2, -2]], fov: 50, view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="mom" p={[1, 0, -2.2]} frame={c.f} face={c.now > at(11) ? 'happy' : 'smile'} r={[-1.2, 0.15]} balloons={[0, 1, 2].map((i) => ({c: 'white' as const, k: pop(c.now, at(10, 0.9 + i * 0.22)), len: 3.1 + i * 0.4, dx: -1 + i * 0.9}))} />
      {me(c, [-2.6, 0, 3.4], {yaw: 2.6, face: 'smile', r: [-1.4, 0.2]})}
    </>
  )},
  {start: at(12), from: [[2.5, 4.2, 9], [0, 3.6, -4]], to: [[1.5, 4.6, 6.5], [-0.2, 4, -4]], fov: 50, view: (c) => (
    <>
      <School />
      <Char who="teacher" p={[-0.8, 0, -4.6]} yaw={0.15} frame={c.f} face={c.now > at(12, 1.2) ? 'neutral' : 'smile'} head={[0, -0.55 * ramp(c.now, at(12, 1.1), at(12, 1.6)), 0]} balloons={[{c: 'blue', len: 3}]} />
      <Char who="npcC" p={[-4.5, 0, 0]} yaw={2.7} sit frame={c.f} />
      {me(c, [4.4, 0, 0.2], {yaw: -2.6, sit: true})}
    </>
  )},
  {start: at(13), orbit: [-12, 8], from: [[0, 3.6, 12], [0, 4.4, 0]], to: [[0, 3.8, 9.5], [0, 4.8, 0]], view: town((c) => (
    <>
      <Char who="dad" p={[0.4, 0.1, 0]} frame={c.f} face="smile" l={[0, 0.06]} />
      {me(c, [-2.5, 0.1, 0.8], {yaw: 0.5, face: 'happy', r: [-0.3, 2.2], head: [-0.2, 0.35, 0]})}
    </>
  ))},
  {start: at(14), from: [[2, 4.8, 6.6], [0.4, 3.5, 0]], to: [[2.2, 5.4, 6], [0.4, 3.9, 0]], fov: 42, view: town((c) => (
    <>
      <Char who="dad" p={[0.4, 0.1, 0]} yaw={0.25} frame={c.f} face="happy" />
      <Glow p={[0.4, 5.6, -0.8]} size={7} color="#ffe29a" o={0.35 + ramp(c.now, at(15), at(15, 0.5)) * 0.2} />
    </>
  ))},
  {start: at(16), orbit: [10, -8], from: [[-4, 4.6, 8], [0, 3, 0]], to: [[-2.6, 4, 7], [0, 3, 0]], view: (c) => (
    <>
      <School />
      {me(c, [0.2, 0, 0], {yaw: -0.2, face: 'happy', l: [-0.4, 1.4 + Math.sin(c.f * 0.25) * 0.5], r: [-2.4, 0.5]})}
      <Char who="npcC" p={[-3, 0, -2]} yaw={0.9} frame={c.f} face="neutral" />
      <Char who="npcB" p={[3.1, 0, -2.2]} yaw={-0.9} frame={c.f} face="smile" balloons={[{c: 'white', hand: 'r'}]} />
    </>
  )},
  {start: at(18), from: [[5.5, 6.5, 10], [0, 3, -0.5]], to: [[3, 5.2, 9], [0, 3.2, -0.5]], fov: 48, fade: 'white', view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="dad" p={[0, 0, -2]} frame={c.f} face="happy" r={[-1.2 + Math.sin(c.f * 0.2) * 0.15, -0.15]} l={[-1.2, -0.15]} />
      {me(c, [-3.1, 0, 2.4], {sit: true, yaw: 2.2, face: 'happy', l: [-2.5, 0.5], r: [-2.5, 0.5]})}
    </>
  )},
  {start: at(20), from: [[1.2, 3.9, 6], [0.6, 2.8, -2]], to: [[2.2, 3.4, 4.6], [1, 2.4, -2]], fov: 40, view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="dad" p={[0, 0, -2]} frame={c.f} face={c.now > at(21) ? 'tired' : 'smile'} r={[-0.7, 0.45]} l={c.now > at(21) ? [-1.1, -0.5] : [0, 0.05]} />
      <Glow p={[-3.6, 5.6, -6]} size={6} color="#ffb347" o={c.now > at(21) ? 0.7 : 0} />
    </>
  )},
  {start: at(22), from: [[0, 5.4, 6], [0.6, 2.8, -6]], to: [[2.3, 3.9, -2.2], [2.3, 2.4, -6]], fov: 46, view: (c) => (
    <>
      <Hall />
      {me(c, [-3, 0, -2], {yaw: 2.5, face: 'neutral'})}
    </>
  )},
  {start: at(23), roll: [0, 0.07], from: [[1, 4.6, 7], [0, 3.4, 0]], to: [[0.4, 4.3, 5.4], [0, 3.6, 0]], fov: 42, view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="dad" p={[0, 0, -1.6]} frame={c.f} face="tired" head={[0.12 + 0.18 * ramp(c.now, at(23, 0.6), at(23, 1.8)), 0, 0.06]} r={[-2.4, -0.75]} />
    </>
  )},
  {start: at(24), from: [[-1.8, 4.5, 6.2], [0, 3.2, -0.6]], to: [[-1.4, 4.3, 5.4], [0, 3.3, -0.8]], fov: 44, view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="dad" p={[0.6, 0, -1.6]} yaw={-0.45} frame={c.f} face={c.now > at(27) ? 'happy' : c.f % 8 < 4 && c.now < at(26) ? 'talk' : 'tired'} r={[-1.35 * ramp(c.now, at(25), at(25, 0.4)), 0.06 - 0.41 * ramp(c.now, at(25), at(25, 0.4))]} />
      {me(c, [-2.3, 0, 0.2], {yaw: 1.35, head: [-0.25, 0, 0]})}
    </>
  )},

  // ===== 3. strange night =====
  {start: at(28), roll: [-0.13, -0.04], from: [[-3, 6.5, 6], [1, 2, -3]], to: [[-1.6, 5.2, 4.2], [1.2, 2.2, -3]], fov: 48, fade: 'black', view: (c) => (
    <>
      <Bedroom frame={c.f} />
      <pointLight position={[-2, 5, 2]} color="#aebcff" intensity={30} distance={14} />
      <group position={[1.2, c.now < at(29, 0.5) ? 2.1 : 1, c.now < at(29, 0.5) ? -0.7 : -3]} rotation={[c.now < at(29, 0.5) ? -Math.PI / 2 : 0, 0, 0]}>
        {me(c, [0, 0, 0], {sit: c.now >= at(29, 0.5), face: c.now < at(29, 0.5) ? 'happy' : 'shock'})}
      </group>
    </>
  )},
  ...[30, 31, 32].map((i, n): Shot => ({
    start: at(i), from: [[[-1.6, 1.2, 0.6][n], [4.4, 3.4, 5][n], [5.4, 4.6, 3.8][n]], [0, 1.65, 0]], to: [[[-1.2, 0.9, 0.4][n], [4, 3.1, 4.5][n], [4.6, 4, 3.2][n]], [0, 1.6, 0]], fov: 42 - n * 3,
    roll: ([[-0.14, -0.08], [0.16, 0.1], [-0.24, -0.16]] as [number, number][])[n],
    view: (c) => (
      <>
        <color attach="background" args={['#05050c']} />
        <hemisphereLight args={['#37457e', '#08070e', 0.4]} />
        <pointLight position={[2, 4, 3]} color="#ffb765" intensity={34} distance={14} />
        <MacroSnip now={c.now} t={MACRO_CUTS[n]} yaw={[1.75, -1.7, 2.2][n]} />
      </>
    ),
  })),
  {start: at(33), roll: [0.03, -0.02], from: [[0, 4, 15], [0, 3.5, -3]], to: [[0.3, 3.6, 10], [0.3, 3.2, -3]], view: (c) => <GarageDoor frame={c.f} open={0} bulge={0} />},
  {start: at(34), from: [[2.4, 3.8, 1.5], [4.9, 2.6, -4.9]], to: [[4, 3, -1], [5, 2.5, -4.9]], fov: 40, view: (c) => <Bedroom frame={c.f} />},
  {start: at(35), roll: [-0.08, 0.06], from: [[-1.5, 5, 13], [0, 5, -4]], to: [[0.8, 3.6, 11], [0, 3, -1]], view: (c) => {
    const k = ramp(c.now, at(35, 0.3), at(36));
    const p: V3 = [0, lerp(5, 1, k), lerp(-8.4, 0, k)];
    return (
      <>
        <Stairs />
        {me(c, p, {walk: true, face: 'scared', hold: 'torch', r: [-1.25, 0]})}
        <Torch from={[p[0] + 0.9, p[1] + 2.1, p[2] + 1]} to={[Math.sin(c.now * 2) * 2, p[1] - 2, p[2] + 9]} />
      </>
    );
  }},
  {start: at(36), roll: [0.04, 0.09], from: [[3.4, 4.2, 9], [0, 2.8, -2]], to: [[1.8, 3.4, 6], [0.8, 2.8, -3]], view: (c) => (
    <>
      <GarageDoor frame={c.f} open={0.14} bulge={ramp(c.now, at(38), at(38, 1.2)) * 0.35} />
      {me(c, [-1.4, 0, 2], {yaw: 2.75, face: 'scared', hold: 'torch', r: [-1.2, 0]})}
      <Torch from={[-0.5, 1.7, 1.1]} to={[1, 3, -3]} />
    </>
  )},
  {start: at(38), roll: [0.09, 0.15], from: [[1.6, 3.3, 4.4], [1.1, 3.2, -3]], to: [[1.4, 3.2, 2], [1.3, 3.3, -3.2]], fov: 44, view: (c) => <GarageDoor frame={c.f} open={0.17 + 0.05 * ramp(c.now, at(38), at(39))} bulge={0.4 + 0.6 * ramp(c.now, at(38, 0.4), at(39))} />},
  {start: at(39), from: [[0, 3.8, 11], [0, 3.4, -3]], to: [[0, 3.6, 7.5], [0, 3.8, -3]], view: (c) => {
    const k = ramp(c.now, at(39, 0.3), at(40));
    return (
      <>
        <GarageDoor frame={c.f} open={0.2 + 0.8 * k} bulge={1} />
        {me(c, [0.6, 0, -0.6 + 0.2 * k], {yaw: Math.PI, face: 'scared', l: [-1.5, 0.1], r: [-1.5, 0.1]})}
      </>
    );
  }},

  // ===== 4. discovery =====
  {start: at(40), from: [[0, 3.4, 9.6], [0, 3.2, -4]], to: [[0, 1.7, 11.6], [0, 9.4, -2]], fov: 56, fovTo: 66, ease: 'out', roll: [0.05, -0.03], fade: 'white', view: (c) => (
    <>
      <Garage frame={c.f} />
      <BalloonCloud frame={c.f} count={Math.round(60 + 270 * ramp(c.now, at(40), at(42)))} w={18.5} d={16} y={11.8} />
      {garageDad(c, {})}
    </>
  )},
  {start: at(42), from: [[0, 4.8, 10.6], [0, 8.2, -1]], to: [[0, 3.6, 9.4], [0, 7, -1]], fov: 60, orbit: [-34, 30], roll: [-0.1, 0.08], focus: 13, view: garage((c) => garageDad(c, {}))},
  {start: at(44), from: [[0.8, 8.8, 17], [0, 4.4, 0]], to: [[-0.3, 3.9, 10.4], [-0.1, 2.7, 0]], fov: 48, orbit: [8, -4], view: garage((c) => (
    <>
      {garageDad(c, {})}
      {me(c, [-2.8, 0, 7], {yaw: 2.8, face: 'shock'})}
    </>
  ), 280)},
  {start: at(45), from: [[-4.2, 3.5, 5.7], [-0.3, 2.15, 1.0]], to: [[-3.1, 2.9, 4.8], [-0.35, 2.1, 1.1]], fov: 42, orbit: [-4, 14], roll: [-0.07, -0.02], view: garage((c) => garageDad(c, {}))},
  {start: at(46), from: [[3.6, 1.1, 6.2], [-0.2, 2.5, 0.6]], to: [[2.3, 1.0, 4.9], [-0.3, 2.65, 0.7]], fov: 46, orbit: [6, -10], roll: [0.12, 0.05], view: garage((c) => garageDad(c, {}))},
  {start: at(47), from: [[6.8, 5.8, -3.6], [-1.7, 2.4, 3]], to: [[5.8, 5, -2.4], [-1.5, 2.4, 2.8]], fov: 46, orbit: [4, -5], view: garage((c) => (
    <>
      {garageDad(c, {})}
      {me(c, [-3, 0, 5.4], {yaw: 2.8, face: 'sad'})}
    </>
  ), 280)},
  {start: at(48), from: [[0.9, 3.9, 8.2], [0, 2.9, 0]], to: [[0.15, 3.15, 5.2], [0, 3.15, 0]], fov: 40, orbit: [14, -4], view: garage((c) => garageDad(c, {face: c.now > at(49) && c.now < at(51) && c.f % 8 < 4 ? 'talk' : c.now > at(49) ? 'happy' : 'tired', up: c.now > at(49), cut: false}))},
  {start: at(52), from: [[-4.4, 2.4, 6.6], [-0.9, 2.8, 0]], to: [[-3.4, 4.6, 8.8], [-0.9, 4.3, 0]], fov: 44, orbit: [-14, 26], roll: [0.08, -0.05], view: garage((c) => (
    <>
      {garageDad(c, {face: 'sad', newBalloon: pop(c.now, at(52, 0.35)) * (0.35 + 0.65 * ramp(c.now, at(52, 0.35), at(53)))})}
      <Glow p={[-1.6, 2.6, 1.4]} size={2.8} color="#9a6bff" o={0.7 * (1 - ramp(c.now, at(52, 0.7), at(53)))} />
    </>
  ), 250)},

  // ===== 5. truth =====
  {start: at(53), from: [[0.4, 3.5, 9.2], [0, 2.9, 0]], to: [[0.1, 3.05, 3.9], [0, 2.95, 0]], fov: 24, fovTo: 46, fade: 'white', view: garage((c) => me(c, [0, 0, 0], {face: 'sad'}), 260)},
  {start: at(54), from: [[1.2, 3.9, 5.5], [0.5, 2.8, -2]], to: [[1.5, 3.5, 4.6], [0.8, 2.6, -2]], fov: 40, fade: 'white', view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="dad" p={[0, 0, -2]} frame={c.f} face="tired" r={[-0.9, -0.1]} />
    </>
  )},
  {start: at(55), from: [[1, 5.6, -2.8], [2.3, 2.5, -6]], to: [[2, 4.4, -3.4], [2.3, 2.5, -6]], fov: 40, fade: 'white', view: () => <Hall night />},
  {start: at(56), from: [[2.4, 5.2, 6.6], [0, 2.6, 0.8]], to: [[1.4, 4.4, 5], [0, 2.7, 1]], fov: 40, fade: 'white', view: (c) => (
    <>
      <Kitchen frame={c.f} />
      <Char who="dad" p={[-2.5, 0, 0.4]} yaw={0.9} frame={c.f} face="sad" head={[0.3, 0, 0]} />
    </>
  )},
  {start: at(57), from: [[3.9, 2.2, 6.8], [-0.1, 2.6, 0.6]], to: [[2.7, 2.5, 5.8], [-0.2, 2.7, 0.7]], fov: 44, orbit: [14, -10], roll: [-0.06, 0], view: garage((c) => garageDad(c, {face: 'tired'}))},
  {start: at(58), from: [[-4.5, 3.4, 7.2], [-0.1, 2.7, 0.5]], to: [[-6.8, 7.4, 13.6], [0, 5.4, 0]], fov: 50, orbit: [10, -10], view: garage((c) => garageDad(c, {face: 'tired'}), 300)},

  // ===== 6. ending =====
  {start: at(59), from: [[-1.3, 2.9, 5.6], [0, 3, 0]], to: [[-0.5, 3.35, 4.2], [0, 3.1, 0]], fov: 40, roll: [0.07, 0], view: garage((c) => garageDad(c, {face: c.now > at(60) ? (c.now < at(61) || (c.now > at(62) && c.f % 8 < 4) ? 'talk' : 'sad') : 'shock', up: c.now > at(59, 0.4), cut: false, look: -0.25 * ramp(c.now, at(59), at(59, 0.6))}))},
  {start: at(63), orbit: [-8, 10], from: [[6, 4.6, 12], [1.6, 2.4, 0.5]], to: [[3.4, 4, 11.6], [1.3, 2.4, 0.5]], fov: 48, view: garage((c) => {
    const k = ramp(c.now, at(63), at(63, 1.5));
    const sat = k >= 1;
    return (
      <>
        {garageDad(c, {face: 'sad', up: true, look: 0.5, cut: false})}
        {sat ? <B s={[1.5, 0.55, 1.3]} c="#7a5636" p={[2.7, 0.3, 0.7]} /> : null}
        {me(c, [lerp(5.5, 2.7, k), 0, lerp(4.5, 0.8, k)], {yaw: sat ? -0.55 : -2.4, walk: !sat, sit: sat, face: 'neutral', hold: 'scissors', r: sat ? [-1.1, -0.15] : [-0.3, 0.1]})}
      </>
    );
  }, 280)},
  {start: at(64), roll: [-0.03, 0], from: [[2.1, 3, 5.6], [2.6, 2.2, 0.7]], to: [[2.3, 2.8, 4.4], [2.6, 2.2, 0.7]], fov: 40, view: garage((c) => (
    <>
      {garageDad(c, {face: 'sad', up: true, look: 0.5, cut: false})}
      <B s={[1.5, 0.55, 1.3]} c="#7a5636" p={[2.7, 0.3, 0.7]} />
      {me(c, [2.7, 0, 0.8], {sit: true, yaw: -0.15, face: c.now > at(66) ? 'brave' : 'neutral', hold: 'scissors', r: [-1.1, -0.15]})}
    </>
  ), 280)},
  {start: at(67), from: [[2.9, 2.5, 6.4], [2.6, 2.2, 0.7]], to: [[1.2, 5.8, 12.8], [1.7, 4.7, 0.5]], fov: 46, orbit: [16, -10], roll: [-0.05, 0.02], view: garage((c) => (
    <>
      {garageDad(c, {face: c.now > at(68, 0.5) ? 'sad' : 'tired', up: true, look: 0.55, cut: false})}
      <B s={[1.5, 0.55, 1.3]} c="#7a5636" p={[2.7, 0.3, 0.7]} />
      {me(c, [2.7, 0, 0.8], {sit: true, yaw: -0.25, face: 'brave', l: [-0.4 - 0.1 * ramp(c.now, at(68), at(68, 0.4)), 0.1 + 0.65 * ramp(c.now, at(68), at(68, 0.4))], balloons: [{c: 'black', len: 3.4, k: pop(c.now, at(68, 0.2)), dx: 0.9, dz: 0.4}]})}
      <Glow p={[3.8, 1.7, 1.2]} size={3} color="#9a6bff" o={c.now > at(68, 0.2) ? 0.7 * (1 - ramp(c.now, at(68, 0.5), at(68, 2))) : 0} />
    </>
  ), 250)},
];

export const shotAt = (frame: number) => {
  const now = frame / FPS;
  let i = 0;
  while (i + 1 < SHOTS.length && SHOTS[i + 1].start <= now) i++;
  return {i, shot: SHOTS[i], end: SHOTS[i + 1]?.start ?? SHOTS[i].start + 8, now};
};
