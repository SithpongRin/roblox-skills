import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const [list, id = 'Balloons', dir = 'out/stills'] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: 'src/index.tsx'});
const chromiumOptions = {gl: 'angle'};
const composition = await selectComposition({serveUrl, id, chromiumOptions});
let n = 0;
for (const sec of list.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(sec * composition.fps));
  await renderStill({serveUrl, composition, frame, output: `${dir}/s${String(n++).padStart(3, '0')}.jpg`, imageFormat: 'jpeg', scale: 0.25, chromiumOptions});
}
console.log('stills', n);
