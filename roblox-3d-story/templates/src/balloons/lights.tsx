import React, {useMemo} from 'react';
import * as THREE from 'three';
import {shotAt} from './shots';
import {at} from './timing';

type Mood = {fill: string; fi: number; rim: string; ri: number};
const DAY: Mood = {fill: '#fff1de', fi: 0.55, rim: '#ffd08a', ri: 1.7};
const NIGHT: Mood = {fill: '#9fb4ff', fi: 0.55, rim: '#5f8bff', ri: 2.4};
const GARAGE: Mood = {fill: '#cfd6ff', fi: 0.5, rim: '#a06bff', ri: 2.6};

const moodAt = (now: number): Mood => {
  if (now < at(6)) return DAY;
  if (now < at(8)) return NIGHT;
  if (now < at(28)) return DAY;
  if (now < at(40)) return NIGHT;
  if (now >= at(54) && now < at(55)) return DAY;
  if (now >= at(55) && now < at(56)) return NIGHT;
  if (now >= at(56) && now < at(57)) return DAY;
  return GARAGE;
};

/** A soft fill from the camera side and a coloured rim from behind the subject, aimed anew for every shot. */
export const KeyLights: React.FC<{frame: number}> = ({frame}) => {
  const {shot, now} = shotAt(frame);
  const m = moodAt(now);
  const target = useMemo(() => new THREE.Object3D(), []);
  const look = new THREE.Vector3(...shot.to[1]);
  const view = new THREE.Vector3(...shot.to[0]).sub(look).setY(0).normalize();
  const side = new THREE.Vector3(view.z, 0, -view.x);
  target.position.copy(look);
  target.updateMatrixWorld();
  const fill = look.clone().addScaledVector(view, 10).addScaledVector(side, 5).add(new THREE.Vector3(0, 4, 0));
  const rim = look.clone().addScaledVector(view, -7).addScaledVector(side, -6).add(new THREE.Vector3(0, 7, 0));
  return (
    <>
      <primitive object={target} />
      <directionalLight position={fill} target={target} color={m.fill} intensity={m.fi} />
      <directionalLight position={rim} target={target} color={m.rim} intensity={m.ri} />
    </>
  );
};
