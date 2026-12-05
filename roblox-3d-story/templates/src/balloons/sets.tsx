import React, {useMemo} from 'react';
import * as THREE from 'three';
import {B, BalloonBody, Glow, Panel, rand, Rod, Scissors, V3} from './kit';
import {Bricks, Cloud, Flowers, Motes, Poster, Rug, Shelf} from './props';
import {Hydrant, Lamp, Plant, PostBox, StreetLamp, Tyres, WallPaper, WoodFloor, Curtains, Pendant, Cans} from './props2';

const SkyDome: React.FC<{top: string; bottom: string}> = ({top, bottom}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {a: {value: new THREE.Color(bottom)}, b: {value: new THREE.Color(top)}},
        vertexShader: 'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'uniform vec3 a; uniform vec3 b; varying vec3 v; void main(){float h=clamp(normalize(v).y*1.8,0.,1.); gl_FragColor=vec4(mix(a,b,h),1.); \n#include <colorspace_fragment>\n}',
      }),
    [top, bottom],
  );
  return (
    <mesh material={mat}>
      <sphereGeometry args={[180, 32, 16]} />
    </mesh>
  );
};

const Sun: React.FC<{p: V3; color: string; i: number; size?: number}> = ({p, color, i, size = 22}) => (
  <directionalLight
    position={p} color={color} intensity={i} castShadow shadow-mapSize={[2048, 2048]}
    shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size}
    shadow-camera-far={110} shadow-bias={-0.0004} shadow-normalBias={0.035}
  />
);

const Window: React.FC<{p: V3; w?: number; h?: number; sky: string; glow?: number; rot?: V3; frameColor?: string}> = ({p, w = 2, h = 2.2, sky, glow = 0.8, rot, frameColor = '#fff7ea'}) => (
  <group position={p} rotation={rot}>
    <B s={[w + 0.3, h + 0.3, 0.14]} c={frameColor} noShadow />
    <B s={[w, h, 0.18]} c={sky} glow={glow} noShadow />
    <B s={[0.1, h, 0.22]} c={frameColor} noShadow />
    <B s={[w, 0.1, 0.22]} c={frameColor} noShadow />
    <B s={[w + 0.55, 0.18, 0.4]} c={frameColor} p={[0, -h / 2 - 0.2, 0.08]} noShadow />
  </group>
);

const House: React.FC<{p: V3; c: string; roof: string; yaw: number}> = ({p, c, roof, yaw}) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <B s={[8, 7, 6]} c={c} p={[0, 3.5, 0]} />
    <B s={[8.4, 0.35, 6.4]} c="#fbf3e4" p={[0, 7.1, 0]} />
    <mesh position={[0, 8.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.25, 1, 0.95]} castShadow>
      <coneGeometry args={[4.9, 3.4, 4]} />
      <meshStandardMaterial color={roof} roughness={0.7} />
    </mesh>
    <B s={[1.7, 3, 0.25]} c="#7a4a2e" p={[0, 1.5, 3.05]} />
    <B s={[2.6, 0.3, 1]} c="#d9d2c4" p={[0, 0.15, 3.5]} />
    {[[-2.5, 2.2], [2.5, 2.2], [-2.4, 5.3], [0, 5.3], [2.4, 5.3]].map(([x, y]) => (
      <Window key={x + '_' + y} p={[x, y, 3.02]} w={1.25} h={1.45} sky="#8fc7ee" glow={0.18} />
    ))}
  </group>
);

const Tree: React.FC<{p: V3; k?: number}> = ({p, k = 1}) => (
  <group position={p} scale={k}>
    <mesh position={[0, 1.4, 0]} castShadow>
      <cylinderGeometry args={[0.32, 0.45, 2.8, 10]} />
      <meshStandardMaterial color="#7b4f32" />
    </mesh>
    {[[0, 4, 0, 1.9], [1.2, 3.4, 0.3, 1.2], [-1.2, 3.5, -0.2, 1.3], [0.2, 5.2, 0, 1.2]].map((b, i) => (
      <mesh key={i} position={[b[0], b[1], b[2]]} castShadow>
        <icosahedronGeometry args={[b[3], 2]} />
        <meshStandardMaterial color={i % 2 ? '#4f9d3a' : '#62b043'} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

const Car: React.FC<{p: V3; c: string}> = ({p, c}) => (
  <group position={p}>
    <B s={[2.6, 1, 4.8]} c={c} p={[0, 0.95, 0]} r={0.35} rough={0.3} />
    <B s={[2.35, 1, 2.5]} c={c} p={[0, 1.8, -0.2]} r={0.4} rough={0.3} />
    <B s={[2.4, 0.65, 2.2]} c="#263748" p={[0, 1.85, -0.2]} r={0.2} rough={0.15} />
    {[-1.25, 1.25].map((x) => [-1.55, 1.55].map((z) => (
      <mesh key={`${x}${z}`} position={[x, 0.55, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.45, 18]} />
        <meshStandardMaterial color="#1c1c22" />
      </mesh>
    )))}
  </group>
);

export const Street: React.FC<{frame: number}> = ({frame}) => (
  <>
    <SkyDome top="#3f7fd8" bottom="#ffd9a6" />
    <fog attach="fog" args={['#f0cfae', 40, 150]} />
    <hemisphereLight args={['#bcd8ff', '#7a6a42', 1.05]} />
    <Sun p={[-24, 22, 14]} color="#ffdba6" i={3} size={30} />
    <B s={[200, 1, 200]} c="#69a83f" p={[0, -0.55, -50]} noShadow />
    <B s={[9, 0.1, 140]} c="#45495a" p={[0, 0, -45]} noShadow />
    {Array.from({length: 28}, (_, i) => <B key={i} s={[0.25, 0.04, 2.2]} c="#ffe9a8" p={[0, 0.07, 18 - i * 5]} noShadow />)}
    {[-7, 7].map((x) => <B key={x} s={[5, 0.3, 140]} c="#cbbfae" p={[x, 0.02, -45]} noShadow />)}
    {Array.from({length: 18}, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const z = 6 - Math.floor(i / 2) * 11;
      const cols = ['#e9b44c', '#d96c5f', '#7fa8c9', '#f1e3c6', '#9c7fb8', '#85b48a'];
      return (
        <group key={i}>
          <House p={[side * 15.5, 0, z]} c={cols[(i * 5) % 6]} roof={['#8e3b32', '#3e4a66', '#6b4a3a'][i % 3]} yaw={-side * Math.PI / 2} />
          <Tree p={[side * 10.6, 0, z - 5.5]} k={0.85 + rand(i) * 0.3} />
          <B s={[0.15, 0.9, 7]} c="#fdf6e8" p={[side * 9.7, 0.55, z]} />
        </group>
      );
    })}
    {Array.from({length: 9}, (_, i) => <Cloud key={i} p={[(i % 2 ? 1 : -1) * (22 + rand(i + 3) * 40) + frame * 0.006, 22 + rand(i) * 26, -50 - rand(i + 8) * 80]} k={1 + rand(i + 2)} />)}
    {Array.from({length: 16}, (_, i) => <Flowers key={i} p={[(i % 2 ? 1 : -1) * 10.2, 0.1, 12 - Math.floor(i / 2) * 9]} seed={i} />)}
    {Array.from({length: 10}, (_, i) => <StreetLamp key={i} p={[(i % 2 ? 1 : -1) * 5.1, 0, 8 - i * 8]} side={i % 2 ? 1 : -1} />)}
    <Hydrant p={[5.6, 0.15, -1]} />
    <PostBox p={[-8.6, 0.15, -3]} />
    <Hydrant p={[-5.7, 0.15, -18]} />
    <Car p={[2.4, 0, -13]} c="#4aa36b" />
    <Car p={[-2.4, 0, -8]} c="#7d5fc4" />
    <Car p={[-2.4, 0, -22]} c="#d94a42" />
    <Car p={[2.4, 0, -40]} c="#3f7ecb" />
    <Car p={[-2.4, 0, -58 + ((frame * 0.12) % 20)]} c="#efb62f" />
  </>
);

const Room: React.FC<{w: number; d: number; h: number; wall: string; floor: string; planks?: string; ceil?: string}> = ({w, d, h, wall, floor, planks, ceil}) => (
  <group>
    <B s={[w, 0.4, d]} c={floor} p={[0, -0.2, 0]} noShadow />
    {planks ? Array.from({length: Math.floor(w / 1.2)}, (_, i) => <B key={i} s={[0.05, 0.02, d]} c={planks} p={[-w / 2 + 1.2 * (i + 1), 0.015, 0]} noShadow />) : null}
    <B s={[w, h, 0.4]} c={wall} p={[0, h / 2, -d / 2 - 0.2]} noShadow />
    <B s={[0.4, h, d]} c={wall} p={[-w / 2 - 0.2, h / 2, 0]} noShadow />
    <B s={[0.4, h, d]} c={wall} p={[w / 2 + 0.2, h / 2, 0]} noShadow />
    <B s={[w, 0.4, 0.12]} c="#f6efe2" p={[0, 0.2, -d / 2 + 0.04]} noShadow />
    {planks ? <WoodFloor w={w} d={d} base={floor} line={planks} /> : null}
    {planks ? <WallPaper w={w} d={d} h={h} base={wall} /> : null}
    {ceil ? <B s={[w, 0.4, d]} c={ceil} p={[0, h + 0.2, 0]} noShadow /> : null}
  </group>
);

const Desk: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <B s={[2.4, 0.2, 1.4]} c="#c98f55" p={[0, 1.45, 0]} />
    {[-1, 1].map((x) => <B key={x} s={[0.16, 1.4, 1.1]} c="#5c6475" p={[x, 0.7, 0]} />)}
  </group>
);

export const School: React.FC = () => (
  <>
    <color attach="background" args={['#cfe3d5']} />
    <hemisphereLight args={['#fff7e8', '#8a7a66', 1.15]} />
    <Sun p={[-12, 18, 12]} color="#ffe6bd" i={2} />
    <Room w={20} d={20} h={11} wall="#bfdccd" floor="#c99a66" planks="#a87a4a" />
    <B s={[11.4, 5, 0.2]} c="#8a5a35" p={[0, 5.2, -9.9]} />
    <Panel id="board" w={11} h={4.6} p={[0, 5.2, -9.75]} draw={(c) => {
      c.fillStyle = '#23513f'; c.fillRect(0, 0, 512, 214);
      c.fillStyle = '#f3f7ee'; c.textAlign = 'center';
      c.font = 'bold 54px "Comic Sans MS", sans-serif'; c.fillText('HONESTY', 256, 88);
      c.font = '30px "Comic Sans MS", sans-serif'; c.fillText('who has no balloon?', 256, 150);
    }} />
    <Window p={[-9.9, 5, 0]} rot={[0, Math.PI / 2, 0]} w={5} h={4} sky="#bfe4ff" />
    <Poster p={[7.6, 5.4, -9.9]} text="BE KIND" color="#ff7a59" />
    <Poster p={[-7.8, 5.9, -9.9]} text="ABC" color="#4a90e2" />
    <Shelf p={[8.2, 2.6, -9.5]} seed={4} />
    <Shelf p={[-8.2, 2.6, -9.5]} seed={17} />
    <Plant p={[8.4, 0, -6]} k={1.3} />
    <Pendant p={[0, 9.4, -3]} />
    {[-4.5, 4.5].map((x) => [-1.5, 3].map((z) => <Desk key={`${x}${z}`} p={[x, 0, z]} />))}
  </>
);

export const Kitchen: React.FC<{frame: number}> = ({frame}) => (
  <>
    <color attach="background" args={['#f3d7a4']} />
    <hemisphereLight args={['#fff1d6', '#8a6a52', 0.95]} />
    <Sun p={[-10, 15, 9]} color="#ffd9a0" i={2.4} />
    <Room w={18} d={16} h={11} wall="#f2cf8e" floor="#a9714a" planks="#8c5a39" />
    <Window p={[-3.6, 5.6, -7.95]} w={3.6} h={3} sky="#ffe8b0" glow={0.9} />
    <Glow p={[-3.6, 5.6, -7.4]} size={9} color="#ffd98a" o={0.45} />
    <B s={[2.6, 6.2, 2]} c="#e8eef2" p={[6, 3.1, -6.9]} r={0.25} rough={0.3} />
    <B s={[0.12, 1.6, 0.14]} c="#9aa7b0" p={[4.95, 4, -5.85]} />
    <Panel id="drawing" w={1.5} h={1.8} p={[6.2, 4.2, -5.86]} draw={(c) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 614);
      c.strokeStyle = '#e6492d'; c.lineWidth = 16; c.strokeRect(120, 270, 100, 160); c.beginPath(); c.arc(170, 210, 55, 0, 7); c.stroke();
      c.strokeStyle = '#2f7dff'; c.strokeRect(300, 340, 70, 100); c.beginPath(); c.arc(335, 295, 40, 0, 7); c.stroke();
      c.fillStyle = '#222'; c.font = 'bold 70px "Comic Sans MS"'; c.textAlign = 'center'; c.fillText('ME + DAD', 256, 540);
    }} />
    <B s={[7, 2.2, 1.8]} c="#5f8f86" p={[-3.6, 1.1, -7]} />
    <B s={[7.3, 0.25, 2]} c="#efe7da" p={[-3.6, 2.3, -7]} />
    <Shelf p={[1.4, 6.4, -7.6]} seed={11} />
    <Shelf p={[1.4, 4.9, -7.6]} seed={23} />
    <Curtains p={[-3.6, 5.6, -7.7]} w={3.6} h={3} color="#c9483b" />
    <Pendant p={[0.2, 7.6, 0.4]} />
    <Plant p={[-5.4, 2.4, -6.8]} k={0.8} />
    <Plant p={[7.6, 0, -2]} k={1.5} />
    <Rug p={[0, 0.03, 1]} w={10} d={7} color="#b5533f" />
    {/* table */}
    <B s={[7, 0.3, 3.6]} c="#c4844c" p={[0, 1.9, 0.6]} />
    {[-3.1, 3.1].map((x) => [-0.8, 2].map((z) => <B key={`${x}${z}`} s={[0.35, 1.8, 0.35]} c="#9c6537" p={[x, 0.9, z]} />))}
    <mesh position={[0, 2.1, 1]} receiveShadow>
      <cylinderGeometry args={[1.05, 0.9, 0.12, 32]} />
      <meshStandardMaterial color="#ffffff" roughness={0.3} />
    </mesh>
    {Array.from({length: 6}, (_, i) => (
      <mesh key={i} position={[Math.sin(i * 2) * 0.06, 2.25 + i * 0.17, 1]} castShadow>
        <cylinderGeometry args={[0.72, 0.72, 0.15, 28]} />
        <meshStandardMaterial color={i === 5 ? '#e9a23b' : '#f4bd5c'} roughness={0.7} />
      </mesh>
    ))}
    <B s={[0.34, 0.15, 0.34]} c="#ffef9a" p={[0, 3.28, 1]} />
    {[0, 1, 2].map((i) => {
      const k = (frame * 0.012 + i / 3) % 1;
      return <Glow key={i} p={[Math.sin(k * 7 + i) * 0.25, 3.5 + k * 1.5, 1]} size={0.45 + k * 0.5} color="#ffffff" o={0.22 * Math.sin(Math.PI * k)} />;
    })}
    <mesh position={[2, 2.5, 1.3]} castShadow>
      <cylinderGeometry args={[0.28, 0.24, 0.85, 20]} />
      <meshStandardMaterial color="#ffb13d" roughness={0.2} />
    </mesh>
  </>
);

export const Hall: React.FC<{night?: boolean}> = ({night}) => (
  <>
    <color attach="background" args={['#2a2430']} />
    <hemisphereLight args={night ? ['#5568a8', '#181420', 0.7] : ['#ffeed8', '#7a5a48', 0.95]} />
    <Sun p={[8, 15, 12]} color={night ? '#7f95e0' : '#ffd9a8'} i={night ? 0.5 : 1.9} />
    <Room w={14} d={14} h={11} wall={night ? '#59607c' : '#d9b98d'} floor="#8a5a3c" planks="#6f452c" />
    {/* front door */}
    <B s={[3.9, 7.1, 0.2]} c="#f4ead8" p={[-2.2, 3.55, -6.95]} />
    <B s={[3.4, 6.7, 0.28]} c="#8c3f35" p={[-2.2, 3.35, -6.9]} />
    {[2, 4.6].map((y) => <B key={y} s={[2.3, 1.8, 0.34]} c="#9d4a3e" p={[-2.2, y, -6.9]} />)}
    <B s={[0.25, 0.25, 0.3]} c="#ffcf4d" p={[-0.95, 3.2, -6.65]} metal={0.7} rough={0.3} />
    {/* side table with the scissors */}
    <B s={[3.4, 0.25, 1.7]} c="#b87c4a" p={[2.4, 2.3, -6]} />
    {[1, 3.8].map((x) => <B key={x} s={[0.22, 2.2, 0.22]} c="#8d5a33" p={[x, 1.1, -6]} />)}
    <Scissors p={[1.7, 2.52, -6]} rot={[0, 0.7, 0]} k={0.95} />
    <Scissors p={[3.1, 2.52, -5.9]} rot={[0, -0.5, 0]} k={0.8} open={0.15} />
    <Panel id="photo" w={2.4} h={2} p={[2.5, 5.4, -6.98]} draw={(c) => {
      c.fillStyle = '#7a4a2e'; c.fillRect(0, 0, 512, 427); c.fillStyle = '#bfe0f5'; c.fillRect(30, 30, 452, 367);
      [[170, '#2f6f6a', 1], [345, '#ff5a36', 0.72]].forEach(([x, col, k]) => {
        const s = k as number, px = x as number;
        c.fillStyle = col as string; c.fillRect(px - 65 * s, 397 - 170 * s, 130 * s, 170 * s);
        c.fillStyle = '#ffc94a'; c.fillRect(px - 50 * s, 397 - 280 * s, 100 * s, 100 * s);
        c.fillStyle = '#241a15'; c.fillRect(px - 55 * s, 397 - 300 * s, 110 * s, 32 * s);
        c.fillRect(px - 28 * s, 397 - 245 * s, 12 * s, 16 * s); c.fillRect(px + 16 * s, 397 - 245 * s, 12 * s, 16 * s);
      });
    }} />
    {night ? (
      <>
        <pointLight position={[2.4, 5, -4]} color="#ffb35c" intensity={16} distance={14} />
        <Glow p={[2.4, 3.6, -5.6]} size={3} color="#ffb35c" o={0.25} />
      </>
    ) : (
      <Window p={[-6.95, 5.5, -1]} rot={[0, Math.PI / 2, 0]} w={3} h={3.2} sky="#ffe3ae" />
    )}
  </>
);

export const Bedroom: React.FC<{frame: number; lampOn?: boolean}> = ({frame}) => (
  <>
    <color attach="background" args={['#0d1030']} />
    <hemisphereLight args={['#4c62c4', '#141022', 0.85]} />
    <Sun p={[-12, 14, 4]} color="#8aa2ff" i={1.15} />
    <Room w={16} d={14} h={11} wall="#424e8c" floor="#3c2d40" planks="#2c2132" />
    <Window p={[-4, 6, -6.95]} w={3.2} h={3.4} sky="#233a86" glow={0.7} />
    <mesh position={[-3.4, 6.8, -6.75]}>
      <circleGeometry args={[0.48, 28]} />
      <meshBasicMaterial color="#eef3ff" toneMapped={false} />
    </mesh>
    <Glow p={[-3.4, 6.8, -6.6]} size={4} color="#8fb0ff" o={0.45} />
    {/* bed */}
    <B s={[4.2, 0.9, 6.4]} c="#6a4631" p={[1.2, 0.55, -2.6]} />
    <B s={[4, 0.55, 6.1]} c="#e7e9f6" p={[1.2, 1.25, -2.6]} r={0.2} />
    <B s={[4.2, 2.8, 0.35]} c="#6a4631" p={[1.2, 1.4, -5.9]} />
    <B s={[2.6, 0.5, 1.2]} c="#ffffff" p={[1.2, 1.75, -4.9]} r={0.24} />
    <B s={[4.15, 0.35, 3.4]} c="#3f78c9" p={[1.2, 1.62, -1.3]} r={0.15} />
    <Rug p={[-1.5, 0.03, 1.5]} w={7} d={5} color="#6c4a9c" />
    <Poster p={[4.7, 6.4, -6.9]} text="SPACE" color="#2d2f6b" />
    <Shelf p={[-7.4, 3.2, -6.5]} seed={2} />
    <Curtains p={[-4, 6, -6.7]} w={3.2} h={3.4} color="#7b4fa8" />
    <Lamp p={[5.9, 2, -4.4]} />
    <Motes frame={frame} p={[-2, 4, -2]} s={[8, 6, 8]} color="#9fb6ff" n={40} />
    {/* nightstand + clock */}
    <B s={[2.2, 2, 1.8]} c="#7d5439" p={[5, 1, -5.2]} />
    <B s={[1.7, 0.95, 0.6]} c="#1a1a22" p={[5, 2.5, -4.9]} r={0.18} />
    <Panel id="clock" unlit w={1.5} h={0.75} p={[5, 2.5, -4.585]} draw={(c) => {
      c.fillStyle = '#160205'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#ff3b3b';
      c.font = 'bold 170px Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3:00', 256, 138);
    }} />
    <Glow p={[5, 2.5, -4.4]} size={2.6} color="#ff3030" o={0.28 + 0.05 * Math.sin(frame * 0.2)} />
  </>
);

export const Stairs: React.FC = () => (
  <>
    <color attach="background" args={['#090a1a']} />
    <hemisphereLight args={['#7389dc', '#2a2238', 1.5]} />
    <pointLight position={[1, 9, 3]} color="#9db0ff" intensity={70} distance={26} />
    <Sun p={[-10, 18, 8]} color="#7389d8" i={0.7} />
    <B s={[40, 0.4, 40]} c="#33263a" p={[0, -0.2, 0]} noShadow />
    <B s={[0.5, 16, 30]} c="#37406c" p={[-3.8, 7, -6]} noShadow />
    <B s={[30, 16, 0.5]} c="#2b335a" p={[0, 7, -17]} noShadow />
    {Array.from({length: 12}, (_, i) => (
      <group key={i}>
        <B s={[5.4, (i + 1) * 0.5, 1.05]} c="#6d4a3a" p={[0, (i + 1) * 0.25, -i * 1.05]} />
        <B s={[5.5, 0.12, 1.12]} c="#9a6c50" p={[0, (i + 1) * 0.5 + 0.04, -i * 1.05]} />
        <B s={[0.16, 2.2, 0.16]} c="#d8d3e6" p={[2.55, (i + 1) * 0.5 + 1.1, -i * 1.05]} />
      </group>
    ))}
    <Rod a={[2.55, 2.75, 0.3]} b={[2.55, 8.3, -11.8]} c="#8a5c40" w={0.14} />
    <Panel id="photo2" w={2} h={1.6} p={[-3.5, 7.5, -5]} rot={[0, Math.PI / 2, 0]} draw={(c) => { c.fillStyle = '#caa46a'; c.fillRect(0, 0, 512, 410); c.fillStyle = '#34416b'; c.fillRect(28, 28, 456, 354); }} />
  </>
);

/** Flashlight cone + real light. */
export const Torch: React.FC<{from: V3; to: V3}> = ({from, to}) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...to);
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
  const mid = new THREE.Vector3(...from).addScaledVector(d, 0.5);
  return (
    <>
      <primitive object={target} />
      <spotLight position={from} target={target} color="#fff2c4" intensity={170} distance={40} angle={0.36} penumbra={0.55} />
      <mesh position={mid} quaternion={q}>
        <coneGeometry args={[len * 0.24, len, 28, 1, true]} />
        <meshBasicMaterial color="#fff2c4" transparent opacity={0.075} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Glow p={from} size={0.8} color="#fff2c4" o={0.55} />
    </>
  );
};

/** Hallway side of the garage door. open: 0 = closed, 1 = wide open. */
export const GarageDoor: React.FC<{frame: number; open: number; bulge: number}> = ({frame, open, bulge}) => (
  <>
    <color attach="background" args={['#070812']} />
    <hemisphereLight args={['#6d82d0', '#241c30', 1.35]} />
    <pointLight position={[-4, 6, 3]} color="#8fa4ff" intensity={45} distance={18} />
    <Sun p={[9, 14, 14]} color="#7489d6" i={0.55} />
    <B s={[30, 0.4, 30]} c="#3a2a36" p={[0, -0.2, 0]} noShadow />
    <B s={[8, 14, 0.5]} c="#3c456f" p={[-6, 7, -3]} />
    <B s={[8, 14, 0.5]} c="#3c456f" p={[6, 7, -3]} />
    <B s={[4, 6.5, 0.5]} c="#3c456f" p={[0, 10.25, -3]} />
    {/* warm light behind the door */}
    <mesh position={[0, 4, -6.5]}>
      <planeGeometry args={[12, 12]} />
      <meshBasicMaterial color="#c9862f" />
    </mesh>
    <pointLight position={[1.4, 3, -4.9]} color="#ffb454" intensity={22} distance={12} />
    <pointLight position={[2.6, 3.5, -0.8]} color="#ffb454" intensity={7} distance={10} />
    {Array.from({length: Math.round(bulge * 12)}, (_, i) => (
      <BalloonBody key={i} p={[1.75 - rand(i) * Math.max(0.45, open * 3.4), 0.9 + rand(i + 4) * 5.6, -3.75 - rand(i + 8) * 0.5 + Math.sin(frame * 0.05 + i) * 0.1]} c="#15151c" k={0.75} />
    ))}
    {/* light leaking under the door */}
    <B s={[3.8, 0.09, 0.1]} c="#ffc46a" p={[0, 0.07, -2.8]} glow={2.2} noShadow />
    <Glow p={[0, 0.15, -2.5]} size={4.2} color="#ffae4d" o={0.4} />
    <pointLight position={[0, 0.4, -2.2]} color="#ffae4d" intensity={9} distance={7} />
    {/* the door, hinged on the left */}
    <group position={[-2 - open * 3.9, 0, -3.05]}>
      <B s={[4, 7, 0.28]} c="#7d6a58" p={[2, 3.5, 0]} />
      {[1.9, 4.9].map((y) => <B key={y} s={[2.8, 2.2, 0.36]} c="#8d7965" p={[2, y, 0]} />)}
      <B s={[0.28, 0.28, 0.5]} c="#d9b24a" p={[3.5, 3.3, 0.1]} metal={0.7} rough={0.3} />
    </group>
    {[-2.2, 2.2].map((x) => <B key={x} s={[0.35, 7.2, 0.7]} c="#cfc6b4" p={[x, 3.6, -2.9]} />)}
    <B s={[4.8, 0.35, 0.7]} c="#cfc6b4" p={[0, 7.2, -2.9]} />
  </>
);

export const Garage: React.FC<{frame: number}> = ({frame}) => {
  const sway = Math.sin(frame * 0.025) * 0.25;
  return (
    <>
      <color attach="background" args={['#0a0910']} />
      <hemisphereLight args={['#8d95e0', '#42302c', 1.15]} />
      <pointLight position={[-7, 7.5, 4]} color="#5f7bff" intensity={85} distance={22} />
      <pointLight position={[7, 8, -1]} color="#b46bff" intensity={70} distance={20} />
      <Sun p={[10, 16, 14]} color="#8e9ce0" i={0.75} />
      <Room w={20} d={18} h={12.5} wall="#52506a" floor="#4b4650" ceil="#26232f" />
      <Bricks p={[0, 6.2, -8.97]} w={20} h={12.4} />
      <Bricks p={[-9.97, 6.2, 0]} w={18} h={12.4} rot={[0, Math.PI / 2, 0]} />
      <Bricks p={[9.97, 6.2, 0]} w={18} h={12.4} rot={[0, -Math.PI / 2, 0]} />
      <Shelf p={[3.2, 4.4, -8.6]} seed={7} />
      <Shelf p={[3.2, 6.1, -8.6]} seed={19} />
      <Tyres p={[8.2, 0, -2.5]} />
      <Cans p={[-5.5, 2.8, -7.8]} />
      <Cans p={[-8.6, 0, -3]} />
      <Motes frame={frame} p={[0, 4.5, 1]} s={[10, 7, 9]} color="#ffd49a" n={70} />
      <pointLight position={[sway, 6.9, 2.2]} color="#ffb765" intensity={42} distance={19} decay={1.6} />
      <mesh position={[sway, 7.2, 1.6]}>
        <sphereGeometry args={[0.22, 14, 10]} />
        <meshBasicMaterial color="#fff2cf" toneMapped={false} />
      </mesh>
      <Glow p={[sway, 7.2, 1.7]} size={3.6} color="#ffb765" o={0.65} />
      <Rod a={[0, 12.4, 1.6]} b={[sway, 7.35, 1.6]} c="#777" />
      {/* workbench and shelves */}
      <B s={[6, 0.35, 2]} c="#8a603e" p={[-5.5, 2.6, -7.8]} />
      {[-8.2, -2.8].map((x) => <B key={x} s={[0.35, 2.5, 1.8]} c="#684629" p={[x, 1.25, -7.8]} />)}
      {[0, 1, 2, 3].map((i) => <Scissors key={i} p={[-7.4 + i * 1.3, 2.85, -7.7]} rot={[0, i, 0]} k={0.8} />)}
      {Array.from({length: 8}, (_, i) => (
        <B key={i} s={[1.3, 1 + rand(i) * 0.5, 1.2]} c={['#8d7450', '#a2875c', '#6f5c40'][i % 3]} p={[6.2 + (i % 3) * 1.4, 0.6 + Math.floor(i / 3) * 1.35, -7.6]} />
      ))}
      {/* cut strings on the floor */}
      {Array.from({length: 70}, (_, i) => (
        <B key={i} s={[0.05, 0.03, 0.6 + rand(i) * 0.8]} c="#c9c9d6" p={[(rand(i + 1) - 0.5) * 8, 0.03, (rand(i + 2) - 0.3) * 6]} rot={[0, rand(i + 3) * 3.14, 0]} noShadow />
      ))}
    </>
  );
};
