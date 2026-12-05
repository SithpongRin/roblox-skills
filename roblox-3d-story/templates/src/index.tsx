import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Balloons} from './balloons/Balloons';
import {DURATION, FPS} from './balloons/timing';

const Root: React.FC = () => (
  <Composition id="Balloons" component={Balloons} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);

registerRoot(Root);
