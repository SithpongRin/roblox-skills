/**
 * The string-cutting performance. Everything is a pure function of time and a list of snip times:
 * reach -> blades open wide -> strain -> snap -> string whips apart, balloon escapes, wrist drops,
 * scissors hand flicks away -> shoulders sag -> a new balloon grows from the wrist.
 */
import React from 'react';
import * as THREE from 'three';
import {Char, CharProps} from './Char';
import {B, BALLOON, BalloonBody, Glow, rand, Rod, Scissors, V3} from './kit';
import CUTS from './cuts.json';
import {at} from './timing';

export const BED_CUTS = CUTS.bed.map(([i, o]) => at(i, o));
export const GARAGE_CUTS = CUTS.garage.map(([i, o]) => at(i, o));
export const MACRO_CUTS = CUTS.macro.map((i) => at(i, CUTS.macroDelay));

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};

// key positions for a seated body, character space
const WRIST: V3 = [-0.45, 1.66, 1.0];
const CUT: V3 = [-0.43, 2.22, 1.08];
const REST: V3 = [0.98, 1.5, 0.74];
const READY: V3 = [0.62, 2.3, 0.94];
const HIT: V3 = [0.16, 2.2, 1.0];
const FLICK: V3 = [0.78, 2.46, 0.82];
const AIM: V3 = unit([-1, 0.02, 0.13]);
const IDLE_AIM: V3 = unit([-0.2, -0.22, 0.95]);

export const cutPose = (now: number, cuts: number[]) => {
  let prev = -100;
  let next = 1000;
  for (const t of cuts) {
    if (t <= now) prev = t;
    else {
      next = t;
      break;
    }
  }
  const since = now - prev;
  const until = next - now;
  const reach = smooth((1.05 - until) / 0.6);
  const close = smooth((0.5 - until) / 0.3);
  const strain = smooth((0.3 - until) / 0.15) * (until > 0.07 ? 1 : 0);
  const hit = since < 1.2 ? Math.min(1, since / 0.07) * Math.exp(-since * 3.6) : 0;
  const sag = smooth((since - 0.25) / 0.4) * (1 - smooth((since - 1) / 0.6));
  const after = 1 - smooth((since - 0.35) / 0.6);

  let r: V3 = since < 0.12 ? mix(HIT, FLICK, smooth(since / 0.12)) : mix(REST, FLICK, after);
  r = mix(mix(r, READY, reach), HIT, close);
  r = add(r, [Math.sin(now * 71) * 0.016, Math.sin(now * 57) * 0.012, 0], strain);

  let open = 0.16 + 0.06 * Math.sin(now * 2.3);
  open += (0.66 - open) * reach;
  if (until < 0.085) open = 0.02 + 0.64 * clamp(until / 0.085);
  if (since < 0.55) open = Math.min(open, 0.02 + 0.2 * smooth((since - 0.2) / 0.35) + reach * 0.5);

  const l = add(WRIST, [0.012 * Math.sin(now * 47) * strain, 0.09 * reach - 0.24 * hit + 0.012 * Math.sin(now * 1.9), 0.04 * close - 0.06 * hit]);
  return {
    since, until, reach, close, hit, sag, open,
    prev, l, r,
    aim: unit(mix(IDLE_AIM, AIM, Math.max(reach, after))),
    lean: 0.13 + 0.08 * close - 0.13 * hit + 0.09 * sag,
    head: [0.2 + 0.13 * reach - 0.2 * hit + 0.16 * sag, -0.1 * reach + 0.08 * sag, 0.09 * close - 0.05 * sag] as V3,
  };
};

type P = Omit<CharProps, 'ik' | 'l' | 'r' | 'balloons' | 'hold'> & {now: number; cuts: number[]; color?: 'black' | 'white'};

export const Cutter: React.FC<P> = ({now, cuts, color = 'black', head, sit, ...rest}) => {
  const s = cutPose(now, cuts);
  const dy: V3 = [0, sit ? 0 : 0.55, 0];
  const wrist = add(s.l, dy);
  const cutAt = add(CUT, dy);
  const hand = add(s.r, dy);
  const string = color === 'black' ? '#c3c3d8' : '#f2f2f8';
  const paint = BALLOON[color];

  // the balloon still tied to the wrist (a new one swells up after each snip)
  const grow = s.prev < 0 ? 1 : smooth((s.since - 0.42) / 0.7);
  const sway: V3 = [Math.sin(now * 1.5) * 0.13, Math.sin(now * 2.1) * 0.05, Math.cos(now * 1.2) * 0.09];
  const top = add(add(wrist, [-0.55 * grow, 0.75 + 2.05 * grow, 0.2]), sway, 1 - s.close);
  const knot: V3 = [top[0], top[1] - 0.84 * grow, top[2]];
  const bend = mix(mix(wrist, knot, 0.34), cutAt, s.close);

  // the one that has just been cut loose
  const fly: V3 = [0.5 * s.since, 1.3 * s.since + 3.4 * s.since * s.since, -0.4 * s.since];
  const wasTop = add(add(WRIST, dy), [-0.45, 2.8, 0.2]);
  const loose = s.since < 1.7;
  const wag = Math.sin(s.since * 22) * 0.18 * Math.exp(-s.since * 3);
  const looseEnd = add(add(cutAt, fly), [wag, 0.1 * s.since, 0]);

  // stub left on the wrist: whips down to the side
  const fall = smooth(s.since / 0.3) * 2.5 + wag * 2;
  const stubEnd = add(wrist, [-Math.sin(fall) * 0.55, Math.cos(fall) * 0.55, 0.05]);

  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...s.aim));
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.55));
  const pivot = add(hand, s.aim, 0.22);

  return (
    <Char {...rest} sit={sit} lean={s.lean} ik={{l: wrist, r: hand}} head={head ?? s.head}>
      <B s={[0.5, 0.12, 0.5]} c="#c62828" p={wrist} />
      {grow > 0.02 ? (
        <>
          <Rod a={wrist} b={bend} c={string} w={0.022} />
          <Rod a={bend} b={knot} c={string} w={0.022} />
          <BalloonBody p={top} c={paint} k={0.15 + 0.85 * grow} />
        </>
      ) : null}
      {loose ? (
        <>
          <BalloonBody p={add(wasTop, fly)} c={paint} />
          <Rod a={looseEnd} b={add(add(wasTop, fly), [0, -0.84, 0])} c={string} w={0.022} />
        </>
      ) : null}
      {s.since < 0.7 ? <Rod a={wrist} b={stubEnd} c={string} w={0.022} /> : null}
      {s.since < 0.45
        ? Array.from({length: 9}, (_, i) => {
            const v: V3 = [(rand(i + s.prev) - 0.5) * 3.4, (rand(i + 20) - 0.3) * 3, (rand(i + 40) - 0.3) * 2.4];
            return <B key={i} s={[0.035, 0.12, 0.035]} c="#ffffff" glow={1.6} noShadow p={add(add(cutAt, v, s.since), [0, -3 * s.since * s.since, 0])} rot={[i, s.since * 14 + i, i * 2]} />;
          })
        : null}
      {s.since < 0.22 ? <Glow p={add(cutAt, [0, 0, 0.15])} size={1.1 + s.since * 5} color="#fff0c8" o={0.95 * (1 - s.since / 0.22)} /> : null}
      <group position={pivot} quaternion={q}>
        <Scissors p={[0, 0, 0]} k={0.9} open={s.open} />
      </group>
    </Char>
  );
};

/** Extreme close-up of one snip: blades slide in, hesitate, snap; the string springs apart. */
export const MacroSnip: React.FC<{now: number; t: number; yaw: number}> = ({now, t, yaw}) => {
  const dt = now - t;
  const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const c: V3 = [0, 1.6, 0];
  const slide = 1 - smooth((dt + 0.24) / 0.17);
  let open = 0.42 + 0.2 * smooth((dt + 0.2) / 0.13);
  if (dt > -0.07) open = Math.max(0.025, 0.62 * (-dt / 0.07));
  if (dt > 0.3) open = 0.025 + 0.25 * smooth((dt - 0.3) / 0.4);
  const push = smooth((dt + 0.14) / 0.14) * (dt < 0 ? 1 : 0);
  const bent: V3 = add(c, [dir.x, 0, dir.z], 0.16 * push);
  const cut = dt >= 0;
  const snap = Math.max(0, dt);
  const wag = Math.sin(snap * 26) * 0.3 * Math.exp(-snap * 4);
  const upEnd: V3 = [wag, 1.6 + 0.15 + 2.2 * snap * Math.exp(-snap), snap * 0.3];
  const downEnd: V3 = [-wag * 1.4 - snap * 0.5, 1.6 - 0.12 - 1.2 * snap * snap - 0.5 * snap, snap * 0.5];
  const pivot = new THREE.Vector3(...c).addScaledVector(dir, -(0.5 * 2.2) - slide * 0.9 - 0.2 * snap);
  return (
    <>
      <group position={pivot} rotation={[0, yaw, 0]}>
        <group rotation={[0, 0, 0.5]}>
          <Scissors p={[0, 0, 0]} k={2.2} open={open} />
        </group>
      </group>
      {cut ? (
        <>
          <Rod a={upEnd} b={[upEnd[0] * 0.3, upEnd[1] + 8, 0]} c="#eeeef8" w={0.026} />
          <Rod a={downEnd} b={[0, -4, 0]} c="#eeeef8" w={0.026} />
        </>
      ) : (
        <>
          <Rod a={bent} b={[0, 9, 0]} c="#eeeef8" w={0.026} />
          <Rod a={bent} b={[0, -4, 0]} c="#eeeef8" w={0.026} />
        </>
      )}
      {cut && snap < 0.5
        ? Array.from({length: 14}, (_, i) => {
            const v: V3 = [(rand(i + t) - 0.5) * 6, (rand(i + 20) - 0.4) * 5, (rand(i + 40) - 0.3) * 4];
            return <B key={i} s={[0.03, 0.13, 0.03]} c="#ffffff" glow={1.5} noShadow p={add(add(c, v, snap), [0, -4 * snap * snap, 0])} rot={[i, snap * 16 + i, i * 2]} />;
          })
        : null}
      {cut && snap < 0.25 ? <Glow p={[0, 1.6, 0.2]} size={2 + snap * 9} color="#fff0c8" o={0.85 * (1 - snap / 0.25)} /> : null}
    </>
  );
};
