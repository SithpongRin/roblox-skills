import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BED_CUTS, GARAGE_CUTS, MACRO_CUTS} from './cut';
import {lens, Post} from './Post';
import {KeyLights} from './lights';
import {shotAt} from './shots';
import {at, VOICE_END, WORDS} from './timing';

const ease = (x: number) => x * x * (3 - 2 * x);

/** [time, shake amplitude, zoom kick] */
const HITS: [number, number, number][] = [
  ...MACRO_CUTS.map((t): [number, number, number] => [t, 0.07, 0.07]),
  ...BED_CUTS.map((t): [number, number, number] => [t, 0.012, 0.025]),
  ...GARAGE_CUTS.map((t): [number, number, number] => [t, 0.022, 0.045]),
  [at(40), 0.3, 0],
  [at(68, 0.2), 0.06, 0],
];

const Rig: React.FC<{frame: number}> = ({frame}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    const {shot, end, now} = shotAt(frame);
    const k = Math.max(0, Math.min(1, (now - shot.start) / (end - shot.start)));
    const m = shot.ease === 'out' ? 1 - Math.pow(1 - k, 2.6) : 0.35 * k + 0.65 * ease(k);
    const mix = (a: number, b: number) => a + (b - a) * m;
    const look = new THREE.Vector3(mix(shot.from[1][0], shot.to[1][0]), mix(shot.from[1][1], shot.to[1][1]), mix(shot.from[1][2], shot.to[1][2]));
    camera.position.set(mix(shot.from[0][0], shot.to[0][0]), mix(shot.from[0][1], shot.to[0][1]), mix(shot.from[0][2], shot.to[0][2]));
    // swing around the subject
    if (shot.orbit) camera.position.sub(look).applyAxisAngle(new THREE.Vector3(0, 1, 0), (mix(shot.orbit[0], shot.orbit[1]) * Math.PI) / 180).add(look);
    // slow hand-held drift, a small punch-in after each cut, shake and zoom kick on the hits
    const since = now - shot.start;
    camera.position.x += Math.sin(now * 1.3) * 0.035 + Math.sin(now * 2.9) * 0.012;
    camera.position.y += Math.sin(now * 1.7 + 2) * 0.03;
    let shake = 0;
    let kick = 0;
    for (const [t, a, z] of HITS) {
      if (now >= t && now < t + 0.4) {
        shake += a * (1 - (now - t) / 0.4) * (frame % 2 ? 1 : -1);
        kick += z * Math.exp(-(now - t) * 11);
      }
    }
    lens.focus = shot.focus ?? camera.position.distanceTo(look);
    lens.blur = lens.focus > 15 ? 0.45 : 1;
    camera.lookAt(look);
    camera.rotateZ((shot.roll ? mix(shot.roll[0], shot.roll[1]) : 0) + Math.sin(now * 0.9) * 0.004);
    camera.position.x += shake;
    camera.position.y -= shake * 0.6;
    camera.near = 0.3;
    const fov = shot.fov ?? 50;
    camera.fov = (fov + ((shot.fovTo ?? fov) - fov) * m) * (1 + 0.045 * Math.exp(-since * 9)) * (1 - kick);
    camera.updateProjectionMatrix();
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1.02;
  }, [frame, camera, gl]);
  return null;
};

const Scene: React.FC<{frame: number}> = ({frame}) => {
  const {i, shot, end, now} = shotAt(frame);
  const t = Math.max(0, Math.min(1, (now - shot.start) / (end - shot.start)));
  return (
    <>
      <Rig frame={frame} />
      <Post />
      <KeyLights frame={frame} />
      <group key={i}>{shot.view({f: frame, t, now})}</group>
    </>
  );
};

const KEY = /^(lie|balloon|balloons|white|blue|black|never|dad|snip|garage|hundreds|fine|buddy|scared|three|honest|scissors)$/i;

const Caption: React.FC<{now: number}> = ({now}) => {
  let idx = -1;
  while (idx + 1 < WORDS.length && WORDS[idx + 1].s <= now) idx++;
  if (idx < 0 || now > VOICE_END + 0.5) return null;
  const word = WORDS[idx];
  const next = WORDS[idx + 1]?.s ?? VOICE_END + 0.5;
  if (now > Math.min(next, word.s + 1.1)) return null;
  const text = word.w.replace(/[.,!?:"“”]/g, '');
  const grow = Math.min(1, (now - word.s) / 0.1);
  const scale = 0.72 + 0.28 * grow + 0.09 * Math.sin(Math.PI * grow);
  return (
    <div style={{position: 'absolute', top: '72%', width: '100%', textAlign: 'center', fontFamily: '"Segoe UI Black", "Arial Black", sans-serif', fontWeight: 900, fontSize: 108,
      color: KEY.test(text) ? '#ffe014' : '#ffffff', WebkitTextStroke: '18px #0b0b10', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,.55)', transform: `scale(${scale})`}}>
      {text}
    </div>
  );
};

export const Balloons: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const {shot, now} = shotAt(frame);
  const since = now - shot.start;
  const flash = shot.fade ? Math.max(0, 1 - since / (shot.fade === 'black' ? 0.5 : 0.3)) : 0;
  const outro = Math.max(0, Math.min(1, (now - (VOICE_END + 1)) / 1.2));
  const title = Math.max(0, Math.min(1, (now - (VOICE_END + 2)) / 0.6));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'saturate(1.2) contrast(1.06) brightness(1.04)'}}>
        <ThreeCanvas width={width} height={height} shadows camera={{fov: 50, near: 0.3, far: 500, position: [0, 6, 14]}}>
          <Scene frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 46%, rgba(0,0,0,0) 56%, rgba(5,3,12,.5) 100%)'}} />
      <AbsoluteFill style={{background: shot.fade === 'white' ? '#fff8ea' : '#000', opacity: flash}} />
      <Caption now={now} />
      <AbsoluteFill style={{background: '#050408', opacity: outro}} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: title, fontFamily: '"Segoe UI Black", "Arial Black", sans-serif', color: '#fff', fontSize: 96}}>
        THE BALLOONS
        <div style={{fontSize: 40, marginTop: 24, color: '#b9b6c9', fontFamily: '"Segoe UI", sans-serif'}}>What was your biggest lie?</div>
      </AbsoluteFill>
      <Audio src={staticFile('balloons.wav')} />
    </AbsoluteFill>
  );
};

