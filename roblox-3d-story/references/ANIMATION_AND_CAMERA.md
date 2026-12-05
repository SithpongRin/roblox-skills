# Acting and camera

User feedback that led to this file: the first string-cutting animation (a straight arm wiggling on a sine wave) "was not good", and camera moves and angles needed work.

## A hand action (`templates/src/balloons/cut.tsx`)
Never loop an action on a sine. Drive it from a list of hit times; pose = f(now - previous hit, next hit - now).

| time to hit | what happens |
|---|---|
| -1.05 to -0.45 s | reach: tool hand travels from rest, blades open wide, head turns to the work, other hand lifts to pull taut |
| -0.5 to -0.2 s | close in to the contact point, torso leans in, string bends to the blades |
| -0.3 to -0.08 s | strain: tiny tremble, creak sound |
| -0.085 s to 0 | snap shut in 2-3 frames |
| 0 to +0.2 s | consequence: flash, flying fibres, loose part escapes, stub whips down, held wrist drops, tool hand flicks away, camera shake + zoom kick |
| +0.25 to +1.1 s | follow-through: shoulders sag, head sinks, hand returns to rest |
| +0.4 s on | reset: the next balloon grows |

- Arms with a target use two-bone IK (`ik` prop on `Char`, upper 0.68 + forearm 0.72, elbow pole out/down/back). Arms without a target stay straight, so old shots do not change.
- Targets are in character space (before yaw and scale); shoulders sit at x ±1.18, y 2.75 standing, 2.2 sitting. Keep targets within 1.35 of the shoulder, counting `lean`.
- Put the held tool, string and debris in `Char` children so they share that space.
- Keep the loose or new object out of the line between camera and face.
- Rest pose: tool pointing away from the other hand.
- Macro insert (`MacroSnip`): black background, tool slides in, string bends, snaps, springs apart, 3 different angles for 3 repeats.

## Camera (`Shot` fields in `shots.tsx`, applied by `Rig` in `Balloons.tsx`)
`from`/`to` [position, look-at], `fov`/`fovTo`, `orbit` [deg, deg] around the look point, `roll` [rad, rad], `ease: 'out'`, `focus`.
Always on: faint hand-held drift, 4.5 % punch-in after each cut, shake and zoom kick from `HITS`.

| beat | move that worked |
|---|---|
| establishing | high crane down with a small orbit |
| mystery at night | dutch roll 0.05-0.15, slow push |
| big reveal | start level, tilt up fast (`ease: 'out'`), fov 56→66, strong shake |
| scale / awe | orbit about 60° underneath, slight roll |
| finding someone | crane down from behind the finder |
| the action | cut between: close on wrists (from the free-hand side), low hero angle with roll, over the shoulder with the watcher visible |
| realisation | dolly zoom: camera 9.2→3.9 away while fov 24→46 |
| something born | orbit about 40° and rise with it |
| last line | crane up and out following the object |

- Keep orbit radius inside the room walls; wide street shots need only a few degrees.
- Over-the-shoulder: check the near head does not hide the far character.
- Closer than about 5 units on a seated avatar, the head fills the frame.
- A hit should land inside the shot that shows it best, at least 0.5 s after the cut so the wind-up is seen.
